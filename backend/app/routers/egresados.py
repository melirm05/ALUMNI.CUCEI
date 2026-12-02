from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from datetime import date
from app.database import get_db_connection

router = APIRouter(prefix="/egresados", tags=["Egresados y Currículum"])

# --- Modelos Pydantic ---
class PerfilUpdate(BaseModel):
    nombres: str
    apellidos: str
    telefono: str | None = None
    biografia: str | None = None
    enlace_linkedin: str | None = None

class HabilidadEgresadoCreate(BaseModel):
    id_habilidad: int
    anios_experiencia: float
    nivel: str  # 'basico', 'intermedio', 'avanzado'

class IdiomaEgresadoCreate(BaseModel):
    idioma: str
    nivel: str  # 'basico', 'intermedio', 'avanzado', 'nativo'

class ProyectoCreate(BaseModel):
    titulo: str
    descripcion: str | None = None
    enlace_proyecto: str | None = None
    fecha_inicio: date | None = None
    fecha_fin: date | None = None

class CertificacionCreate(BaseModel):
    nombre: str
    institucion_emisora: str | None = None
    fecha_emision: date | None = None
    enlace_credencial: str | None = None

class HistorialLaboralCreate(BaseModel):
    id_empresa: int | None = None
    nombre_empresa_externa: str | None = None
    puesto: str
    fecha_inicio: date
    fecha_fin: date | None = None
    es_actual: bool = False
    origen: str = "externo"  # 'bolsa' o 'externo'

class EncuestaCreate(BaseModel):
    id_empleo: int | None = None
    anio: int
    tiene_empleo: bool
    sueldo_mensual: float | None = None
    moneda: str = "MXN"
    meses_primer_empleo: int | None = None

