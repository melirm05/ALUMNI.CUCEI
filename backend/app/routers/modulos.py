"""API de los servicios probados. Los IDs de identidad provienen de la sesión."""
from fastapi import APIRouter, Depends, HTTPException, Query
from psycopg import IntegrityError
from pymongo.errors import DuplicateKeyError, WriteError
from app.database import get_db_connection, get_mongo
from app.security import current_user, require_admin
from modulos_python_leo.vacantes import Vacantes, Vacante
from modulos_python_leo.curriculums import Curriculums, CambiosCV
from modulos_python_leo.postulaciones import Postulaciones, NuevaPostulacion, CambioEstado

router=APIRouter(prefix='/modulos',tags=['CRUD integrados'])

def found(value):
    if value is None or value is False: raise HTTPException(404,'Registro inexistente')
    return value

def mutate(conn, fn):
    try:
        value=found(fn()); conn.commit(); return value
    except IntegrityError:
        conn.rollback(); raise HTTPException(409,'Conflicto de integridad o registro relacionado')
    except (ValueError, LookupError, PermissionError) as exc:
        conn.rollback(); raise HTTPException(400,str(exc))

@router.get('/vacantes/catalogos')
def catalogos(user=Depends(require_admin),conn=Depends(get_db_connection)):
    return Vacantes(conn).catalogos()

@router.get('/vacantes')
def vacantes(limite:int=Query(100,ge=1,le=500),offset:int=Query(0,ge=0), user=Depends(require_admin),conn=Depends(get_db_connection)):
    return Vacantes(conn).listar(limite,offset)

@router.get('/vacantes/{id_vacante}')
def vacante(id_vacante:int,user=Depends(require_admin),conn=Depends(get_db_connection)):
    return found(Vacantes(conn).obtener(id_vacante))

@router.post('/vacantes',status_code=201)
def crear_vacante(datos:Vacante,user=Depends(require_admin),conn=Depends(get_db_connection)):
    return mutate(conn,lambda:Vacantes(conn).crear(datos.model_dump()))

@router.put('/vacantes/{id_vacante}')
def editar_vacante(id_vacante:int,datos:Vacante,user=Depends(require_admin),conn=Depends(get_db_connection)):
    return mutate(conn,lambda:Vacantes(conn).actualizar(id_vacante,datos.model_dump()))

@router.delete('/vacantes/{id_vacante}')
def eliminar_vacante(id_vacante:int,user=Depends(require_admin),conn=Depends(get_db_connection)):
    mutate(conn,lambda:Vacantes(conn).eliminar(id_vacante)); return {'eliminado':True}

def cv_scope(id_profile,user):
    if user['rol'].lower()=='administrador' or (user['rol'].lower()=='egresado' and user['id_egresado']==id_profile): return
    raise HTTPException(403,'Sin acceso al curriculum')

@router.get('/curriculums/{id_profile}')
def curriculum(id_profile:int,user=Depends(current_user),conn=Depends(get_db_connection),db=Depends(get_mongo)):
    cv_scope(id_profile,user); return found(Curriculums(conn,db.alumni_cv).obtener(id_profile))

@router.post('/curriculums/{id_profile}',status_code=201)
def crear_cv(id_profile:int,datos:CambiosCV,user=Depends(current_user),conn=Depends(get_db_connection),db=Depends(get_mongo)):
    cv_scope(id_profile,user)
    try: return Curriculums(conn,db.alumni_cv).crear(id_profile,datos.model_dump())
    except DuplicateKeyError: raise HTTPException(409,'Ya existe curriculum')
    except LookupError: raise HTTPException(404,'Egresado inexistente')
    except (ValueError,WriteError): raise HTTPException(422,'Documento invalido')

@router.put('/curriculums/{id_profile}')
def editar_cv(id_profile:int,datos:CambiosCV,user=Depends(current_user),conn=Depends(get_db_connection),db=Depends(get_mongo)):
    cv_scope(id_profile,user)
    try: return found(Curriculums(conn,db.alumni_cv).actualizar(id_profile,datos.model_dump(exclude_unset=True)))
    except (ValueError,WriteError): raise HTTPException(422,'Documento invalido o sin cambios')

@router.delete('/curriculums/{id_profile}')
def eliminar_cv(id_profile:int,user=Depends(current_user),conn=Depends(get_db_connection),db=Depends(get_mongo)):
    cv_scope(id_profile,user); found(Curriculums(conn,db.alumni_cv).eliminar(id_profile)); return {'eliminado':True}

@router.get('/postulaciones')
def postulaciones(user=Depends(current_user),conn=Depends(get_db_connection)):
    rol=user['rol'].lower(); service=Postulaciones(conn)
    if rol=='administrador': return service.listar()
    if rol=='egresado' and user['id_egresado']: return service.listar(id_egresado=user['id_egresado'])
    if rol=='reclutador' and user['id_empresa']: return service.listar(id_empresa=user['id_empresa'])
    raise HTTPException(403,'Perfil no autorizado')

@router.post('/postulaciones',status_code=201)
def crear_postulacion(datos:NuevaPostulacion,user=Depends(current_user),conn=Depends(get_db_connection)):
    if user['rol'].lower()!='egresado' or not user['id_egresado']: raise HTTPException(403,'Se requiere egresado')
    return mutate(conn,lambda:Postulaciones(conn).crear(user['id_egresado'],user['id_usuario'],datos.model_dump()))

@router.patch('/postulaciones/{id_postulacion}/estado')
def estado(id_postulacion:int,datos:CambioEstado,user=Depends(require_admin),conn=Depends(get_db_connection)):
    return mutate(conn,lambda:Postulaciones(conn).cambiar_estado(id_postulacion,user['id_usuario'],datos.model_dump()))

@router.delete('/postulaciones/{id_postulacion}')
def retirar(id_postulacion:int,user=Depends(current_user),conn=Depends(get_db_connection)):
    if user['rol'].lower()!='egresado': raise HTTPException(403,'Se requiere egresado')
    return mutate(conn,lambda:Postulaciones(conn).retirar(id_postulacion,user['id_usuario']))
