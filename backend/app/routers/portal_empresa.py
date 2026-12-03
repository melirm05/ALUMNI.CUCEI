"""Portal del reclutador: alcance de empresa derivado exclusivamente de la sesión."""
from fastapi import APIRouter, Depends, HTTPException, Path
from app.database import get_db_connection, get_mongo
from app.security import current_user
from app.routers.modulos import mutate, found
from modulos_python_leo.vacantes import Vacante, Vacantes, SELECT as VACANTE_SELECT
from modulos_python_leo.postulaciones import CambioEstado, Postulaciones
from modulos_python_leo.curriculums import Curriculums

router = APIRouter(prefix='/portal-empresa', tags=['Portal de empresa'])


def require_reclutador(user=Depends(current_user)):
    if user['rol'].lower() != 'reclutador' or not user['id_empresa'] or not user['id_reclutador']:
        raise HTTPException(403, 'Se requiere rol Reclutador')
    return user


def perfil_empresa(conn, user, lock=False):
    with conn.cursor() as cur:
        cur.execute('''SELECT e.id_empresa,e.nombre,e.industria,e.estatus,e.sitio_web,
            r.id_reclutador,r.nombres,r.apellidos,u.correo
            FROM public.empresas e JOIN public.reclutadores r USING(id_empresa)
            JOIN public.usuarios u USING(id_usuario)
            WHERE e.id_empresa=%s AND r.id_reclutador=%s AND u.id_usuario=%s'''
            + (' FOR SHARE OF e,r' if lock else ''),
            (user['id_empresa'],user['id_reclutador'],user['id_usuario']))
        return found(cur.fetchone())


def permiso_escritura(conn,user,publicar=False):
    perfil=perfil_empresa(conn,user,lock=True)
    if perfil['estatus']=='suspendida' or (publicar and perfil['estatus']!='verificada'):
        raise HTTPException(403,'La empresa no está autorizada para esta operación')


def scope_vacante(conn,user,vid,lock=False):
    with conn.cursor() as cur:
        cur.execute('SELECT id_vacante FROM public.vacantes WHERE id_vacante=%s AND id_empresa=%s'
                    + (' FOR UPDATE' if lock else ''),(vid,user['id_empresa']))
        return found(cur.fetchone())


def scope_postulacion(conn,user,pid,lock=False):
    with conn.cursor() as cur:
        cur.execute('''SELECT p.id_egresado,p.id_estado,ep.clave AS estado,ep.es_final,
            v.id_empresa,v.titulo,eg.id_usuario
            FROM public.postulaciones p JOIN public.vacantes v USING(id_vacante)
            JOIN public.estados_postulacion ep USING(id_estado)
            JOIN public.egresados eg USING(id_egresado)
            WHERE p.id_postulacion=%s AND v.id_empresa=%s'''
            + (' FOR UPDATE OF p,v' if lock else ''),(pid,user['id_empresa']))
        return found(cur.fetchone())


def validate_vacante(conn,user,datos):
    if datos.id_empresa != user['id_empresa']:
        raise HTTPException(403,'La vacante debe pertenecer a tu empresa')
    permiso_escritura(conn,user,datos.estatus=='publicada')
    with conn.cursor() as cur:
        cur.execute('''SELECT 1 FROM public.sedes_empresa s JOIN public.reclutadores r USING(id_empresa)
            WHERE s.id_empresa=%s AND s.id_sede=%s AND r.id_reclutador=%s''',
            (user['id_empresa'],datos.id_sede,datos.id_reclutador))
        if cur.fetchone() is None: raise HTTPException(400,'Sede o reclutador ajeno a la empresa')


@router.get('/dashboard')
def dashboard(user=Depends(require_reclutador),conn=Depends(get_db_connection)):
    perfil=perfil_empresa(conn,user)
    with conn.cursor() as cur:
        cur.execute('''SELECT (SELECT count(*) FROM public.vacantes WHERE id_empresa=%s AND estatus='publicada') AS publicadas,
            count(*) AS postulaciones, count(*) FILTER (WHERE ep.clave='en_revision') AS revision
            FROM public.postulaciones p JOIN public.vacantes v USING(id_vacante)
            JOIN public.estados_postulacion ep USING(id_estado) WHERE v.id_empresa=%s''',
            (user['id_empresa'],user['id_empresa']))
        indicadores=cur.fetchone()
    return {'empresa':perfil,'indicadores':indicadores}


@router.get('/vacantes/catalogos')
def catalogos(user=Depends(require_reclutador),conn=Depends(get_db_connection)):
    eid=user['id_empresa']
    queries={
        'empresas':('SELECT id_empresa,nombre FROM public.empresas WHERE id_empresa=%s',(eid,)),
        'sedes':('SELECT id_sede,id_empresa,nombre,ciudad FROM public.sedes_empresa WHERE id_empresa=%s ORDER BY nombre',(eid,)),
        'reclutadores':("SELECT id_reclutador,id_empresa,concat(nombres,' ',apellidos) AS nombre FROM public.reclutadores WHERE id_empresa=%s ORDER BY nombre",(eid,)),
        'categorias':('SELECT id_categoria,nombre FROM public.categorias_vacantes ORDER BY nombre',())}
    with conn.cursor() as cur:
        result={}
        for key,(sql,args) in queries.items():
            cur.execute(sql,args); result[key]=cur.fetchall()
    return result


