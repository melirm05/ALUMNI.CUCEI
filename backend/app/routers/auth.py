import bcrypt
from app.security import issue_token, current_user, revoke_token, bearer
from fastapi.security import HTTPAuthorizationCredentials
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr
from app.database import get_db_connection

router = APIRouter(prefix="/auth", tags=["Autenticación"])

def hash_password(password: str) -> str:
    raw = password.encode("utf-8")
    if not 8 <= len(raw) <= 72:
        raise HTTPException(status_code=422, detail="La contraseña debe tener entre 8 y 72 bytes UTF-8")
    return bcrypt.hashpw(raw, bcrypt.gensalt(rounds=12)).decode("ascii")

def verify_password(password, stored):
    try:
        raw = password.encode("utf-8")
        return len(raw) <= 72 and stored.startswith(("$2a$", "$2b$", "$2y$")) and bcrypt.checkpw(raw, stored.encode("ascii"))
    except (ValueError, TypeError, AttributeError, UnicodeError):
        return False

# --- Esquemas de entrada ---
class LoginRequest(BaseModel):
    correo: EmailStr
    contrasena: str

class RegistroEgresadoRequest(BaseModel):
    correo: EmailStr
    contrasena: str
    nombres: str
    apellidos: str
    telefono: str | None = None
    id_carrera: int
    anio_inicio: int
    anio_graduacion: int | None = None
    promedio: float | None = None

class RegistroEmpresaRequest(BaseModel):
    # Datos de usuario/reclutador
    correo: EmailStr
    contrasena: str
    nombres: str
    apellidos: str
    puesto: str | None = None
    telefono: str | None = None
    # Datos de empresa y sede matriz
    nombre_empresa: str
    rfc: str
    industria: str | None = None
    sitio_web: str | None = None
    ciudad: str
    estado: str
    direccion: str | None = None

# --- Endpoints ---
@router.post("/login")
def login(datos: LoginRequest, conn=Depends(get_db_connection)):
    with conn.cursor() as cur:
        cur.execute("""
            SELECT u.id_usuario, u.correo, u.contrasena_cifrada, u.activo, r.nombre AS rol
            FROM usuarios u
            JOIN roles r ON u.id_rol = r.id_rol
            WHERE u.correo = %s;
        """, (datos.correo,))
        usuario = cur.fetchone()

        if not usuario or not verify_password(datos.contrasena, usuario["contrasena_cifrada"]):
            raise HTTPException(status_code=401, detail="Correo o contraseña incorrectos")

        if not usuario["activo"]:
            raise HTTPException(status_code=403, detail="Usuario inactivo")

        perfil = {}
        if usuario["rol"].lower() == "egresado":
            cur.execute("SELECT id_egresado, nombres, apellidos FROM egresados WHERE id_usuario = %s;", (usuario["id_usuario"],))
            perfil = cur.fetchone() or {}
        elif usuario["rol"].lower() == "reclutador":
            cur.execute("""
                SELECT r.id_reclutador, r.id_empresa, r.nombres, r.apellidos, e.nombre AS empresa
                FROM reclutadores r
                JOIN empresas e ON r.id_empresa = e.id_empresa
                WHERE r.id_usuario = %s;
            """, (usuario["id_usuario"],))
            perfil = cur.fetchone() or {}

        return {
            "access_token": issue_token(usuario["id_usuario"]),
            "token_type": "bearer",
            "expires_in": 3600,
            "id_usuario": usuario["id_usuario"],
            "correo": usuario["correo"],
            "rol": usuario["rol"],
            "perfil": perfil
        }

