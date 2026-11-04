-- ============================================
-- 1. ROLES
-- ============================================

INSERT INTO roles (nombre)
VALUES
    ('Administrador'),
    ('Egresado'),
    ('Reclutador')
ON CONFLICT (nombre) DO NOTHING;

-- ============================================
-- 2. ESTADOS DE POSTULACION
-- ============================================

INSERT INTO estados_postulacion
    (id_estado, clave, nombre, es_final, orden)
VALUES
    (1, 'postulada', 'Postulada', false, 1),
    (2, 'en_revision', 'En revision', false, 2),
    (3, 'entrevista', 'Entrevista', false, 3),
    (4, 'oferta', 'Oferta', false, 4),
    (5, 'contratado', 'Contratado', true, 5),
    (6, 'rechazada', 'Rechazada', true, 6),
    (7, 'retirada', 'Retirada', true, 7)
ON CONFLICT (id_estado) DO NOTHING;

-- ============================================
-- 3. HABILIDADES
-- ============================================

INSERT INTO habilidades (nombre, categoria, activa)
VALUES
    ('Programacion en Python', 'tecnica', true),
    ('Programacion en Java', 'tecnica', true),
    ('Desarrollo web', 'tecnica', true),
    ('Bases de datos SQL', 'tecnica', true),
    ('Analisis de datos', 'tecnica', true),
    ('Trabajo en equipo', 'blanda', true),
    ('Comunicacion efectiva', 'blanda', true),
    ('Liderazgo', 'blanda', true),
    ('Resolucion de problemas', 'blanda', true),
    ('Adaptabilidad', 'blanda', true),
    ('Visual Studio Code', 'herramienta', true),
    ('Git', 'herramienta', true),
    ('GitHub', 'herramienta', true),
    ('PostgreSQL', 'herramienta', true),
    ('Microsoft Excel', 'herramienta', true)
ON CONFLICT (nombre) DO NOTHING;
-- ============================================
-- 4. CATEGORIAS DE VACANTES
-- ============================================

INSERT INTO categorias_vacantes (nombre)
VALUES
    ('Tecnologia e informatica'),
    ('Administracion'),
    ('Contabilidad y finanzas'),
    ('Recursos humanos'),
    ('Marketing y publicidad'),
    ('Ventas'),
    ('Ingenieria'),
    ('Educacion'),
    ('Atencion al cliente'),
    ('Logistica')
ON CONFLICT (nombre) DO NOTHING;

-- ============================================
-- 5. PRESTACIONES
-- ============================================

INSERT INTO prestaciones (nombre)
VALUES
    ('Seguro medico'),
    ('Vales de despensa'),
    ('Fondo de ahorro'),
    ('Aguinaldo'),
    ('Vacaciones pagadas'),
    ('Prima vacacional'),
    ('Bono de productividad'),
    ('Capacitacion'),
    ('Trabajo remoto'),
    ('Transporte'),
    ('Comedor'),
    ('Seguro de vida'),
    ('Caja de ahorro'),
    ('Horario flexible')
ON CONFLICT (nombre) DO NOTHING;

-- ============================================
-- 6. DIVISIONES ACADEMICAS DE CUCEI
-- ============================================

INSERT INTO facultades (nombre)
VALUES
    ('Ciencias Básicas'),
    ('Ingenierías'),
    ('Tecnologías para la Integración Ciber-Humana')
ON CONFLICT (nombre) DO NOTHING;    
-- ============================================
-- 7. CARRERAS DE CUCEI
-- ============================================

INSERT INTO carreras (id_facultad, nombre, nivel)
SELECT
    f.id_facultad,
    c.nombre,
    'Licenciatura'
FROM (
    VALUES
        ('Ciencias Básicas', 'Licenciatura en Física'),
        ('Ciencias Básicas', 'Licenciatura en Matemáticas'),
        ('Ciencias Básicas', 'Licenciatura en Química'),
        ('Ciencias Básicas', 'Químico Farmacéutico Biólogo'),
        ('Ciencias Básicas', 'Ingeniería en Ciencia de Materiales'),

        ('Ingenierías', 'Ingeniería Civil'),
        ('Ingenierías', 'Ingeniería en Alimentos y Biotecnología'),
        ('Ingenierías', 'Ingeniería en Topografía Geomática'),
        ('Ingenierías', 'Ingeniería Industrial'),
        ('Ingenierías', 'Ingeniería Mecánica Eléctrica'),
        ('Ingenierías', 'Ingeniería Química'),
        ('Ingenierías', 'Ingeniería en Logística y Transporte'),

        ('Tecnologías para la Integración Ciber-Humana', 'Ingeniería Informática'),
        ('Tecnologías para la Integración Ciber-Humana', 'Ingeniería Biomédica'),
        ('Tecnologías para la Integración Ciber-Humana', 'Ingeniería en Computación'),
        ('Tecnologías para la Integración Ciber-Humana', 'Ingeniería en Electromovilidad y Autotrónica'),
        ('Tecnologías para la Integración Ciber-Humana', 'Ingeniería en Electrónica y Sistemas Inteligentes'),
        ('Tecnologías para la Integración Ciber-Humana', 'Ingeniería Fotónica'),
        ('Tecnologías para la Integración Ciber-Humana', 'Ingeniería en Mecatrónica Inteligente'),
        ('Tecnologías para la Integración Ciber-Humana', 'Ingeniería Robótica'),
        ('Tecnologías para la Integración Ciber-Humana', 'Licenciatura en Desarrollo de Sistemas Web'),
        ('Tecnologías para la Integración Ciber-Humana', 'Licenciatura en Tecnologías e Información')
) AS c(division, nombre)
INNER JOIN facultades f
    ON f.nombre = c.division
