from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.database import get_db_connection, get_mongo
from app.security import require_admin
from app.routers import auth, catalogos, admin, modulos, portal_egresado, portal_empresa

app = FastAPI(title='API Alumni CUCEI',version='1.0.1')
app.add_middleware(CORSMiddleware,allow_origins=['http://localhost:5173','http://127.0.0.1:5173'],allow_credentials=False,allow_methods=['GET','POST','PUT','PATCH','DELETE','OPTIONS'],allow_headers=['Authorization','Content-Type'])

@app.get('/api/v1/health')
def health_check(conn=Depends(get_db_connection),db=Depends(get_mongo)):
    with conn.cursor() as cur:
        cur.execute('SELECT current_database() AS database, (SELECT COUNT(*) FROM egresados) AS egresados')
        pg=cur.fetchone()
    db.command('ping')
    return {'status':'ok','postgresql':pg,'mongodb':{'database':db.name,'colecciones':len(db.list_collection_names())}}

app.include_router(auth.router,prefix='/api/v1')
app.include_router(catalogos.router,prefix='/api/v1')
app.include_router(admin.router,prefix='/api/v1',dependencies=[Depends(require_admin)])
app.include_router(modulos.router,prefix='/api/v1')
app.include_router(portal_egresado.router,prefix='/api/v1')
app.include_router(portal_empresa.router,prefix='/api/v1')
# Los routers originales egresados, vacantes y postulaciones permanecen en el repositorio.
# No se exponen hasta integrar sus permisos por propietario y validar sus contratos.
