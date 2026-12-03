"""Servicio de postulaciones. El backend controla identidad, permisos y transacciones."""
from typing import Annotated, Literal
from pydantic import BaseModel, ConfigDict, Field
from psycopg.rows import dict_row
from .vacantes import Id, validar_id, paginacion

Estado = Literal['postulada','en_revision','entrevista','oferta','contratado','rechazada','retirada']

class NuevaPostulacion(BaseModel):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=True)
    id_vacante: Id
    carta_presentacion: str | None = Field(default=None, max_length=10000)

class CambioEstado(BaseModel):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=True)
    estado: Estado
    motivo: str | None = Field(default=None, max_length=255)

SELECT = '''SELECT p.*, ep.clave AS estado, ep.nombre AS nombre_estado,
 v.titulo AS puesto, v.id_empresa, e.nombre AS empresa
 FROM public.postulaciones p JOIN public.estados_postulacion ep USING(id_estado)
 JOIN public.vacantes v USING(id_vacante) JOIN public.empresas e ON e.id_empresa=v.id_empresa'''

class Postulaciones:
    """SQL parametrizado; solo invocar tras verificar el usuario y su alcance."""
    def __init__(self, conn): self.conn = conn
    def _query(self, sql, args=(), one=False):
        with self.conn.cursor(row_factory=dict_row) as cur:
            cur.execute(sql,args)
            return cur.fetchone() if one else cur.fetchall()
    def listar(self, *, id_egresado=None, id_empresa=None, limite=100, offset=0):
        paginacion(limite,offset)
        if id_egresado is not None and id_empresa is not None:
            raise ValueError('Elegir un solo filtro')
        where,args='',()
        if id_egresado is not None: where,args=' WHERE p.id_egresado=%s',(validar_id(id_egresado),)
        if id_empresa is not None: where,args=' WHERE v.id_empresa=%s',(validar_id(id_empresa),)
        return self._query(SELECT+where+' ORDER BY p.id_postulacion DESC LIMIT %s OFFSET %s',args+(limite,offset))
    def obtener(self,id_postulacion):
        return self._query(SELECT+' WHERE p.id_postulacion=%s',(validar_id(id_postulacion),),True)
    def _historial(self,pid,anterior,nuevo,actor,motivo):
        self._query('''INSERT INTO public.historial_estados_postulacion
           (id_postulacion,id_estado_anterior,id_estado_nuevo,id_usuario,motivo)
           VALUES (%s,%s,%s,%s,%s) RETURNING id_historial''',(pid,anterior,nuevo,validar_id(actor),motivo),True)
    def crear(self,id_egresado,id_usuario,data):
        d=NuevaPostulacion.model_validate(data)
        perfil=validar_id(id_egresado); actor=validar_id(id_usuario)
        own=self._query('SELECT id_egresado FROM public.egresados WHERE id_egresado=%s AND id_usuario=%s',(perfil,actor),True)
        if own is None: raise PermissionError('El egresado no corresponde al usuario')
        v=self._query('''SELECT id_vacante,estatus,(fecha_cierre IS NULL OR fecha_cierre>=CURRENT_DATE) AS vigente
          FROM public.vacantes WHERE id_vacante=%s FOR UPDATE''',(d.id_vacante,),True)
        if v is None: raise LookupError('Vacante inexistente')
        if v['estatus']!='publicada' or not v['vigente']: raise ValueError('La vacante no acepta postulaciones')
        row=self._query('''INSERT INTO public.postulaciones(id_vacante,id_egresado,id_estado,carta_presentacion)
          SELECT %s,%s,id_estado,%s FROM public.estados_postulacion WHERE clave='postulada' RETURNING *''',(d.id_vacante,perfil,d.carta_presentacion),True)
        if row is None: raise RuntimeError('Falta estado postulada')
        self._historial(row['id_postulacion'],None,row['id_estado'],actor,'Postulacion registrada')
        return self.obtener(row['id_postulacion'])
    def cambiar_estado(self,id_postulacion,id_usuario,data):
        """El controlador debe autorizar cada transición y alcance; no usar IDs del cliente como identidad."""
        pid=validar_id(id_postulacion); actor=validar_id(id_usuario)
        d=CambioEstado.model_validate(data)
        row=self._query('''SELECT p.id_estado,e.clave,e.es_final FROM public.postulaciones p
          JOIN public.estados_postulacion e USING(id_estado) WHERE p.id_postulacion=%s FOR UPDATE OF p''',(pid,),True)
        if row is None: return None
        if row['clave']==d.estado: return self.obtener(pid)
        if row['es_final']: raise ValueError('No se puede cambiar una postulacion finalizada')
        nuevo=self._query('SELECT id_estado FROM public.estados_postulacion WHERE clave=%s',(d.estado,),True)
        if nuevo is None: raise LookupError('Estado inexistente')
        self._query('UPDATE public.postulaciones SET id_estado=%s WHERE id_postulacion=%s RETURNING id_postulacion',(nuevo['id_estado'],pid),True)
        self._historial(pid,row['id_estado'],nuevo['id_estado'],actor,d.motivo)
        return self.obtener(pid)
    def retirar(self,id_postulacion,id_usuario):
        pid=validar_id(id_postulacion); actor=validar_id(id_usuario)
        row=self._query('''SELECT p.id_postulacion FROM public.postulaciones p JOIN public.egresados e USING(id_egresado)
           WHERE p.id_postulacion=%s AND e.id_usuario=%s FOR UPDATE OF p''',(pid,actor),True)
        if row is None: return None
        return self.cambiar_estado(pid,actor,{'estado':'retirada','motivo':'Retirada por el egresado'})
