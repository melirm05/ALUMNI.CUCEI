from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from datetime import datetime
from app.database import get_db_connection

router = APIRouter(prefix="/postulaciones", tags=["Postulaciones y Entrevistas"])

class PostulacionCreate(BaseModel):
    id_vacante: int
    id_egresado: int
    id_usuario_accion: int  # Usuario que realiza la acción (egresado)
    carta_presentacion: str | None = None

class CambioEstadoRequest(BaseModel):
    id_estado_nuevo: int
    id_usuario_accion: int  # Usuario que cambia el estado (reclutador/admin/egresado)
    motivo: str | None = None

class EntrevistaCreate(BaseModel):
    id_postulacion: int
    id_reclutador: int
    fecha_programada: datetime
    tipo: str  # 'telefonica', 'video', 'presencial'
    lugar_o_enlace: str | None = None

class RetroalimentacionCreate(BaseModel):
    calificacion: int  # 1 a 5
    recomendacion: str  # 'avanzar', 'en_espera', 'descartar'
    comentarios: str | None = None

# --- 1. Postularse a una vacante ---
@router.post("/")
def crear_postulacion(datos: PostulacionCreate, conn=Depends(get_db_connection)):
    try:
        with conn.cursor() as cur:
            # Verificar que la vacante esté publicada
            cur.execute("SELECT estatus, titulo FROM vacantes WHERE id_vacante = %s;", (datos.id_vacante,))
            vacante = cur.fetchone()
            if not vacante or vacante["estatus"] != "publicada":
                raise HTTPException(status_code=400, detail="La vacante no está disponible para postulación")

            # Insertar postulación en estado 1 ('postulada')
            cur.execute("""
                INSERT INTO postulaciones (id_vacante, id_egresado, id_estado, carta_presentacion)
                VALUES (%s, %s, 1, %s)
                RETURNING id_postulacion;
            """, (datos.id_vacante, datos.id_egresado, datos.carta_presentacion))
            id_postulacion = cur.fetchone()["id_postulacion"]

            # Registrar estado inicial en historial
            cur.execute("""
                INSERT INTO historial_estados_postulacion (
                    id_postulacion, id_estado_anterior, id_estado_nuevo, id_usuario, motivo
                )
                VALUES (%s, NULL, 1, %s, 'Postulación inicial del egresado');
            """, (id_postulacion, datos.id_usuario_accion))

        conn.commit()
        return {"mensaje": "Postulación registrada", "id_postulacion": id_postulacion}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=400, detail=f"No se pudo completar la postulación: {str(e)}")

# --- 2. Consultar postulaciones de un egresado ---
@router.get("/egresado/{id_egresado}")
def postulaciones_por_egresado(id_egresado: int, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            SELECT p.id_postulacion, p.fecha_postulacion, p.fecha_actualizacion,
                   ep.id_estado, ep.clave AS estado_clave, ep.nombre AS estado,
                   v.id_vacante, v.titulo AS vacante, v.modalidad,
                   e.nombre AS empresa, s.ciudad
            FROM postulaciones p
            JOIN estados_postulacion ep ON p.id_estado = ep.id_estado
            JOIN vacantes v ON p.id_vacante = v.id_vacante
            JOIN empresas e ON v.id_empresa = e.id_empresa
            JOIN sedes_empresa s ON v.id_sede = s.id_sede
            WHERE p.id_egresado = %s
            ORDER BY p.fecha_actualizacion DESC;
        """, (id_egresado,))
        return cur.fetchall()

# --- 3. Consultar candidatos postulados a una vacante o empresa ---
@router.get("/vacante/{id_vacante}")
def postulaciones_por_vacante(id_vacante: int, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            SELECT p.id_postulacion, p.fecha_postulacion, p.carta_presentacion,
                   ep.id_estado, ep.nombre AS estado,
                   eg.id_egresado, eg.nombres, eg.apellidos, eg.enlace_linkedin,
                   u.correo
            FROM postulaciones p
            JOIN estados_postulacion ep ON p.id_estado = ep.id_estado
            JOIN egresados eg ON p.id_egresado = eg.id_egresado
            JOIN usuarios u ON eg.id_usuario = u.id_usuario
            WHERE p.id_vacante = %s
            ORDER BY p.fecha_postulacion DESC;
        """, (id_vacante,))
        return cur.fetchall()