@router.get('/vacantes')
def vacantes(user=Depends(require_reclutador),conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute(VACANTE_SELECT+' WHERE v.id_empresa=%s ORDER BY v.id_vacante DESC',(user['id_empresa'],))
        return cur.fetchall()


@router.get('/vacantes/{id_vacante}')
def vacante(id_vacante:int=Path(gt=0,le=2147483647),user=Depends(require_reclutador),conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute(VACANTE_SELECT+' WHERE v.id_vacante=%s AND v.id_empresa=%s',(id_vacante,user['id_empresa']))
        return found(cur.fetchone())


@router.post('/vacantes',status_code=201)
def crear_vacante(datos:Vacante,user=Depends(require_reclutador),conn=Depends(get_db_connection)):
    validate_vacante(conn,user,datos)
    return mutate(conn,lambda:Vacantes(conn).crear(datos.model_dump()))


@router.put('/vacantes/{id_vacante}')
def editar_vacante(datos:Vacante,id_vacante:int=Path(gt=0,le=2147483647),user=Depends(require_reclutador),conn=Depends(get_db_connection)):
    validate_vacante(conn,user,datos); scope_vacante(conn,user,id_vacante,lock=True)
    return mutate(conn,lambda:Vacantes(conn).actualizar(id_vacante,datos.model_dump()))


@router.delete('/vacantes/{id_vacante}')
def eliminar_vacante(id_vacante:int=Path(gt=0,le=2147483647),user=Depends(require_reclutador),conn=Depends(get_db_connection)):
    permiso_escritura(conn,user); scope_vacante(conn,user,id_vacante,lock=True)
    mutate(conn,lambda:Vacantes(conn).eliminar(id_vacante)); return {'eliminado':True}


@router.get('/postulaciones')
def postulaciones(user=Depends(require_reclutador),conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute('''SELECT p.id_postulacion,p.id_vacante,p.id_egresado,p.fecha_postulacion,
            p.carta_presentacion,ep.clave AS estado,ep.nombre AS nombre_estado,ep.es_final,
            v.titulo AS puesto,concat(eg.nombres,' ',eg.apellidos) AS candidato
            FROM public.postulaciones p JOIN public.vacantes v USING(id_vacante)
            JOIN public.estados_postulacion ep USING(id_estado)
            JOIN public.egresados eg USING(id_egresado) WHERE v.id_empresa=%s
            ORDER BY p.id_postulacion DESC''',(user['id_empresa'],))
        return cur.fetchall()


@router.get('/postulaciones/{id_postulacion}/cv')
def candidato(id_postulacion:int=Path(gt=0,le=2147483647),user=Depends(require_reclutador),conn=Depends(get_db_connection),db=Depends(get_mongo)):
    row=scope_postulacion(conn,user,id_postulacion)
    cv=found(Curriculums(conn,db.alumni_cv).obtener(row['id_egresado']))
    allowed=('first_name','last_name','summary','skills','education','experience','languages','certifications','projects','linkedin')
    return {k:cv[k] for k in allowed if k in cv}


TRANSICIONES={'postulada':{'en_revision','rechazada'},'en_revision':{'entrevista','oferta','rechazada'},
             'entrevista':{'oferta','rechazada'},'oferta':{'contratado','rechazada'}}


@router.patch('/postulaciones/{id_postulacion}/estado')
def estado(datos:CambioEstado,id_postulacion:int=Path(gt=0,le=2147483647),user=Depends(require_reclutador),conn=Depends(get_db_connection)):
    permiso_escritura(conn,user)
    row=scope_postulacion(conn,user,id_postulacion,lock=True)
    if row['estado']==datos.estado:
        return found(Postulaciones(conn).obtener(id_postulacion))
    if row['es_final'] or datos.estado not in TRANSICIONES.get(row['estado'],set()):
        raise HTTPException(400,'Transición de estado no permitida')
    def cambiar():
        result=Postulaciones(conn).cambiar_estado(id_postulacion,user['id_usuario'],datos.model_dump())
        with conn.cursor() as cur:
            cur.execute('''INSERT INTO public.notificaciones(id_usuario,tipo,titulo,mensaje)
                VALUES (%s,'postulacion',%s,%s)''',(row['id_usuario'],('Actualización: '+row['titulo'])[:100],
                'Tu postulación cambió a '+result['nombre_estado']))
            if datos.estado=='contratado':
                cur.execute('''INSERT INTO public.historial_laboral(id_egresado,id_empresa,id_postulacion,puesto,fecha_inicio,es_actual,origen)
                    SELECT %s,%s,%s,%s,CURRENT_DATE,true,'bolsa' WHERE NOT EXISTS
                    (SELECT 1 FROM public.historial_laboral WHERE id_postulacion=%s)''',
                    (row['id_egresado'],row['id_empresa'],id_postulacion,row['titulo'][:100],id_postulacion))
        return result
    return mutate(conn,cambiar)
