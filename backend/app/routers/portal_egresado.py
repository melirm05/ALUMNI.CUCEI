"""Lecturas del portal del egresado. Toda identidad procede de la sesión."""
from fastapi import APIRouter, Depends, HTTPException, Query
from app.database import get_db_connection, get_mongo
from app.security import current_user
from modulos_python_leo.curriculums import Curriculums

router = APIRouter(prefix='/portal-egresado', tags=['Portal del egresado'])


def require_egresado(user=Depends(current_user)):
    if user['rol'].lower() != 'egresado' or not user['id_egresado']:
        raise HTTPException(403, 'Se requiere rol Egresado')
    return user


@router.get('/vacantes')
def oportunidades(limite: int = Query(200, ge=1, le=500), offset: int = Query(0, ge=0),
                  user=Depends(require_egresado), conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute('''SELECT v.id_vacante, v.titulo, v.descripcion, v.modalidad,
            v.tipo_contrato, v.sueldo_min, v.sueldo_max, v.moneda, v.fecha_cierre,
            v.fecha_publicacion, e.nombre AS empresa, s.ciudad, c.nombre AS categoria,
            EXISTS (SELECT 1 FROM public.postulaciones p WHERE p.id_vacante=v.id_vacante
                    AND p.id_egresado=%s) AS ya_postulado
            FROM public.vacantes v JOIN public.empresas e USING(id_empresa)
            JOIN public.sedes_empresa s ON s.id_sede=v.id_sede
            JOIN public.categorias_vacantes c USING(id_categoria)
            WHERE v.estatus='publicada' AND (v.fecha_cierre IS NULL OR v.fecha_cierre>=CURRENT_DATE)
            ORDER BY v.id_vacante DESC LIMIT %s OFFSET %s''', (user['id_egresado'], limite, offset))
        return cur.fetchall()


@router.get('/postulaciones')
def mis_postulaciones(limite: int = Query(200, ge=1, le=500), offset: int = Query(0, ge=0),
                      user=Depends(require_egresado), conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute('''SELECT p.id_postulacion, p.id_vacante, p.fecha_postulacion,
            p.fecha_actualizacion, p.carta_presentacion, ep.clave AS estado,
            ep.nombre AS nombre_estado, ep.es_final, v.titulo AS puesto, e.nombre AS empresa
            FROM public.postulaciones p JOIN public.estados_postulacion ep USING(id_estado)
            JOIN public.vacantes v USING(id_vacante) JOIN public.empresas e ON e.id_empresa=v.id_empresa
            WHERE p.id_egresado=%s ORDER BY p.id_postulacion DESC LIMIT %s OFFSET %s''',
                    (user['id_egresado'], limite, offset))
        return cur.fetchall()


@router.get('/perfil')
def perfil(user=Depends(require_egresado), conn=Depends(get_db_connection), db=Depends(get_mongo)):
    eid = user['id_egresado']
    with conn.cursor() as cur:
        cur.execute('''SELECT e.id_egresado, e.nombres, e.apellidos, e.telefono, u.correo
            FROM public.egresados e JOIN public.usuarios u USING(id_usuario)
            WHERE e.id_egresado=%s AND u.id_usuario=%s''', (eid, user['id_usuario']))
        personal = cur.fetchone()
        if personal is None:
            raise HTTPException(404, 'Perfil inexistente')
        cur.execute('''SELECT c.nombre AS carrera, f.nombre AS facultad, ec.anio_inicio,
            ec.anio_graduacion FROM public.egresados_carreras ec
            JOIN public.carreras c USING(id_carrera) JOIN public.facultades f USING(id_facultad)
            WHERE ec.id_egresado=%s ORDER BY ec.anio_inicio DESC, ec.id_carrera''', (eid,))
        carreras = cur.fetchall()
        cur.execute('''SELECT anio, tiene_empleo, fecha_respuesta FROM public.encuestas_empleabilidad
            WHERE id_egresado=%s ORDER BY anio DESC, fecha_respuesta DESC LIMIT 1''', (eid,))
        encuesta = cur.fetchone()
    cv = Curriculums(conn, db.alumni_cv).obtener(eid)
    return {'personal': personal, 'carreras': carreras, 'cv': cv, 'ultima_encuesta': encuesta}
