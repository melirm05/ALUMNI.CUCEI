"""Valida documentos existentes; --apply instala validadores solo si pasan la revision."""
import argparse
from pymongo import MongoClient
from pymongo.errors import WriteError
from uuid import uuid4

ID={'bsonType':['int','long','double','decimal'],'minimum':1,'multipleOf':1}
NUM={'bsonType':['int','long','double','decimal','null']}
STR={'bsonType':'string'}
OPTSTR={'bsonType':['string','null']}
ARRAY={'bsonType':'array'}
DATE={'bsonType':['string','date','null']}
STATUS=['postulada','en_revision','entrevista','oferta','contratado','rechazada','retirada']

def schema(required, properties):
    return {'$jsonSchema':{'bsonType':'object','required':required,'properties':properties}}

VALIDADORES={
 'alumni_cv':schema(['id_profile','first_name','last_name','skills'],{
    'id_profile':ID,'first_name':STR,'last_name':STR,'summary':OPTSTR,'linkedin':OPTSTR,
    'skills':{'bsonType':'array','items':{'bsonType':'object','required':['name'],'properties':{'name':STR}}},
    **{k:ARRAY for k in ['education','languages','certifications','projects','experience']}}),
 'job_search_index':schema(['id_job','id_company','title','status'],{
    'id_job':ID,'id_company':ID,'title':STR,'company':STR,'status':{'enum':['borrador','publicada','pausada','cerrada']},
    'published_at':DATE,'closing_date':DATE,'salary_min':NUM,'salary_max':NUM,'skills':ARRAY}),
 'application_timeline':schema(['id_application','id_job','id_profile','status','events'],{
    'id_application':ID,'id_job':ID,'id_profile':ID,'status':{'enum':STATUS},'events':ARRAY,'applied_at':DATE,'updated_at':DATE}),
 'survey_responses':schema(['id_survey','id_profile','year','employed'],{
    'id_survey':ID,'id_profile':ID,'year':ID,'employed':{'bsonType':'bool'},'monthly_salary':NUM,'answered_at':DATE}),
 'employability_metrics':schema(['year','faculty','degree','responses','employed','employment_rate_pct'],{
    'year':ID,'faculty':STR,'degree':STR,'responses':{'bsonType':['int','long','double','decimal'],'minimum':0,'multipleOf':1},
    'employed':{'bsonType':['int','long','double','decimal'],'minimum':0,'multipleOf':1},
    'employment_rate_pct':{'bsonType':['int','long','double','decimal'],'minimum':0,'maximum':100},'avg_salary_mxn':NUM})
}

def main():
    parser=argparse.ArgumentParser(); parser.add_argument('--apply',action='store_true'); args=parser.parse_args()
    with MongoClient('mongodb://127.0.0.1:27017',serverSelectionTimeoutMS=5000) as client:
        db=client['alumni_db']; info={r['name']:r for r in db.list_collections()}
        for name,validator in VALIDADORES.items():
            if name not in info: raise RuntimeError('Falta coleccion '+name)
            c=db[name]; invalid=c.count_documents({'$nor':[validator]})
            print(f'{name}: {c.count_documents({})} documentos; invalidos: {invalid}')
            if invalid: raise RuntimeError('Hay documentos incompatibles; no se instalaron validadores')
            existing=info[name].get('options',{}).get('validator',{})
            if existing and existing!=validator: raise RuntimeError('Ya existe un validador diferente en '+name+'; revisar antes de sustituirlo')
        name='prueba_validacion_leo_'+uuid4().hex
        c=db.create_collection(name,validator=VALIDADORES['alumni_cv'],validationLevel='strict',validationAction='error')
        try:
            c.insert_one({'id_profile':1,'first_name':'Prueba','last_name':'Temporal','skills':[{'name':'Python'}]})
            try: c.insert_one({'id_profile':2,'first_name':'Invalido','last_name':'Temporal','skills':'no es una lista'})
            except WriteError as exc:
                if exc.code!=121: raise
                print('OK MongoDB rechaza documento invalido (121)')
            else: raise AssertionError('Se acepto documento invalido')
        finally: db.drop_collection(name)
        if args.apply:
            for name,validator in VALIDADORES.items():
                db.command('collMod',name,validator=validator,validationLevel='strict',validationAction='error')
                print('OK Validador instalado: '+name)
            print('VALIDADORES INSTALADOS')
        else: print('REVISION COMPLETADA; no se modificaron validadores existentes')
if __name__=='__main__': main()
