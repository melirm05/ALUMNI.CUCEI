# ALUMNI 

- Sistema de bolsa de trabajo y seguimiento de egresados con PostgreSQL.

- ALUMNI.CUCEI/

├── BaseDatos/

├── frontend/

└── backend/

├── app/

│ ├── \_\_init\_\_.py

│ ├── database.py # Conexión a PostgreSQL

│ └── routers/

│ ├── \_\_init\_\_.py

│ ├── auth.py # Login y Registro (Egresado / Empresa)

│ ├── catalogos.py # Facultades, carreras, habilidades, prestaciones

│ ├── egresados.py # Perfil, CV, encuestas, historial laboral

│ ├── vacantes.py # CRUD de vacantes y habilidades requeridas

│ ├── postulaciones.py # Flujo, cambios de estado y entrevistas

│ └── admin.py # Reportes, estadísticas y bitácora

├── .env

├── main.py # Punto de entrada FastAPI + CORS + /api/v1

└── requirements.txt
