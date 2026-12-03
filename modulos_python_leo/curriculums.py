from typing import Annotated
from urllib.parse import urlsplit
from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator
from psycopg.rows import dict_row
from pymongo import ReturnDocument
from .vacantes import validar_id, paginacion

class Habilidad(BaseModel):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=True)
    name: Annotated[str, StringConstraints(min_length=1,max_length=150)]
    category: str | None = Field(default=None,max_length=100)
    level: str | None = Field(default=None,max_length=100)
    years_experience: float | None = Field(default=None,ge=0,le=100,allow_inf_nan=False)

class CambiosCV(BaseModel):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=True)
    summary: str | None = Field(default=None,max_length=10000)
    linkedin: str | None = Field(default=None,max_length=255)
    skills: list[Habilidad] = Field(default_factory=list,max_length=100)
    @field_validator('linkedin')
    @classmethod
    def validar_link(cls,v):
        if not v: return None
        p=urlsplit(v)
        host=p.hostname or ''
        if p.scheme!='https' or p.username or p.password or not (host=='linkedin.com' or host.endswith('.linkedin.com')):
            raise ValueError('Debe ser una URL HTTPS de LinkedIn')
        return v

def serializar(doc):
    if doc is None: return None
    doc=dict(doc)
    if '_id' in doc: doc['_id']=str(doc['_id'])
    return doc

class Curriculums:
    """El llamador debe verificar identidad, rol y propiedad antes de invocar."""
    def __init__(self, conn, collection): self.conn, self.collection = conn, collection
    def listar(self, limite=100, offset=0):
        paginacion(limite,offset)
        return [serializar(d) for d in self.collection.find({}).sort('id_profile',1).skip(offset).limit(limite)]
    def obtener(self, id_profile):
        return serializar(self.collection.find_one({'id_profile':validar_id(id_profile)}))
    def crear(self, id_profile, data):
        perfil=validar_id(id_profile)
        d=CambiosCV.model_validate(data).model_dump(mode='json')
        with self.conn.cursor(row_factory=dict_row) as cur:
            cur.execute('SELECT nombres,apellidos FROM public.egresados WHERE id_egresado=%s',(perfil,))
            row=cur.fetchone()
        if row is None: raise LookupError('El egresado no existe en PostgreSQL')
        doc={'id_profile':perfil,'first_name':row['nombres'],'last_name':row['apellidos'],
             'education':[],'languages':[],'certifications':[],'projects':[],'experience':[],**d}
        r=self.collection.insert_one(doc)
        return serializar({**doc,'_id':r.inserted_id})
    def actualizar(self,id_profile,data):
        patch=CambiosCV.model_validate(data).model_dump(mode='json',exclude_unset=True)
        if not patch: raise ValueError('No hay campos editables')
        return serializar(self.collection.find_one_and_update({'id_profile':validar_id(id_profile)}, {'$set':patch}, return_document=ReturnDocument.AFTER))
    def eliminar(self,id_profile):
        return self.collection.delete_one({'id_profile':validar_id(id_profile)}).deleted_count == 1
