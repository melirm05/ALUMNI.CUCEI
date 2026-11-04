-- Vista 1: Resumen de Egresados y sus Carreras (Útil para la universidad)
CREATE OR REPLACE VIEW vista_egresados_carreras AS
SELECT 
    ap.id_profile,
    ap.first_name,
    ap.last_name,
    d.name AS carrera,
    f.name AS facultad,
    ad.gpa AS promedio
FROM alumni_profiles ap
JOIN alumni_degrees ad ON ap.id_profile = ad.id_profile
JOIN degrees d ON ad.id_degree = d.id_degree
JOIN faculties f ON d.id_faculty = f.id_faculty;

-- Vista 2: Catálogo de Vacantes Publicadas Activas (Útil para los candidatos)
CREATE OR REPLACE VIEW vista_vacantes_activas AS
SELECT 
    jp.id_job,
    jp.title AS vacante,
    c.name AS empresa,
    jc.name AS categoria,
    jp.modality AS modalidad,
    jp.salary_max AS salario_maximo
FROM job_postings jp
JOIN companies c ON jp.id_company = c.id_company
JOIN job_categories jc ON jp.id_category = jc.id_category
WHERE jp.status = 'publicada';

-- Vista 3: Seguimiento de Estados de Postulaciones (Útil para los reclutadores)
CREATE OR REPLACE VIEW vista_estado_postulaciones AS
SELECT 
    a.id_application,
    ap.first_name || ' ' || ap.last_name AS candidato,
    jp.title AS vacante,
    c.name AS empresa,
    ast.name AS estado_actual,
    a.applied_at AS fecha_postulacion
FROM applications a
JOIN alumni_profiles ap ON a.id_profile = ap.id_profile
JOIN job_postings jp ON a.id_job = jp.id_job
JOIN companies c ON jp.id_company = c.id_company
JOIN application_statuses ast ON a.id_status = ast.id_status;
