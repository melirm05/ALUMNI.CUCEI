-- Vista 1: Resumen de Egresados y sus Carreras
CREATE OR REPLACE VIEW vista_egresados_carreras AS
SELECT 
    eg.id_egresado,
    eg.nombres,
    eg.apellidos,
    c.nombre AS carrera,
    f.nombre AS facultad,
    ec.anio_graduacion,
    ec.promedio
FROM egresados eg
JOIN egresados_carreras ec ON eg.id_egresado = ec.id_egresado
JOIN carreras c ON ec.id_carrera = c.id_carrera
JOIN facultades f ON c.id_facultad = f.id_facultad;

-- Vista 2: Catálogo de Vacantes Publicadas Activas
CREATE OR REPLACE VIEW vista_vacantes_activas AS
SELECT 
    v.id_vacante,
    v.titulo AS vacante,
    e.nombre AS empresa,
    cv.nombre AS categoria,
    v.modalidad,
    v.sueldo_min,
    v.sueldo_max,
    s.ciudad
FROM vacantes v
JOIN empresas e ON v.id_empresa = e.id_empresa
JOIN categorias_vacantes cv ON v.id_categoria = cv.id_categoria
JOIN sedes_empresa s ON v.id_sede = s.id_sede
WHERE v.estatus = 'publicada';

-- Vista 3: Seguimiento de Estados de Postulaciones
CREATE OR REPLACE VIEW vista_estado_postulaciones AS
SELECT 
    p.id_postulacion,
    eg.nombres || ' ' || eg.apellidos AS candidato,
    v.titulo AS vacante,
    e.nombre AS empresa,
    ep.nombre AS estado_actual,
    p.fecha_postulacion
FROM postulaciones p
JOIN egresados eg ON p.id_egresado = eg.id_egresado
JOIN vacantes v ON p.id_vacante = v.id_vacante
JOIN empresas e ON v.id_empresa = e.id_empresa
JOIN estados_postulacion ep ON p.id_estado = ep.id_estado;