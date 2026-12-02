from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from datetime import date
from app.database import get_db_connection

router = APIRouter(prefix="/vacantes", tags=["Vacantes"])

class VacanteHabilidadItem(BaseModel):
    id_habilidad: int
    tipo_requisito: str  # 'obligatoria' o 'deseable'
    anios_minimos: float | None = 0

class VacantePrestacionItem(BaseModel):
    id_prestacion: int
    detalle: str | None = None

class VacanteCreate(BaseModel):
    id_empresa: int
    id_sede: int
    id_reclutador: int
    id_categoria: int
    titulo: str
    descripcion: str
    sueldo_min: float | None = None
    sueldo_max: float | None = None
    moneda: str = "MXN"
    modalidad: str       # 'presencial', 'remoto', 'hibrido'
    tipo_contrato: str   # 'tiempo_completo', 'medio_tiempo', 'practicas', 'por_proyecto'
    estatus: str = "publicada"
    fecha_cierre: date | None = None
    habilidades: list[VacanteHabilidadItem] = []
    prestaciones: list[VacantePrestacionItem] = []

# --- Listar vacantes (con filtros opcionales) ---
@router.get("/")
def listar_vacantes(
    estatus: str | None = "publicada",
    modalidad: str | None = None,
    id_categoria: int | None = None,
    id_empresa: int | None = None,
    conn=Depends(get_db_connection)
):
    query = """
        SELECT v.*, e.nombre AS empresa, e.enlace_logo,
               s.ciudad, s.estado, c.nombre AS categoria
        FROM vacantes v
        JOIN empresas e ON v.id_empresa = e.id_empresa
        JOIN sedes_empresa s ON v.id_sede = s.id_sede
        JOIN categorias_vacantes c ON v.id_categoria = c.id_categoria
        WHERE 1=1
    """
    params = []
    if estatus:
        query += " AND v.estatus = %s"
        params.append(estatus)
    if modalidad:
        query += " AND v.modalidad = %s"
        params.append(modalidad)
    if id_categoria:
        query += " AND v.id_categoria = %s"
        params.append(id_categoria)
    if id_empresa:
        query += " AND v.id_empresa = %s"
        params.append(id_empresa)

    query += " ORDER BY v.fecha_registro DESC;"

    with conn.cursor() as cur:
        cur.execute(query, tuple(params))
        return cur.fetchall()

# --- Match de vacantes para un egresado (Query SQL analítica) ---
@router.get("/match/{id_egresado}")
def vacantes_con_match(id_egresado: int, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            SELECT 
                v.id_vacante, v.titulo, e.nombre AS empresa, v.modalidad,
                v.sueldo_min, v.sueldo_max, s.ciudad,
                COUNT(vh.id_habilidad) AS total_requisitos,
                COUNT(eh.id_habilidad) AS requisitos_cumplidos,
                CASE 
                    WHEN COUNT(vh.id_habilidad) = 0 THEN 100
                    ELSE ROUND((COUNT(eh.id_habilidad)::decimal / COUNT(vh.id_habilidad)) * 100, 0)
                END AS porcentaje_match
            FROM vacantes v
            JOIN empresas e ON v.id_empresa = e.id_empresa
            JOIN sedes_empresa s ON v.id_sede = s.id_sede
            LEFT JOIN vacantes_habilidades vh ON v.id_vacante = vh.id_vacante
            LEFT JOIN egresados_habilidades eh 
                ON vh.id_habilidad = eh.id_habilidad AND eh.id_egresado = %s
            WHERE v.estatus = 'publicada'
            GROUP BY v.id_vacante, e.nombre, s.ciudad
            ORDER BY porcentaje_match DESC, v.fecha_registro DESC;
        """, (id_egresado,))
        return cur.fetchall()

# --- Detalle completo de una vacante ---
@router.get("/{id_vacante}")
def detalle_vacante(id_vacante: int, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            SELECT v.*, e.nombre AS empresa, e.sitio_web,
                   s.nombre AS sede, s.ciudad, s.estado, c.nombre AS categoria
            FROM vacantes v
            JOIN empresas e ON v.id_empresa = e.id_empresa
            JOIN sedes_empresa s ON v.id_sede = s.id_sede
            JOIN categorias_vacantes c ON v.id_categoria = c.id_categoria
            WHERE v.id_vacante = %s;
        """, (id_vacante,))
        vacante = cur.fetchone()
        if not vacante:
            raise HTTPException(status_code=404, detail="Vacante no encontrada")

        cur.execute("""
            SELECT vh.id_habilidad, h.nombre, vh.tipo_requisito, vh.anios_minimos
            FROM vacantes_habilidades vh
            JOIN habilidades h ON vh.id_habilidad = h.id_habilidad
            WHERE vh.id_vacante = %s;
        """, (id_vacante,))
        vacante["habilidades"] = cur.fetchall()

        cur.execute("""
            SELECT vp.id_prestacion, p.nombre, vp.detalle
            FROM vacantes_prestaciones vp
            JOIN prestaciones p ON vp.id_prestacion = p.id_prestacion
            WHERE vp.id_vacante = %s;
        """, (id_vacante,))
        vacante["prestaciones"] = cur.fetchall()

        return vacante

