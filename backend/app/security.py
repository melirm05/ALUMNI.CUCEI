"""Sesiones opacas en memoria para demostración local, un solo proceso."""
import hashlib
import secrets
import time
from threading import Lock
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.database import get_db_connection

bearer = HTTPBearer(auto_error=False)
_sessions = {}
_lock = Lock()
TTL = 3600

def _key(token):
    return hashlib.sha256(token.encode()).digest()

def issue_token(uid):
    token = secrets.token_urlsafe(32)
    now = time.monotonic()
    with _lock:
        for k, (_, expires) in list(_sessions.items()):
            if expires <= now:
                del _sessions[k]
        _sessions[_key(token)] = (uid, now + TTL)
    return token

def revoke_token(token):
    with _lock:
        _sessions.pop(_key(token), None)

def current_user(credentials: HTTPAuthorizationCredentials = Depends(bearer), conn=Depends(get_db_connection)):
    err = HTTPException(401, 'Sesion inexistente o expirada', headers={'WWW-Authenticate':'Bearer'})
    if not credentials:
        raise err
    with _lock:
        record = _sessions.get(_key(credentials.credentials))
    if record is None or record[1] <= time.monotonic():
        raise err
    with conn.cursor() as cur:
        cur.execute('''SELECT u.id_usuario,u.correo,r.nombre AS rol,eg.id_egresado,
          rec.id_empresa,rec.id_reclutador FROM usuarios u JOIN roles r USING(id_rol)
          LEFT JOIN egresados eg USING(id_usuario) LEFT JOIN reclutadores rec USING(id_usuario)
          WHERE u.id_usuario=%s AND u.activo''',(record[0],))
        user=cur.fetchone()
    if user is None:
        raise err
    return user

def require_admin(user=Depends(current_user)):
    if user['rol'].lower() != 'administrador':
        raise HTTPException(403,'Se requiere rol Administrador')
    return user
