
-- ALUMNI.CUCEI
-- Vistas integradas de ambas ramas.

BEGIN;

-- Vista 1: Egresados y carreras.
CREATE OR REPLACE VIEW vista_egresados_carreras AS
SELECT
    e.id_egresado,
    e.nombres,
    e.apellidos,
    c.nombre AS carrera,
    f.nombre AS facultad,
    ec.promedio,
    ec.anio_graduacion
FROM egresados AS e
JOIN egresados_carreras AS ec
    ON e.id_egresado = ec.id_egresado
JOIN carreras AS c
    ON ec.id_carrera = c.id_carrera
JOIN facultades AS f
    ON c.id_facultad = f.id_facultad;

-- Vista 2: Vacantes publicadas.
CREATE OR REPLACE VIEW vista_vacantes_activas AS
SELECT
    v.id_vacante,
    v.titulo AS vacante,
    e.nombre AS empresa,
    cv.nombre AS categoria,
    v.modalidad,
    v.sueldo_max AS salario_maximo,
    v.sueldo_min,
    v.sueldo_max,
    s.ciudad
FROM vacantes AS v
JOIN empresas AS e
    ON v.id_empresa = e.id_empresa
JOIN categorias_vacantes AS cv
    ON v.id_categoria = cv.id_categoria
LEFT JOIN sedes_empresa AS s
    ON v.id_sede = s.id_sede
WHERE v.estatus = 'publicada';

-- Vista 3: Seguimiento de postulaciones.
CREATE OR REPLACE VIEW vista_estado_postulaciones AS
SELECT
    p.id_postulacion,
    CONCAT(e.nombres, ' ', e.apellidos) AS candidato,
    v.titulo AS vacante,
    em.nombre AS empresa,
    ep.nombre AS estado_actual,
    p.fecha_postulacion
FROM postulaciones AS p
JOIN egresados AS e
    ON p.id_egresado = e.id_egresado
JOIN vacantes AS v
    ON p.id_vacante = v.id_vacante
JOIN empresas AS em
    ON v.id_empresa = em.id_empresa
JOIN estados_postulacion AS ep
    ON p.id_estado = ep.id_estado;

COMMIT;
