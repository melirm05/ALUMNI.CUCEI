// Seleccionar la base de datos
db = db.getSiblingDB('alumni_db');

// 1. Colección del CV completo del egresado
db.createCollection("alumni_cv");
db.alumni_cv.createIndex({ "id_profile": 1 }, { unique: true });
db.alumni_cv.createIndex({ "skills.name": 1 });

// 2. Colección de Búsqueda rápida de Vacantes
db.createCollection("job_search_index");
db.job_search_index.createIndex({ "id_job": 1 }, { unique: true });
db.job_search_index.createIndex({ "status": 1, "published_at": -1 });

// 3. Colección de Auditoría y Línea de Tiempo de Postulaciones
db.createCollection("application_timeline");
db.application_timeline.createIndex({ "id_application": 1 }, { unique: true });

// 4. Colección de Encuestas Salariales anuales
db.createCollection("survey_responses");
db.survey_responses.createIndex({ "id_survey": 1 }, { unique: true });

// 5. Colección de Métricas de Empleabilidad calculadas
db.createCollection("employability_metrics");
db.employability_metrics.createIndex({ "year": 1, "faculty": 1, "degree": 1 }, { unique: true });

print("Base de datos MongoDB de ALUMNI inicializada correctamente.");