@router.post("/registro/egresado")
def registrar_egresado(datos: RegistroEgresadoRequest, conn=Depends(get_db_connection)):
    try:
        with conn.cursor() as cur:
            # 1. Obtener id_rol de Egresado
            cur.execute("SELECT id_rol FROM roles WHERE LOWER(nombre) = 'egresado';")
            rol = cur.fetchone()
            if not rol:
                raise HTTPException(status_code=500, detail="Rol 'Egresado' no configurado en BD")

            # 2. Insertar usuario
            cur.execute("""
                INSERT INTO usuarios (id_rol, correo, contrasena_cifrada)
                VALUES (%s, %s, %s)
                RETURNING id_usuario;
            """, (rol["id_rol"], datos.correo, hash_password(datos.contrasena)))
            id_usuario = cur.fetchone()["id_usuario"]

            # 3. Insertar perfil de egresado
            cur.execute("""
                INSERT INTO egresados (id_usuario, nombres, apellidos, telefono)
                VALUES (%s, %s, %s, %s)
                RETURNING id_egresado;
            """, (id_usuario, datos.nombres, datos.apellidos, datos.telefono))
            id_egresado = cur.fetchone()["id_egresado"]

            # 4. Vincular carrera académica
            cur.execute("""
                INSERT INTO egresados_carreras (id_egresado, id_carrera, anio_inicio, anio_graduacion, promedio)
                VALUES (%s, %s, %s, %s, %s);
            """, (id_egresado, datos.id_carrera, datos.anio_inicio, datos.anio_graduacion, datos.promedio))

        conn.commit()
        return {"mensaje": "Egresado registrado exitosamente", "id_usuario": id_usuario, "id_egresado": id_egresado}

    except HTTPException:
        conn.rollback()
        raise
    except Exception:
        conn.rollback()
        raise HTTPException(status_code=400, detail="No fue posible registrar el egresado; verifica los datos")

@router.post("/registro/empresa")
def registrar_empresa(datos: RegistroEmpresaRequest, conn=Depends(get_db_connection)):
    try:
        with conn.cursor() as cur:
            # 1. Obtener id_rol de Reclutador
            cur.execute("SELECT id_rol FROM roles WHERE LOWER(nombre) = 'reclutador';")
            rol = cur.fetchone()
            if not rol:
                raise HTTPException(status_code=500, detail="Rol 'Reclutador' no configurado en BD")

            # 2. Insertar usuario
            cur.execute("""
                INSERT INTO usuarios (id_rol, correo, contrasena_cifrada)
                VALUES (%s, %s, %s)
                RETURNING id_usuario;
            """, (rol["id_rol"], datos.correo, hash_password(datos.contrasena)))
            id_usuario = cur.fetchone()["id_usuario"]

            # 3. Insertar empresa (estatus 'pendiente' por defecto)
            cur.execute("""
                INSERT INTO empresas (nombre, rfc, industria, sitio_web, estatus)
                VALUES (%s, %s, %s, %s, 'pendiente')
                RETURNING id_empresa;
            """, (datos.nombre_empresa, datos.rfc, datos.industria, datos.sitio_web))
            id_empresa = cur.fetchone()["id_empresa"]

            # 4. Insertar sede matriz
            cur.execute("""
                INSERT INTO sedes_empresa (id_empresa, nombre, direccion, ciudad, estado, es_matriz)
                VALUES (%s, 'Sede Matriz', %s, %s, %s, true)
                RETURNING id_sede;
            """, (id_empresa, datos.direccion, datos.ciudad, datos.estado))

            # 5. Insertar reclutador
            cur.execute("""
                INSERT INTO reclutadores (id_usuario, id_empresa, nombres, apellidos, puesto, telefono)
                VALUES (%s, %s, %s, %s, %s, %s)
                RETURNING id_reclutador;
            """, (id_usuario, id_empresa, datos.nombres, datos.apellidos, datos.puesto, datos.telefono))
            id_reclutador = cur.fetchone()["id_reclutador"]

        conn.commit()
        return {
            "mensaje": "Empresa y reclutador registrados exitosamente",
            "id_usuario": id_usuario,
            "id_empresa": id_empresa,
            "id_reclutador": id_reclutador
        }

    except HTTPException:
        conn.rollback()
        raise
    except Exception:
        conn.rollback()
        raise HTTPException(status_code=400, detail="No fue posible registrar la empresa; verifica los datos")

@router.get("/me")
def me(usuario=Depends(current_user)):
    return usuario

@router.post("/logout")
def logout(credentials: HTTPAuthorizationCredentials = Depends(bearer)):
    if credentials:
        revoke_token(credentials.credentials)
    return {"mensaje": "Sesion cerrada"}
