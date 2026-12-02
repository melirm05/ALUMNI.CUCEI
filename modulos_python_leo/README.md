# Módulos CRUD Python — ALUMNI.CUCEI

Servicios independientes de FastAPI. No arrancan un servidor ni exponen rutas sin autenticación. Se eligió psycopg 3 síncrono y PyMongo síncrono; si el backend del equipo usa SQLAlchemy/async será necesario adaptar la inyección de conexiones o ejecutar estas operaciones en controladores síncronos. No copiar credenciales al repositorio.

Desde raíz del repositorio en PowerShell:

```powershell
py -m venv .\modulos_python_leo\.venv
& .\modulos_python_leo\.venv\Scripts\python.exe -m pip install -r .\modulos_python_leo\requirements.txt
& .\modulos_python_leo\.venv\Scripts\python.exe -m modulos_python_leo.pruebas
```

Las pruebas requieren PostgreSQL local, base alumni_cucei_dev con seeds y triggers; MongoDB local, alumni_db con seeds. Se solicita contraseña sin guardarla. Pruebas SQL en transacción con rollback (secuencia serial puede avanzar); las pruebas de escritura documental se realizan en una colección temporal con nombre único que se elimina al final. La colección real se consulta pero no se modifica.

## Contrato de integración provisional

- `Vacantes(conn)`: listar, obtener(id_vacante), catalogos, crear(data), actualizar(id_vacante,data), eliminar(id_vacante). La actualización reemplaza campos editables. `Vacante` valida los datos. La conexión es psycopg; el controlador debe hacer commit/rollback. Consultas parametrizadas. No eliminar vacantes con postulaciones: FK 23503, devolver HTTP 409; para retirar una oferta, usar estatus cerrada.
- `Curriculums(conn, collection)`: listar, obtener(id_profile), crear(id_profile,data), actualizar(id_profile,data), eliminar(id_profile). `id_profile` corresponde a `egresados.id_egresado`. Campos editables por ahora: summary, linkedin, skills. Otros campos se preservan en edición. Requiere índice único existente. Duplicado: HTTP 409; egresado inexistente: 404.
- Integrar con identidad real del backend, nunca confiar en identificadores de usuario enviados por el cliente. Egresado solo administra su propio CV; reclutador solo administra las vacantes autorizadas de su empresa; administrador según permisos. No exponer listado indiscriminado de currículums. Manejar errores de validación (422), no encontrado (404), conflictos (409), sin autorización (401/403). No exponer detalles internos de errores al cliente.
- PostgreSQL y MongoDB no comparten transacción: `job_search_index`, `application_timeline` y métricas son proyecciones de semillas, todavía no sincronizadas automáticamente. El CRUD de vacantes usa PostgreSQL como fuente de verdad. CRUD CV en MongoDB. No se deben confundir estas pruebas de repositorios con CRUD web ni con autenticación probada.
- Pendiente: rutas HTTP, permisos, integración frontend, postulaciones, validadores MongoDB y estrategia de sincronización.
