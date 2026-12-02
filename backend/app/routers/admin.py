from fastapi import APIRouter, Depends, HTTPException
from app.database import get_db_connection

router = APIRouter(prefix="/admin", tags=["Administración y Reportes"])

# --- 1. KPIs Generales para DashboardAdminPage ---
@router.get("/dashboard")
def resumen_dashboard(conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            SELECT
                (SELECT COUNT(*) FROM egresados) AS total_egresados,
                (SELECT COUNT(*) FROM empresas WHERE estatus = 'verificada') AS empresas_verificadas,
                (SELECT COUNT(*) FROM empresas WHERE estatus = 'pendiente') AS empresas_pendientes,
                (SELECT COUNT(*) FROM vacantes WHERE estatus = 'publicada') AS vacantes_activas,
                (SELECT COUNT(*) FROM postulaciones) AS total_postulaciones,
                (SELECT COUNT(*) FROM postulaciones p
                 JOIN estados_postulacion ep ON p.id_estado = ep.id_estado
                 WHERE ep.clave = 'contratado') AS total_contratados;
        """)
        return cur.fetchone()

# --- 2. Gestión de Empresas (Validar / Suspender) ---
@router.get("/empresas")
def listar_empresas(estatus: str | None = None, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        if estatus:
            cur.execute("SELECT * FROM empresas WHERE estatus = %s ORDER BY fecha_registro DESC;", (estatus,))
        else:
            cur.execute("SELECT * FROM empresas ORDER BY fecha_registro DESC;")
        return cur.fetchall()

@router.patch("/empresas/{id_empresa}/estatus")
def actualizar_estatus_empresa(id_empresa: int, estatus: str, conn=Depends(get_db_connection)):
    if estatus not in ("pendiente", "verificada", "suspendida"):
        raise HTTPException(status_code=400, detail="Estatus inválido")
    with conn.cursor() as cur:
        cur.execute("""
            UPDATE empresas SET estatus = %s WHERE id_empresa = %s RETURNING id_empresa, nombre, estatus;
        """, (estatus, id_empresa))
        res = cur.fetchone()
        if not res:
            raise HTTPException(status_code=404, detail="Empresa no encontrada")
    conn.commit()
    return res

# --- 3. Gestión de Usuarios y Egresados ---
@router.get("/usuarios")
def listar_usuarios(conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            SELECT u.id_usuario, u.correo, u.activo, u.fecha_registro, r.nombre AS rol
            FROM usuarios u
            JOIN roles r ON u.id_rol = r.id_rol
            ORDER BY u.fecha_registro DESC;
        """)
        return cur.fetchall()

@router.patch("/usuarios/{id_usuario}/activo")
def cambiar_estado_usuario(id_usuario: int, activo: bool, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            UPDATE usuarios SET activo = %s WHERE id_usuario = %s RETURNING id_usuario, correo, activo;
        """, (activo, id_usuario))
        res = cur.fetchone()
        if not res:
            raise HTTPException(status_code=404, detail="Usuario no encontrado")
    conn.commit()
    return res

@router.get("/egresados")
def listar_egresados_admin(conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            SELECT eg.id_egresado, eg.nombres, eg.apellidos, u.correo,
                   c.nombre AS carrera, f.nombre AS facultad,
                   ec.anio_graduacion, ec.promedio
            FROM egresados eg
            JOIN usuarios u ON eg.id_usuario = u.id_usuario
            LEFT JOIN egresados_carreras ec ON eg.id_egresado = ec.id_egresado
            LEFT JOIN carreras c ON ec.id_carrera = c.id_carrera
            LEFT JOIN facultades f ON c.id_facultad = f.id_facultad
            ORDER BY eg.apellidos, eg.nombres;
        """)
        return cur.fetchall()

# --- 4. Reportes de Empleabilidad y Encuestas (ReportesPage / SeguimientoPage) ---
@router.get("/reportes/empleabilidad-por-carrera")
def reporte_empleabilidad_carrera(conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            SELECT 
                c.nombre AS carrera,
                f.nombre AS facultad,
                COUNT(DISTINCT ec.id_egresado) AS total_egresados,
                COUNT(DISTINCT CASE WHEN enc.tiene_empleo = true THEN enc.id_egresado END) AS empleados_encuestados,
                ROUND(AVG(enc.sueldo_mensual), 2) AS sueldo_promedio,
                ROUND(AVG(enc.meses_primer_empleo), 1) AS promedio_meses_primer_empleo
            FROM carreras c
            JOIN facultades f ON c.id_facultad = f.id_facultad
            LEFT JOIN egresados_carreras ec ON c.id_carrera = ec.id_carrera
            LEFT JOIN encuestas_empleabilidad enc ON ec.id_egresado = enc.id_egresado
            GROUP BY c.id_carrera, c.nombre, f.nombre
            ORDER BY total_egresados DESC, c.nombre;
        """)
        return cur.fetchall()

# --- 5. Auditoría (AuditoriaPage) ---
@router.get("/auditoria")
def consultar_bitacora(limit: int = 100, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            SELECT b.*, u.correo AS usuario
            FROM bitacora b
            LEFT JOIN usuarios u ON b.id_usuario = u.id_usuario
            ORDER BY b.fecha_registro DESC
            LIMIT %s;
        """, (limit,))
        return cur.fetchall()