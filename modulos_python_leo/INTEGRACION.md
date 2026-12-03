# Complemento de módulos Python

Añadir estos archivos al paquete existente, no sustituir el paquete ni su entorno virtual. No se requieren dependencias nuevas. Ejecutar desde la raíz:

```powershell
& .\modulos_python_leo\.venv\Scripts\python.exe -m modulos_python_leo.pruebas_postulaciones
& .\modulos_python_leo\.venv\Scripts\python.exe -m modulos_python_leo.validar_mongo
& .\modulos_python_leo\.venv\Scripts\python.exe -m modulos_python_leo.validar_mongo --apply
```

El primer script crea registros temporales en una transacción y hace rollback; las secuencias pueden avanzar. El segundo valida los documentos existentes y prueba rechazo de tipos en una colección temporal. El tercero repite la revisión e instala cinco validadores estrictos en `alumni_db` local. No elimina datos. No sustituye validadores distintos preexistentes. MongoDB no ofrece transacción global para las cinco operaciones collMod: si alguna falla, revisar mensajes antes de repetir. Las reglas documentales son una propuesta básica, no validan referencias cruzadas con PostgreSQL.

## Contrato provisional de FastAPI

Usar prefijo `/api/v1` si coincide con la configuración final. Los servicios existentes reciben conexiones síncronas; cada operación SQL de escritura debe hacer commit en el controlador y rollback si falla. La identidad debe obtenerse de la sesión/JWT verificado y la base, no del body. No se incluyen endpoints abiertos.

| Operación | Ruta propuesta | Método servicio |
|---|---|---|
| Listar vacantes | GET /vacantes | Vacantes.listar |
| Detalle | GET /vacantes/{id} | Vacantes.obtener |
| Catálogos | GET /catalogos/vacantes | Vacantes.catalogos |
| Crear | POST /vacantes | Vacantes.crear |
| Editar | PUT /vacantes/{id} | Vacantes.actualizar |
| Eliminar | DELETE /vacantes/{id} | Vacantes.eliminar |
| Mi CV | GET /curriculums/me | Curriculums.obtener |
| Crear CV | POST /curriculums/me | Curriculums.crear |
| Editar CV | PATCH /curriculums/me | Curriculums.actualizar |
| Eliminar CV | DELETE /curriculums/me | Curriculums.eliminar |
| Mis postulaciones | GET /postulaciones | Postulaciones.listar(id_egresado=...) |
| Crear | POST /postulaciones | Postulaciones.crear(id_egresado,id_usuario,data) |
| Detalle | GET /postulaciones/{id} | Postulaciones.obtener |
| Cambiar estado | PATCH /postulaciones/{id}/estado | Postulaciones.cambiar_estado |
| Retirar | POST /postulaciones/{id}/retirar | Postulaciones.retirar |

Egresado: solo su CV y postulaciones; listar vacantes publicadas vigentes, no borradores. Reclutador: solo vacantes y postulaciones de su empresa; validar sede y reclutador y asignar empresa desde identidad. Admin: según permisos reales. El servicio no define la matriz de transiciones por rol; el controlador debe aplicarla. No permite cambiar estados finales ni retirar postulaciones ajenas. La retirada es un cambio de estado, no DELETE físico, para preservar historial. La base impide postulaciones duplicadas. Traducir 23505/23503 a 409, validación a 422, no encontrado a 404, autorización a 401/403; evitar exponer errores internos. El historial relacional se mantiene en la misma transacción; las proyecciones Mongo de vacantes y postulaciones no se sincronizan automáticamente. No usar proyecciones desactualizadas como fuente de verdad; queda pendiente estrategia de actualización. Rutas, autorización, frontend y pruebas HTTP aún pendientes.
