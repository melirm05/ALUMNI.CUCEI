import getpass
import psycopg
from psycopg.rows import dict_row
from psycopg.errors import UniqueViolation
from .vacantes import Vacantes
from .postulaciones import Postulaciones
from .pruebas import check

def main():
    with psycopg.connect(host='127.0.0.1',port=5432,dbname='alumni_cucei_dev',user='postgres',password=getpass.getpass('Contrasena de PostgreSQL: '),connect_timeout=5,row_factory=dict_row) as pg:
        try:
            v=Vacantes(pg); p=Postulaciones(pg)
            cat=pg.execute('''SELECT e.id_empresa,s.id_sede,r.id_reclutador,c.id_categoria
             FROM public.empresas e JOIN public.sedes_empresa s USING(id_empresa)
             JOIN public.reclutadores r USING(id_empresa) CROSS JOIN public.categorias_vacantes c LIMIT 1''').fetchone()
            perfil=pg.execute('SELECT id_egresado,id_usuario FROM public.egresados ORDER BY id_egresado LIMIT 1').fetchone()
            data={**cat,'titulo':'PRUEBA TEMPORAL POSTULACIONES','descripcion':'Prueba','modalidad':'remoto','tipo_contrato':'tiempo_completo','estatus':'publicada'}
            vac=v.crear(data); job=vac['id_vacante']; actor=perfil['id_usuario']; eg=perfil['id_egresado']
            solicitud={'id_vacante':job,'carta_presentacion':'Prueba temporal'}
            row=p.crear(eg,actor,solicitud); pid=row['id_postulacion']
            check(row['estado']=='postulada','Postulacion CREATE')
            check(p.obtener(pid)['id_egresado']==eg and any(x['id_postulacion']==pid for x in p.listar(id_egresado=eg)),'Postulacion READ')
            try:
                with pg.transaction(): p.crear(eg,actor,solicitud)
            except UniqueViolation: print('OK Rechazo de postulacion duplicada')
            else: raise AssertionError('Se acepto duplicado')
            recruiter=pg.execute('SELECT id_usuario FROM public.reclutadores WHERE id_reclutador=%s',(cat['id_reclutador'],)).fetchone()['id_usuario']
            changed=p.cambiar_estado(pid,recruiter,{'estado':'en_revision','motivo':'Prueba'})
            check(changed['estado']=='en_revision','Postulacion UPDATE')
            check(p.retirar(pid,recruiter) is None,'Rechazo de retiro por usuario ajeno')
            check(p.retirar(pid,actor)['estado']=='retirada','Retiro logico (conserva el registro)')
            n=pg.execute('SELECT count(*) AS n FROM public.historial_estados_postulacion WHERE id_postulacion=%s',(pid,)).fetchone()['n']
            check(n==3,'Historial de los tres eventos')
            try: p.cambiar_estado(pid,recruiter,{'estado':'en_revision'})
            except ValueError: print('OK Rechazo de cambio de estado final')
            else: raise AssertionError('Se modifico un estado final')
            v.actualizar(job,{**data,'estatus':'cerrada'})
            try: p.crear(eg,actor,solicitud)
            except ValueError: print('OK Rechazo de vacante cerrada')
            else: raise AssertionError('Se acepto vacante cerrada')
        finally:
            pg.rollback()
            print('OK ROLLBACK (las secuencias pueden avanzar)')
    print('PRUEBAS POSTULACIONES COMPLETADAS')
if __name__=='__main__': main()