# --- 4. Máquina de Estados: Cambiar estado de postulación ---
@router.patch("/{id_postulacion}/estado")
def cambiar_estado_postulacion(id_postulacion: int, datos: CambioEstadoRequest, conn=Depends(get_db_connection)):
    try:
        with conn.cursor() as cur:
            # Obtener estado actual y datos vinculados
            cur.execute("""
                SELECT p.id_estado, p.id_egresado, p.id_vacante,
                       eg.id_usuario AS id_usuario_egresado,
                       v.id_empresa, v.titulo AS titulo_vacante
                FROM postulaciones p
                JOIN egresados eg ON p.id_egresado = eg.id_egresado
                JOIN vacantes v ON p.id_vacante = v.id_vacante
                WHERE p.id_postulacion = %s;
            """, (id_postulacion,))
            actual = cur.fetchone()
            if not actual:
                raise HTTPException(status_code=404, detail="Postulación no encontrada")

            id_estado_anterior = actual["id_estado"]

            # Actualizar postulación
            cur.execute("""
                UPDATE postulaciones
                SET id_estado = %s, fecha_actualizacion = CURRENT_TIMESTAMP
                WHERE id_postulacion = %s;
            """, (datos.id_estado_nuevo, id_postulacion))

            # Insertar en historial de auditoría
            cur.execute("""
                INSERT INTO historial_estados_postulacion (
                    id_postulacion, id_estado_anterior, id_estado_nuevo, id_usuario, motivo
                )
                VALUES (%s, %s, %s, %s, %s);
            """, (id_postulacion, id_estado_anterior, datos.id_estado_nuevo, datos.id_usuario_accion, datos.motivo))

            # Obtener nombre del nuevo estado para notificar al egresado
            cur.execute("SELECT clave, nombre FROM estados_postulacion WHERE id_estado = %s;", (datos.id_estado_nuevo,))
            nuevo_estado = cur.fetchone()

            cur.execute("""
                INSERT INTO notificaciones (id_usuario, tipo, titulo, mensaje)
                VALUES (%s, 'postulacion', %s, %s);
            """, (
                actual["id_usuario_egresado"],
                f"Actualización en: {actual['titulo_vacante']}",
                f"Tu postulación cambió al estado: {nuevo_estado['nombre']}."
            ))

            # Automatización institucional: si clave == 'contratado', registrar en historial_laboral
            if nuevo_estado["clave"] == "contratado":
                cur.execute("""
                    INSERT INTO historial_laboral (
                        id_egresado, id_empresa, id_postulacion, puesto,
                        fecha_inicio, es_actual, origen
                    )
                    VALUES (%s, %s, %s, %s, CURRENT_DATE, true, 'bolsa');
                """, (actual["id_egresado"], actual["id_empresa"], id_postulacion, actual["titulo_vacante"]))

        conn.commit()
        return {"mensaje": f"Estado actualizado a {nuevo_estado['nombre']}"}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=400, detail=f"Error al cambiar estado: {str(e)}")

# --- 5. Historial de cambios de una postulación ---
@router.get("/{id_postulacion}/historial")
def historial_postulacion(id_postulacion: int, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            SELECT h.id_historial, h.fecha_cambio, h.motivo,
                   ea.nombre AS estado_anterior,
                   en.nombre AS estado_nuevo,
                   u.correo AS modificado_por
            FROM historial_estados_postulacion h
            LEFT JOIN estados_postulacion ea ON h.id_estado_anterior = ea.id_estado
            JOIN estados_postulacion en ON h.id_estado_nuevo = en.id_estado
            JOIN usuarios u ON h.id_usuario = u.id_usuario
            WHERE h.id_postulacion = %s
            ORDER BY h.fecha_cambio ASC;
        """, (id_postulacion,))
        return cur.fetchall()

# --- 6. Agendar entrevista y registrar retroalimentación ---
@router.post("/entrevistas")
def agendar_entrevista(datos: EntrevistaCreate, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            INSERT INTO entrevistas (id_postulacion, id_reclutador, fecha_programada, tipo, lugar_o_enlace, estatus)
            VALUES (%s, %s, %s, %s, %s, 'programada')
            RETURNING *;
        """, (datos.id_postulacion, datos.id_reclutador, datos.fecha_programada, datos.tipo, datos.lugar_o_enlace))
        res = cur.fetchone()
    conn.commit()
    return res

@router.post("/entrevistas/{id_entrevista}/retroalimentacion")
def registrar_retroalimentacion(id_entrevista: int, datos: RetroalimentacionCreate, conn=Depends(get_db_connection)):
    try:
        with conn.cursor() as cur:
            cur.execute("""
                INSERT INTO retroalimentacion_entrevista (id_entrevista, calificacion, recomendacion, comentarios)
                VALUES (%s, %s, %s, %s)
                RETURNING *;
            """, (id_entrevista, datos.calificacion, datos.recomendacion, datos.comentarios))
            res = cur.fetchone()

            cur.execute("UPDATE entrevistas SET estatus = 'realizada' WHERE id_entrevista = %s;", (id_entrevista,))
        conn.commit()
        return res
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=400, detail=str(e))