"""Pruebas de desarrollo local; ejecutar como modulo desde la raiz del repo."""
import getpass
import uuid
import psycopg
from psycopg.rows import dict_row
from pymongo import MongoClient
from pymongo.errors import DuplicateKeyError
from pydantic import ValidationError
from .vacantes import Vacantes, Vacante
from .curriculums import Curriculums

def check(cond,msg):
    if not cond: raise AssertionError(msg)
    print('OK '+msg,flush=True)

def main():
    password=getpass.getpass('Contrasena de PostgreSQL: ')
    with psycopg.connect(host='127.0.0.1',port=5432,dbname='alumni_cucei_dev',user='postgres',password=password,connect_timeout=5,row_factory=dict_row) as pg, MongoClient('mongodb://127.0.0.1:27017',serverSelectionTimeoutMS=5000) as mongo:
        del password
        mongo.admin.command('ping')
        check(pg.execute('SELECT current_database() AS name').fetchone()['name']=='alumni_cucei_dev','Conexion PostgreSQL')
        print('OK Conexion MongoDB')
        db=mongo['alumni_db']
        check('alumni_cv' in db.list_collection_names(),'Coleccion alumni_cv existente')
        v=Vacantes(pg)
        try:
            row=pg.execute('''SELECT e.id_empresa,s.id_sede,r.id_reclutador,c.id_categoria
                FROM public.empresas e JOIN public.sedes_empresa s USING(id_empresa)
                JOIN public.reclutadores r USING(id_empresa) CROSS JOIN public.categorias_vacantes c
                ORDER BY e.id_empresa,s.id_sede,r.id_reclutador,c.id_categoria LIMIT 1''').fetchone()
            check(row is not None,'Catalogos compatibles')
            data={**row,'titulo':'PRUEBA TEMPORAL CRUD','descripcion':'Registro de prueba','modalidad':'hibrido','tipo_contrato':'tiempo_completo','sueldo_min':10000,'sueldo_max':15000}
            x=v.crear(data); i=x['id_vacante']
            check(x['titulo']==data['titulo'],'PostgreSQL CREATE')
            check(v.obtener(i)['id_vacante']==i and len(v.listar())>0,'PostgreSQL READ')
            check(v.actualizar(i,{**data,'titulo':'PRUEBA EDITADA','estatus':'publicada'})['fecha_publicacion'] is not None and v.obtener(i)['titulo']=='PRUEBA EDITADA','PostgreSQL UPDATE')
            check(v.eliminar(i) and v.obtener(i) is None,'PostgreSQL DELETE')
            try: Vacante.model_validate({**data,'sueldo_max':1})
            except ValidationError: print('OK Rechazo de sueldo invalido')
            else: raise AssertionError('Se acepto sueldo invalido')
            for name in ('vista_egresados_carreras','vista_vacantes_activas','vista_estado_postulaciones'):
                n=pg.execute(f'SELECT count(*) AS n FROM public.{name}').fetchone()['n']
                print(f'OK Vista {name}: {n} filas')
            perfil=pg.execute('SELECT id_egresado FROM public.egresados ORDER BY id_egresado LIMIT 1').fetchone()['id_egresado']
            check(Curriculums(pg,db.alumni_cv).obtener(perfil) is not None,'Lectura CV existente (alumni_cv)')
            nombre='prueba_crud_leo_'+uuid.uuid4().hex
            tmp=db.create_collection(nombre)
            try:
                tmp.create_index('id_profile',unique=True)
                cv=Curriculums(pg,tmp)
                check(cv.crear(perfil,{'summary':'CV de prueba','skills':[{'name':'Python'}]})['id_profile']==perfil,'MongoDB CREATE (coleccion temporal)')
                check(cv.obtener(perfil)['summary']=='CV de prueba' and len(cv.listar())==1,'MongoDB READ')
                try: cv.crear(perfil,{})
                except DuplicateKeyError: print('OK Rechazo de CV duplicado')
                else: raise AssertionError('Se acepto CV duplicado')
                check(cv.actualizar(perfil,{'summary':'Editado'})['summary']=='Editado','MongoDB UPDATE')
                check(cv.eliminar(perfil) and cv.obtener(perfil) is None,'MongoDB DELETE')
            finally:
                db.drop_collection(nombre)
                print('OK Coleccion temporal eliminada')
        finally:
            pg.rollback()
            print('OK ROLLBACK PostgreSQL (las secuencias pueden avanzar)')
    print('PRUEBAS COMPLETADAS')

if __name__=='__main__': main()