ON CONFLICT (id_facultad, nombre) DO NOTHING;

-- ============================================
-- 2. PERMISOS DEL SISTEMA
-- ============================================

INSERT INTO permisos (clave, descripcion)
VALUES
    ('usuarios.consultar', 'Consultar usuarios registrados'),
    ('usuarios.crear', 'Registrar nuevos usuarios'),
    ('usuarios.editar', 'Editar informacion de usuarios'),
    ('usuarios.desactivar', 'Desactivar usuarios'),

    ('roles.gestionar', 'Crear y modificar roles'),
    ('permisos.gestionar', 'Administrar permisos del sistema'),
    ('catalogos.gestionar', 'Administrar los catalogos del sistema'),

    ('perfil.consultar', 'Consultar el perfil profesional propio'),
    ('perfil.editar', 'Editar el perfil profesional propio'),
    ('curriculum.gestionar', 'Administrar habilidades, idiomas, proyectos y certificaciones'),

    ('empresa.gestionar', 'Administrar informacion de la empresa'),

    ('vacantes.consultar', 'Consultar vacantes publicadas'),
    ('vacantes.crear', 'Publicar nuevas vacantes'),
    ('vacantes.editar', 'Editar vacantes propias'),
    ('vacantes.cerrar', 'Cerrar vacantes propias'),

    ('postulaciones.crear', 'Postularse a vacantes'),
    ('postulaciones.consultar_propias', 'Consultar postulaciones propias'),
    ('postulaciones.retirar', 'Retirar postulaciones propias'),
    ('postulaciones.consultar', 'Consultar postulaciones recibidas'),
    ('postulaciones.cambiar_estado', 'Actualizar el estado de postulaciones'),

    ('entrevistas.gestionar', 'Programar y administrar entrevistas'),
    ('retroalimentacion.registrar', 'Registrar retroalimentacion de entrevistas'),

    ('historial_laboral.gestionar', 'Administrar historial laboral propio'),

    ('encuestas.responder', 'Responder encuestas de empleabilidad'),
    ('encuestas.consultar', 'Consultar resultados de encuestas'),

    ('notificaciones.consultar', 'Consultar notificaciones propias'),
    ('notificaciones.marcar_leida', 'Marcar notificaciones como leidas'),

    ('bitacora.consultar', 'Consultar el registro de actividades del sistema')

ON CONFLICT (clave) DO NOTHING;
-- ============================================
-- 3. RELACION ENTRE ROLES Y PERMISOS
-- ============================================

-- ADMINISTRADOR: recibe todos los permisos
INSERT INTO roles_permisos (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso
FROM roles r
CROSS JOIN permisos p
WHERE r.nombre = 'Administrador'
ON CONFLICT (id_rol, id_permiso) DO NOTHING;


-- EGRESADO: permisos para administrar su perfil y buscar empleo
INSERT INTO roles_permisos (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso
FROM roles r
CROSS JOIN permisos p
WHERE r.nombre = 'Egresado'
AND p.clave IN (
    'perfil.consultar',
    'perfil.editar',
    'curriculum.gestionar',
    'vacantes.consultar',
    'postulaciones.crear',
    'postulaciones.consultar_propias',
    'postulaciones.retirar',
    'historial_laboral.gestionar',
    'encuestas.responder',
    'notificaciones.consultar',
    'notificaciones.marcar_leida'
)
ON CONFLICT (id_rol, id_permiso) DO NOTHING;


-- RECLUTADOR: permisos para administrar vacantes y candidatos
INSERT INTO roles_permisos (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso
FROM roles r
CROSS JOIN permisos p
WHERE r.nombre = 'Reclutador'
AND p.clave IN (
    'empresa.gestionar',
    'vacantes.consultar',
    'vacantes.crear',
    'vacantes.editar',
    'vacantes.cerrar',
    'postulaciones.consultar',
    'postulaciones.cambiar_estado',
    'entrevistas.gestionar',
    'retroalimentacion.registrar',
    'notificaciones.consultar',
    'notificaciones.marcar_leida'
)
ON CONFLICT (id_rol, id_permiso) DO NOTHING;