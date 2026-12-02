from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, catalogos, egresados, vacantes, postulaciones, admin

app = FastAPI(title="API Alumni CUCEI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/v1/health")
def health_check():
    return {"status": "ok", "mensaje": "Backend Alumni CUCEI funcionando"}

app.include_router(auth.router, prefix="/api/v1")
app.include_router(catalogos.router, prefix="/api/v1")
app.include_router(egresados.router, prefix="/api/v1")
app.include_router(vacantes.router, prefix="/api/v1")
app.include_router(postulaciones.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1")