-- ALUMNI.CUCEI: exportación reproducible de los datos sintéticos PostgreSQL.
-- Ejecutar con psql -X -q -A -t -v ON_ERROR_STOP=1 -o generate/seeds.json.
-- Consulta de solo lectura; no exporta correos, contraseñas ni teléfonos.
WITH cv AS (
    SELECT e.id_egresado AS id_profile, e.nombres AS first_name,
           e.apellidos AS last_name, e.biografia AS summary,
           e.enlace_linkedin AS linkedin,
           COALESCE((SELECT jsonb_agg(jsonb_build_object(
               'name', h.nombre, 'category', h.categoria, 'level', eh.nivel,
               'years_experience', eh.anios_experiencia) ORDER BY h.id_habilidad)
               FROM public.egresados_habilidades eh
               JOIN public.habilidades h USING (id_habilidad)
               WHERE eh.id_egresado = e.id_egresado), '[]'::jsonb) AS skills,
           COALESCE((SELECT jsonb_agg(jsonb_build_object(
               'degree', c.nombre, 'faculty', f.nombre,
               'start_year', ec.anio_inicio, 'graduation_year', ec.anio_graduacion,
               'gpa', ec.promedio) ORDER BY c.id_carrera)
               FROM public.egresados_carreras ec
               JOIN public.carreras c USING (id_carrera)
               JOIN public.facultades f USING (id_facultad)
               WHERE ec.id_egresado = e.id_egresado), '[]'::jsonb) AS education,
           COALESCE((SELECT jsonb_agg(jsonb_build_object(
               'language', l.idioma, 'level', l.nivel) ORDER BY l.idioma)
               FROM public.egresados_idiomas l WHERE l.id_egresado = e.id_egresado), '[]'::jsonb) AS languages,
           COALESCE((SELECT jsonb_agg(jsonb_build_object(
               'name', c.nombre, 'issuer', c.institucion_emisora, 'issued_at', c.fecha_emision,
               'url', c.enlace_credencial) ORDER BY c.id_certificacion)
               FROM public.certificaciones c WHERE c.id_egresado = e.id_egresado), '[]'::jsonb) AS certifications,
           COALESCE((SELECT jsonb_agg(jsonb_build_object(
               'title', p.titulo, 'description', p.descripcion, 'url', p.enlace_proyecto,
               'start_date', p.fecha_inicio, 'end_date', p.fecha_fin) ORDER BY p.id_proyecto)
               FROM public.proyectos_portafolio p WHERE p.id_egresado = e.id_egresado), '[]'::jsonb) AS projects,
           COALESCE((SELECT jsonb_agg(jsonb_build_object(
               'company', COALESCE(em.nombre, hl.nombre_empresa_externa), 'title', hl.puesto,
               'start_date', hl.fecha_inicio, 'end_date', hl.fecha_fin, 'current', hl.es_actual)
               ORDER BY hl.id_empleo) FROM public.historial_laboral hl
               LEFT JOIN public.empresas em USING (id_empresa)
               WHERE hl.id_egresado = e.id_egresado), '[]'::jsonb) AS experience
    FROM public.egresados e
), jobs AS (
    SELECT v.id_vacante AS id_job, v.id_empresa AS id_company,
           v.titulo AS title, v.descripcion AS description, e.nombre AS company,
           c.nombre AS category, s.ciudad AS city, s.estado AS region,
           v.modalidad AS modality, v.tipo_contrato AS contract_type,
           v.estatus AS status, v.fecha_publicacion AS published_at,
           v.fecha_cierre AS closing_date, v.sueldo_min AS salary_min,
           v.sueldo_max AS salary_max, v.moneda AS currency,
           COALESCE((SELECT jsonb_agg(jsonb_build_object(
               'name', h.nombre, 'requirement', vh.tipo_requisito,
               'minimum_years', vh.anios_minimos) ORDER BY h.id_habilidad)
               FROM public.vacantes_habilidades vh JOIN public.habilidades h USING (id_habilidad)
               WHERE vh.id_vacante = v.id_vacante), '[]'::jsonb) AS skills
    FROM public.vacantes v JOIN public.empresas e USING (id_empresa)
    JOIN public.sedes_empresa s ON s.id_sede = v.id_sede
    JOIN public.categorias_vacantes c USING (id_categoria)
), timelines AS (
    SELECT p.id_postulacion AS id_application, p.id_egresado AS id_profile,
           p.id_vacante AS id_job, ep.clave AS status, p.fecha_postulacion AS applied_at,
           p.fecha_actualizacion AS updated_at,
           COALESCE((SELECT jsonb_agg(jsonb_build_object(
               'previous_status', a.clave, 'new_status', n.clave,
               'reason', h.motivo, 'changed_at', h.fecha_cambio)
               ORDER BY h.fecha_cambio, h.id_historial)
               FROM public.historial_estados_postulacion h
               LEFT JOIN public.estados_postulacion a ON a.id_estado = h.id_estado_anterior
               JOIN public.estados_postulacion n ON n.id_estado = h.id_estado_nuevo
               WHERE h.id_postulacion = p.id_postulacion), '[]'::jsonb) AS events
    FROM public.postulaciones p JOIN public.estados_postulacion ep USING (id_estado)
), surveys AS (
    SELECT id_encuesta AS id_survey, id_egresado AS id_profile, id_empleo AS id_employment,
           anio AS year, tiene_empleo AS employed, sueldo_mensual AS monthly_salary,
           moneda AS currency, meses_primer_empleo AS months_to_first_job,
           fecha_respuesta AS answered_at
    FROM public.encuestas_empleabilidad
), metrics AS (
    SELECT s.anio AS year, f.nombre AS faculty, c.nombre AS degree,
           count(*) AS responses, count(*) FILTER (WHERE s.tiene_empleo) AS employed,
           round(100.0 * count(*) FILTER (WHERE s.tiene_empleo) / count(*), 2) AS employment_rate_pct,
           round(avg(s.sueldo_mensual) FILTER (WHERE s.tiene_empleo AND s.moneda = 'MXN'), 2) AS avg_salary_mxn
    FROM public.encuestas_empleabilidad s
    JOIN public.egresados_carreras ec ON ec.id_egresado = s.id_egresado
    JOIN public.carreras c USING (id_carrera) JOIN public.facultades f USING (id_facultad)
    GROUP BY s.anio, f.nombre, c.nombre
)
SELECT jsonb_build_object(
    'alumni_cv', COALESCE((SELECT jsonb_agg(to_jsonb(cv) ORDER BY id_profile) FROM cv), '[]'::jsonb),
    'job_search_index', COALESCE((SELECT jsonb_agg(to_jsonb(jobs) ORDER BY id_job) FROM jobs), '[]'::jsonb),
    'application_timeline', COALESCE((SELECT jsonb_agg(to_jsonb(timelines) ORDER BY id_application) FROM timelines), '[]'::jsonb),
    'survey_responses', COALESCE((SELECT jsonb_agg(to_jsonb(surveys) ORDER BY id_survey) FROM surveys), '[]'::jsonb),
    'employability_metrics', COALESCE((SELECT jsonb_agg(to_jsonb(metrics) ORDER BY year, faculty, degree) FROM metrics), '[]'::jsonb)
);