# --- Crear vacante con sus habilidades y prestaciones (Transacción) ---
@router.post("/")
def crear_vacante(datos: VacanteCreate, conn=Depends(get_db_connection)):
    try:
        with conn.cursor() as cur:
            cur.execute("""
                INSERT INTO vacantes (
                    id_empresa, id_sede, id_reclutador, id_categoria, titulo, descripcion,
                    sueldo_min, sueldo_max, moneda, modalidad, tipo_contrato, estatus,
                    fecha_publicacion, fecha_cierre
                )
                VALUES (
                    %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s,
                    CASE WHEN %s = 'publicada' THEN CURRENT_TIMESTAMP ELSE NULL END,
                    %s
                )
                RETURNING id_vacante;
            """, (
                datos.id_empresa, datos.id_sede, datos.id_reclutador, datos.id_categoria,
                datos.titulo, datos.descripcion, datos.sueldo_min, datos.sueldo_max,
                datos.moneda, datos.modalidad, datos.tipo_contrato, datos.estatus,
                datos.estatus, datos.fecha_cierre
            ))
            id_vacante = cur.fetchone()["id_vacante"]

            for hab in datos.habilidades:
                cur.execute("""
                    INSERT INTO vacantes_habilidades (id_vacante, id_habilidad, tipo_requisito, anios_minimos)
                    VALUES (%s, %s, %s, %s);
                """, (id_vacante, hab.id_habilidad, hab.tipo_requisito, hab.anios_minimos))

            for prest in datos.prestaciones:
                cur.execute("""
                    INSERT INTO vacantes_prestaciones (id_vacante, id_prestacion, detalle)
                    VALUES (%s, %s, %s);
                """, (id_vacante, prest.id_prestacion, prest.detalle))

        conn.commit()
        return {"mensaje": "Vacante creada exitosamente", "id_vacante": id_vacante}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=400, detail=f"Error al crear vacante: {str(e)}")

# --- Cambiar estatus de vacante (publicada, pausada, cerrada) ---
@router.patch("/{id_vacante}/estatus")
def cambiar_estatus_vacante(id_vacante: int, estatus: str, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            UPDATE vacantes
            SET estatus = %s,
                fecha_publicacion = CASE WHEN %s = 'publicada' AND fecha_publicacion IS NULL THEN CURRENT_TIMESTAMP ELSE fecha_publicacion END
            WHERE id_vacante = %s
            RETURNING id_vacante, titulo, estatus;
        """, (estatus, estatus, id_vacante))
        res = cur.fetchone()
        if not res:
            raise HTTPException(status_code=404, detail="Vacante no encontrada")
    conn.commit()
    return res