# --- 1. Consultar y Actualizar Perfil Completo (CV Estructurado) ---
@router.get("/{id_egresado}")
def obtener_perfil_completo(id_egresado: int, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        # Datos básicos + correo
        cur.execute("""
            SELECT e.*, u.correo, u.fecha_registro
            FROM egresados e
            JOIN usuarios u ON e.id_usuario = u.id_usuario
            WHERE e.id_egresado = %s;
        """, (id_egresado,))
        perfil = cur.fetchone()
        if not perfil:
            raise HTTPException(status_code=404, detail="Egresado no encontrado")

        # Carreras
        cur.execute("""
            SELECT ec.id_carrera, c.nombre AS carrera, c.nivel, f.nombre AS facultad,
                   ec.anio_inicio, ec.anio_graduacion, ec.promedio
            FROM egresados_carreras ec
            JOIN carreras c ON ec.id_carrera = c.id_carrera
            JOIN facultades f ON c.id_facultad = f.id_facultad
            WHERE ec.id_egresado = %s;
        """, (id_egresado,))
        perfil["carreras"] = cur.fetchall()

        # Habilidades
        cur.execute("""
            SELECT eh.id_habilidad, h.nombre, h.categoria, eh.anios_experiencia, eh.nivel
            FROM egresados_habilidades eh
            JOIN habilidades h ON eh.id_habilidad = h.id_habilidad
            WHERE eh.id_egresado = %s
            ORDER BY eh.anios_experiencia DESC;
        """, (id_egresado,))
        perfil["habilidades"] = cur.fetchall()

        # Idiomas
        cur.execute("SELECT idioma, nivel FROM egresados_idiomas WHERE id_egresado = %s;", (id_egresado,))
        perfil["idiomas"] = cur.fetchall()

        # Proyectos de portafolio
        cur.execute("SELECT * FROM proyectos_portafolio WHERE id_egresado = %s ORDER BY fecha_inicio DESC;", (id_egresado,))
        perfil["proyectos"] = cur.fetchall()

        # Certificaciones
        cur.execute("SELECT * FROM certificaciones WHERE id_egresado = %s ORDER BY fecha_emision DESC;", (id_egresado,))
        perfil["certificaciones"] = cur.fetchall()

        return perfil

@router.put("/{id_egresado}")
def actualizar_perfil(id_egresado: int, datos: PerfilUpdate, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            UPDATE egresados
            SET nombres = %s, apellidos = %s, telefono = %s, biografia = %s, enlace_linkedin = %s
            WHERE id_egresado = %s
            RETURNING *;
        """, (datos.nombres, datos.apellidos, datos.telefono, datos.biografia, datos.enlace_linkedin, id_egresado))
        actualizado = cur.fetchone()
        if not actualizado:
            raise HTTPException(status_code=404, detail="Egresado no encontrado")
    conn.commit()
    return actualizado

# --- 2. Gestión de CV (Habilidades, Idiomas, Proyectos, Certificaciones) ---
@router.post("/{id_egresado}/habilidades")
def agregar_habilidad(id_egresado: int, datos: HabilidadEgresadoCreate, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            INSERT INTO egresados_habilidades (id_egresado, id_habilidad, anios_experiencia, nivel)
            VALUES (%s, %s, %s, %s)
            ON CONFLICT (id_egresado, id_habilidad)
            DO UPDATE SET anios_experiencia = EXCLUDED.anios_experiencia, nivel = EXCLUDED.nivel
            RETURNING *;
        """, (id_egresado, datos.id_habilidad, datos.anios_experiencia, datos.nivel))
        res = cur.fetchone()
    conn.commit()
    return res

@router.delete("/{id_egresado}/habilidades/{id_habilidad}")
def eliminar_habilidad(id_egresado: int, id_habilidad: int, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("DELETE FROM egresados_habilidades WHERE id_egresado = %s AND id_habilidad = %s;", (id_egresado, id_habilidad))
    conn.commit()
    return {"mensaje": "Habilidad eliminada"}

@router.post("/{id_egresado}/idiomas")
def agregar_idioma(id_egresado: int, datos: IdiomaEgresadoCreate, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            INSERT INTO egresados_idiomas (id_egresado, idioma, nivel)
            VALUES (%s, %s, %s)
            ON CONFLICT (id_egresado, idioma)
            DO UPDATE SET nivel = EXCLUDED.nivel
            RETURNING *;
        """, (id_egresado, datos.idioma, datos.nivel))
        res = cur.fetchone()
    conn.commit()
    return res

@router.post("/{id_egresado}/proyectos")
def agregar_proyecto(id_egresado: int, datos: ProyectoCreate, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            INSERT INTO proyectos_portafolio (id_egresado, titulo, descripcion, enlace_proyecto, fecha_inicio, fecha_fin)
            VALUES (%s, %s, %s, %s, %s, %s)
            RETURNING *;
        """, (id_egresado, datos.titulo, datos.descripcion, datos.enlace_proyecto, datos.fecha_inicio, datos.fecha_fin))
        res = cur.fetchone()
    conn.commit()
    return res

@router.post("/{id_egresado}/certificaciones")
def agregar_certificacion(id_egresado: int, datos: CertificacionCreate, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            INSERT INTO certificaciones (id_egresado, nombre, institucion_emisora, fecha_emision, enlace_credencial)
            VALUES (%s, %s, %s, %s, %s)
            RETURNING *;
        """, (id_egresado, datos.nombre, datos.institucion_emisora, datos.fecha_emision, datos.enlace_credencial))
        res = cur.fetchone()
    conn.commit()
    return res

# --- 3. Seguimiento Institucional (Historial Laboral y Encuesta Anual) ---
@router.get("/{id_egresado}/historial-laboral")
def listar_historial_laboral(id_egresado: int, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            SELECT hl.*, COALESCE(e.nombre, hl.nombre_empresa_externa) AS empresa
            FROM historial_laboral hl
            LEFT JOIN empresas e ON hl.id_empresa = e.id_empresa
            WHERE hl.id_egresado = %s
            ORDER BY hl.es_actual DESC, hl.fecha_inicio DESC;
        """, (id_egresado,))
        return cur.fetchall()

@router.post("/{id_egresado}/historial-laboral")
def registrar_empleo(id_egresado: int, datos: HistorialLaboralCreate, conn=Depends(get_db_connection)):
    try:
        with conn.cursor() as cur:
            cur.execute("""
                INSERT INTO historial_laboral (
                    id_egresado, id_empresa, nombre_empresa_externa, puesto,
                    fecha_inicio, fecha_fin, es_actual, origen
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING *;
            """, (
                id_egresado, datos.id_empresa, datos.nombre_empresa_externa, datos.puesto,
                datos.fecha_inicio, datos.fecha_fin, datos.es_actual, datos.origen
            ))
            res = cur.fetchone()
        conn.commit()
        return res
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/{id_egresado}/encuestas")
def listar_encuestas_egresado(id_egresado: int, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("SELECT * FROM encuestas_empleabilidad WHERE id_egresado = %s ORDER BY anio DESC;", (id_egresado,))
        return cur.fetchall()

@router.post("/{id_egresado}/encuestas")
def responder_encuesta(id_egresado: int, datos: EncuestaCreate, conn=Depends(get_db_connection)):
    try:
        with conn.cursor() as cur:
            cur.execute("""
                INSERT INTO encuestas_empleabilidad (
                    id_egresado, id_empleo, anio, tiene_empleo, sueldo_mensual, moneda, meses_primer_empleo
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                ON CONFLICT (id_egresado, anio)
                DO UPDATE SET
                    id_empleo = EXCLUDED.id_empleo,
                    tiene_empleo = EXCLUDED.tiene_empleo,
                    sueldo_mensual = EXCLUDED.sueldo_mensual,
                    meses_primer_empleo = EXCLUDED.meses_primer_empleo,
                    fecha_respuesta = CURRENT_TIMESTAMP
                RETURNING *;
            """, (
                id_egresado, datos.id_empleo, datos.anio, datos.tiene_empleo,
                datos.sueldo_mensual, datos.moneda, datos.meses_primer_empleo
            ))
            res = cur.fetchone()
        conn.commit()
        return res
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=400, detail=str(e))