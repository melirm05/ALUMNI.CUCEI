from fastapi import APIRouter, Depends
from app.database import get_db_connection

router = APIRouter(prefix="/catalogos", tags=["Catálogos"])

@router.get("/facultades")
def listar_facultades(conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("SELECT id_facultad, nombre FROM facultades ORDER BY nombre;")
        return cur.fetchall()

@router.get("/carreras")
def listar_carreras(id_facultad: int | None = None, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        if id_facultad:
            cur.execute("""
                SELECT c.id_carrera, c.nombre, c.nivel, f.nombre AS facultad
                FROM carreras c
                JOIN facultades f ON c.id_facultad = f.id_facultad
                WHERE c.id_facultad = %s
                ORDER BY c.nombre;
            """, (id_facultad,))
        else:
            cur.execute("""
                SELECT c.id_carrera, c.nombre, c.nivel, f.nombre AS facultad
                FROM carreras c
                JOIN facultades f ON c.id_facultad = f.id_facultad
                ORDER BY f.nombre, c.nombre;
            """)
        return cur.fetchall()

@router.get("/habilidades")
def listar_habilidades(conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            SELECT id_habilidad, nombre, categoria 
            FROM habilidades 
            WHERE activa = true 
            ORDER BY categoria, nombre;
        """)
        return cur.fetchall()

@router.get("/categorias-vacantes")
def listar_categorias_vacantes(conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("SELECT id_categoria, nombre FROM categorias_vacantes ORDER BY nombre;")
        return cur.fetchall()

@router.get("/prestaciones")
def listar_prestaciones(conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("SELECT id_prestacion, nombre FROM prestaciones ORDER BY nombre;")
        return cur.fetchall()

@router.get("/estados-postulacion")
def listar_estados_postulacion(conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("SELECT id_estado, clave, nombre, es_final, orden FROM estados_postulacion ORDER BY orden;")
        return cur.fetchall()