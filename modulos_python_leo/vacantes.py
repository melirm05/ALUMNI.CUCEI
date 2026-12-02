from datetime import date
from decimal import Decimal
from typing import Annotated, Literal
from pydantic import BaseModel, ConfigDict, Field, StringConstraints, model_validator
from psycopg.rows import dict_row

Id = Annotated[int, Field(strict=True, gt=0, le=2147483647)]
Money = Annotated[Decimal, Field(ge=0, max_digits=10, decimal_places=2)]

class Vacante(BaseModel):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=True)
    id_empresa: Id
    id_sede: Id
    id_reclutador: Id
    id_categoria: Id
    titulo: Annotated[str, StringConstraints(min_length=1, max_length=120)]
    descripcion: Annotated[str, StringConstraints(min_length=1, max_length=20000)]
    sueldo_min: Money | None = None
    sueldo_max: Money | None = None
    moneda: Annotated[str, StringConstraints(pattern=r'^[A-Z]{3}$')] = 'MXN'
    modalidad: Literal['presencial','remoto','hibrido']
    tipo_contrato: Literal['tiempo_completo','medio_tiempo','practicas','por_proyecto']
    estatus: Literal['borrador','publicada','pausada','cerrada'] = 'borrador'
    fecha_cierre: date | None = None

    @model_validator(mode='after')
    def validar_sueldos(self):
        if self.sueldo_min is not None and self.sueldo_max is not None and self.sueldo_min > self.sueldo_max:
            raise ValueError('El sueldo maximo debe ser mayor o igual al minimo')
        return self

COLUMNAS = tuple(Vacante.model_fields)
SELECT = '''SELECT v.*, e.nombre AS empresa, s.nombre AS sede, s.ciudad,
 c.nombre AS categoria, concat(r.nombres,' ',r.apellidos) AS reclutador
 FROM public.vacantes v JOIN public.empresas e USING (id_empresa)
 JOIN public.sedes_empresa s ON s.id_sede=v.id_sede
 JOIN public.categorias_vacantes c USING (id_categoria)
 JOIN public.reclutadores r ON r.id_reclutador=v.id_reclutador'''

def validar_id(value):
    if type(value) is not int or not 0 < value <= 2147483647:
        raise ValueError('Identificador invalido')
    return value

def paginacion(limite, offset):
    if type(limite) is not int or not 1 <= limite <= 500 or type(offset) is not int or offset < 0:
        raise ValueError('Paginacion invalida')

class Vacantes:
    """Recibe conexion psycopg; el llamador controla transacciones y permisos."""
    def __init__(self, conn): self.conn = conn
    def _query(self, sql, args=(), one=False):
        with self.conn.cursor(row_factory=dict_row) as cur:
            cur.execute(sql, args)
            return cur.fetchone() if one else cur.fetchall()
    def listar(self, limite=100, offset=0):
        paginacion(limite, offset)
        return self._query(SELECT+' ORDER BY v.id_vacante DESC LIMIT %s OFFSET %s', (limite,offset))
    def obtener(self, id_vacante):
        return self._query(SELECT+' WHERE v.id_vacante=%s', (validar_id(id_vacante),), True)
    def catalogos(self):
        return {k:self._query(q) for k,q in {
            'empresas':'SELECT id_empresa,nombre FROM public.empresas ORDER BY nombre',
            'sedes':'SELECT id_sede,id_empresa,nombre,ciudad FROM public.sedes_empresa ORDER BY nombre',
            'reclutadores':"SELECT id_reclutador,id_empresa,concat(nombres,' ',apellidos) AS nombre FROM public.reclutadores ORDER BY nombre",
            'categorias':'SELECT id_categoria,nombre FROM public.categorias_vacantes ORDER BY nombre'}.items()}
    def crear(self, data):
        d = Vacante.model_validate(data).model_dump()
        cols = ','.join(COLUMNAS)
        vals = ','.join(['%s']*len(COLUMNAS))
        return self._query(f'''INSERT INTO public.vacantes ({cols},fecha_publicacion)
          VALUES ({vals},CASE WHEN %s='publicada' THEN CURRENT_TIMESTAMP END) RETURNING *''',
          tuple(d[c] for c in COLUMNAS)+(d['estatus'],), True)
    def actualizar(self, id_vacante, data):
        d = Vacante.model_validate(data).model_dump()
        sets = ','.join(c+'=%s' for c in COLUMNAS)
        return self._query(f'''UPDATE public.vacantes SET {sets},
          fecha_publicacion=CASE WHEN %s='publicada' THEN COALESCE(fecha_publicacion,CURRENT_TIMESTAMP) ELSE fecha_publicacion END
          WHERE id_vacante=%s RETURNING *''', tuple(d[c] for c in COLUMNAS)+(d['estatus'],validar_id(id_vacante)), True)
    def eliminar(self, id_vacante):
        # Si tiene postulaciones la FK rechaza el borrado. El llamador hace rollback y devuelve 409.
        return self._query('DELETE FROM public.vacantes WHERE id_vacante=%s RETURNING id_vacante',(validar_id(id_vacante),),True) is not None
