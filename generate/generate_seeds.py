import argparse
import glob
import json
import os
import random
import re
import sys
import unicodedata
from datetime import date, datetime, time, timedelta
from decimal import Decimal

import bcrypt
from faker import Faker

CANTIDADES = {
    "administradores": 2,
    "egresados": 300,
    "empresas": 100,
    "reclutadores": 120,     
    "vacantes": 200,
    "postulaciones": 500,
    "inicios_sesion": 800,    
}

NOW = datetime.now().replace(microsecond=0)
HOY = NOW.date()

# CATALOGOS FIJOS
ROLES = ["administrador", "egresado", "reclutador"]
ROL_ADMIN, ROL_EGRESADO, ROL_RECLUTADOR = 1, 2, 3

PERMISOS = [
    ("vacantes.ver", "Consultar vacantes publicadas"),
    ("vacantes.crear", "Crear vacantes"),
    ("vacantes.editar", "Editar vacantes propias"),
    ("vacantes.cerrar", "Cerrar o pausar vacantes"),
    ("postulaciones.crear", "Postularse a vacantes"),
    ("postulaciones.ver_propias", "Ver las propias postulaciones"),
    ("postulaciones.gestionar", "Gestionar postulaciones recibidas"),
    ("entrevistas.programar", "Programar entrevistas"),
    ("entrevistas.calificar", "Registrar retroalimentacion de entrevistas"),
    ("perfil.editar", "Editar el perfil propio"),
    ("empresas.verificar", "Verificar o suspender empresas"),
    ("usuarios.administrar", "Administrar usuarios y roles"),
    ("reportes.ver", "Ver reportes de empleabilidad"),
    ("bitacora.ver", "Consultar la bitacora del sistema"),
]
PERMISOS += [
    ("vacantes.eliminar", "Eliminar vacantes en borrador"),
    ("egresados.exportar", "Exportar listados de egresados"),
    ("encuestas.responder", "Responder encuestas de empleabilidad"),
    ("notificaciones.gestionar", "Gestionar notificaciones propias"),
]
PERMISOS_ROL = {
    ROL_ADMIN: [c for c, _ in PERMISOS],
    ROL_EGRESADO: ["vacantes.ver", "postulaciones.crear",
                   "postulaciones.ver_propias", "perfil.editar", "encuestas.responder"],
    ROL_RECLUTADOR: ["vacantes.ver", "vacantes.crear", "vacantes.editar",
                     "vacantes.cerrar", "postulaciones.gestionar",
                     "entrevistas.programar", "entrevistas.calificar",
                     "perfil.editar"],
}

FACULTADES = {
    "CUCEI - Division de Electronica y Computacion": {
        "carreras": [("Ingenieria en Computacion", "Licenciatura"),
                     ("Ingenieria Informatica", "Licenciatura"),
                     ("Ingenieria en Comunicaciones y Electronica", "Licenciatura"),
                     ("Ingenieria Biomedica", "Licenciatura"),
                     ("Ingenieria Robotica", "Licenciatura"),
                     ("Maestria en Ciencias en Ingenieria Electrica", "Maestria")],
        "areas": ["Desarrollo de Software", "Datos y Analitica", "Redes e Infraestructura",
                  "Electronica y Automatizacion", "Biomedica y Biotecnologia",
                  "Ciberseguridad", "Gestion de Proyectos TI", "Inteligencia Artificial"],
    },
    "CUCEI - Division de Ingenierias": {
        "carreras": [("Ingenieria Civil", "Licenciatura"),
                     ("Ingenieria Industrial", "Licenciatura"),
                     ("Ingenieria Mecanica Electrica", "Licenciatura"),
                     ("Ingenieria Quimica", "Licenciatura"),
                     ("Ingenieria en Topografia Geomatica", "Licenciatura"),
                     ("Ingenieria Mecatronica", "Licenciatura"),
                     ("Ingenieria en Logistica y Transporte", "Licenciatura"),
                     ("Ingenieria en Alimentos y Biotecnologia", "Licenciatura"),
                     ("Maestria en Ciencias en Ingenieria Quimica", "Maestria")],
        "areas": ["Ingenieria y Manufactura", "Construccion e Infraestructura", "Quimica y Procesos",
                  "Logistica y Cadena de Suministro", "Electronica y Automatizacion",
                  "Energia y Sustentabilidad", "Mecanica y Diseno Mecanico", "Gestion de Proyectos TI"],
    },
    "CUCEI - Division de Ciencias Basicas": {
        "carreras": [("Licenciatura en Matematicas", "Licenciatura"),
                     ("Licenciatura en Fisica", "Licenciatura"),
                     ("Licenciatura en Quimica", "Licenciatura"),
                     ("Quimico Farmaceutico Biologo", "Licenciatura"),
                     ("Maestria en Ciencias en Fisica", "Maestria")],
        "areas": ["Datos y Analitica", "Analisis Cuantitativo e Investigacion",
                  "Quimica y Procesos", "Biomedica y Biotecnologia",
                  "Inteligencia Artificial", "Energia y Sustentabilidad"],
    },
}

# categoria de vacante
CATEGORIAS = {
    "Desarrollo de Software": (
        ["Desarrollador Backend", "Desarrollador Frontend", "Ingeniero de Software", "QA Automation Engineer"],
        [("Python", "tecnica"), ("Java", "tecnica"), ("JavaScript", "tecnica"),
         ("React", "herramienta"), ("Git", "herramienta"), ("Docker", "herramienta"),
         ("APIs REST", "tecnica")]),
    "Datos y Analitica": (
        ["Analista de Datos", "Cientifico de Datos", "Analista de BI", "Ingeniero de Datos"],
        [("SQL", "tecnica"), ("Python", "tecnica"), ("Power BI", "herramienta"),
         ("Estadistica", "tecnica"), ("Machine Learning", "tecnica"), ("Tableau", "herramienta")]),
    "Redes e Infraestructura": (
        ["Administrador de Sistemas", "Ingeniero de Redes", "Ingeniero DevOps", "Soporte Tecnico N2"],
        [("Linux", "tecnica"), ("Redes TCP/IP", "tecnica"), ("AWS", "herramienta"),
         ("Docker", "herramienta"), ("Ciberseguridad", "tecnica"), ("Kubernetes", "herramienta")]),
    "Electronica y Automatizacion": (
        ["Ingeniero de Automatizacion", "Ingeniero de Firmware", "Tecnico en Electronica", "Ingeniero de Robotica"],
        [("PLC", "herramienta"), ("Sistemas embebidos", "tecnica"), ("MATLAB", "herramienta"),
         ("Circuitos digitales", "tecnica"), ("LabVIEW", "herramienta"), ("Robotica", "tecnica")]),
    "Ingenieria y Manufactura": (
        ["Ingeniero de Procesos", "Ingeniero de Calidad", "Supervisor de Produccion", "Ingeniero de Mejora Continua"],
        [("Lean Manufacturing", "tecnica"), ("Six Sigma", "tecnica"), ("AutoCAD", "herramienta"),
         ("Gestion de calidad ISO 9001", "tecnica"), ("Control de calidad", "tecnica")]),
    "Construccion e Infraestructura": (
        ["Residente de Obra", "Ingeniero Civil Proyectista", "Topografo", "Supervisor de Obra"],
        [("AutoCAD", "herramienta"), ("Revit", "herramienta"), ("Topografia", "tecnica"),
         ("Analisis estructural", "tecnica"), ("Presupuestos de obra", "tecnica"), ("Civil 3D", "herramienta")]),
    "Quimica y Procesos": (
        ["Ingeniero de Procesos Quimicos", "Analista de Laboratorio", "QFB de Control de Calidad", "Ingeniero Ambiental"],
        [("Analisis quimico", "tecnica"), ("Control de calidad", "tecnica"),
         ("Buenas practicas de manufactura", "tecnica"), ("Simulacion de procesos", "tecnica"),
         ("Cromatografia", "tecnica")]),
    "Logistica y Cadena de Suministro": (
        ["Analista de Logistica", "Planeador de Demanda", "Coordinador de Cadena de Suministro", "Analista de Compras"],
        [("Logistica", "tecnica"), ("SAP", "herramienta"), ("Excel avanzado", "herramienta"),
         ("Planeacion de la demanda", "tecnica"), ("Power BI", "herramienta")]),
    "Analisis Cuantitativo e Investigacion": (
        ["Analista Cuantitativo", "Investigador Junior", "Analista de Riesgos", "Modelador Matematico"],
        [("Estadistica", "tecnica"), ("Python", "tecnica"), ("MATLAB", "herramienta"),
         ("Modelado matematico", "tecnica"), ("Calculo numerico", "tecnica")]),
    "Biomedica y Biotecnologia": (
        ["Ingeniero Biomedico", "Especialista en Calidad de Alimentos", "Ingeniero de Servicio Biomedico", "Analista Regulatorio"],
        [("Instrumentacion biomedica", "tecnica"), ("Normatividad sanitaria", "tecnica"),
         ("Gestion de calidad ISO 9001", "tecnica"), ("Microbiologia industrial", "tecnica"),
         ("Control de calidad", "tecnica")]),
}
CATEGORIAS.update({
    "Ciberseguridad": (
        ["Analista de Seguridad", "Pentester Junior", "Especialista SOC", "Auditor de TI"],
        [("Ciberseguridad", "tecnica"), ("Hacking etico", "tecnica"), ("SIEM", "herramienta"),
         ("Criptografia", "tecnica"), ("ISO 27001", "tecnica"), ("Wireshark", "herramienta")]),
    "Energia y Sustentabilidad": (
        ["Ingeniero de Energias Renovables", "Auditor Energetico", "Ingeniero Electrico de Potencia", "Especialista en Sustentabilidad"],
        [("Sistemas fotovoltaicos", "tecnica"), ("Eficiencia energetica", "tecnica"),
         ("Sistemas de potencia", "tecnica"), ("ETAP", "herramienta"), ("Gestion ambiental", "tecnica")]),
    "Mecanica y Diseno Mecanico": (
        ["Ingeniero de Diseno Mecanico", "Ingeniero de Mantenimiento", "Ingeniero de Proyectos", "Disenador CAD"],
        [("SolidWorks", "herramienta"), ("Mantenimiento industrial", "tecnica"), ("Manufactura CNC", "tecnica"),
         ("Neumatica e hidraulica", "tecnica"), ("AutoCAD", "herramienta"), ("Analisis por elementos finitos", "tecnica")]),
    "Gestion de Proyectos TI": (
        ["Scrum Master", "Project Manager TI", "Analista de Negocio", "Consultor ERP"],
        [("Scrum", "tecnica"), ("Gestion de proyectos", "tecnica"), ("Jira", "herramienta"),
         ("Analisis de requerimientos", "tecnica"), ("SAP", "herramienta"), ("Excel avanzado", "herramienta")]),
    "Inteligencia Artificial": (
        ["Ingeniero de IA", "Machine Learning Engineer", "Ingeniero de Vision por Computadora", "Ingeniero de NLP"],
        [("Machine Learning", "tecnica"), ("Deep Learning", "tecnica"), ("TensorFlow", "herramienta"),
         ("Vision por computadora", "tecnica"), ("Python", "tecnica")]),
})
BLANDAS = ["Comunicacion efectiva", "Trabajo en equipo", "Liderazgo",
           "Resolucion de problemas", "Pensamiento critico", "Adaptabilidad",
           "Gestion del tiempo", "Negociacion"]

PRESTACIONES = [
    ("Seguro de gastos medicos mayores", "Cobertura para el empleado y dependientes"),
    ("Vales de despensa", "Monto mensual en tarjeta electronica"),
    ("Fondo de ahorro", "Aportacion patronal equivalente al 13%"),
    ("Aguinaldo superior a la ley", "30 dias de aguinaldo"),
    ("Prima vacacional ampliada", "50% de prima vacacional"),
    ("Home office", "Apoyo mensual para internet y electricidad"),
    ("Horario flexible", "Entrada flexible entre 7:00 y 10:00"),
    ("Capacitacion y certificaciones", "Presupuesto anual para cursos"),
    ("Seguro de vida", "Cobertura de 24 meses de sueldo"),
    ("Bono por desempeno", "Bono trimestral por objetivos"),
    ("Descuentos en gimnasio", "Convenio con gimnasios de la ciudad"),
    ("Apoyo para transporte", "Ayuda mensual de transporte"),
]

PRESTACIONES += [
    ("Comedor subsidiado", "Comida en sitio con descuento del 70%"),
    ("Dias de vacaciones adicionales", "3 dias extra por encima de la ley"),
    ("Seguro dental", "Cobertura dental basica"),
    ("Plan de carrera", "Ruta de crecimiento con evaluacion semestral"),
]
INDUSTRIAS = ["Tecnologias de la Informacion", "Manufactura", "Servicios Financieros",
              "Consultoria", "Salud", "Educacion", "Retail", "Logistica y Transporte",
              "Telecomunicaciones", "Energia", "Marketing y Publicidad", "Construccion"]
CIUDADES = [("Guadalajara", "Jalisco"), ("Zapopan", "Jalisco"), ("Monterrey", "Nuevo Leon"),
            ("Ciudad de Mexico", "Ciudad de Mexico"), ("Puebla", "Puebla"),
            ("Queretaro", "Queretaro"), ("Merida", "Yucatan"), ("Tijuana", "Baja California"),
            ("Leon", "Guanajuato"), ("San Luis Potosi", "San Luis Potosi")]
PUESTOS_RECLUTADOR = ["Reclutador IT", "Gerente de Talento", "Especialista en Reclutamiento",
                      "Coordinador de RH", "Generalista de RH", "Talent Acquisition Partner"]
PUESTOS_EXTERNOS = ["Analista", "Asistente administrativo", "Desarrollador Junior",
                    "Ejecutivo de cuenta", "Auxiliar contable", "Coordinador de proyectos",
                    "Soporte tecnico", "Disenador", "Becario", "Supervisor"]
IDIOMAS_EXTRA = ["Frances", "Aleman", "Portugues", "Italiano", "Japones"]
CERTIFICACIONES = [
    ("AWS Certified Cloud Practitioner", "Amazon Web Services"),
    ("Scrum Master Certified", "Scrum.org"),
    ("Project Management Professional (PMP)", "Project Management Institute"),
    ("Google Data Analytics Certificate", "Google"),
    ("Cisco CCNA", "Cisco"),
    ("TOEFL iBT", "ETS"),
    ("Microsoft Azure Fundamentals", "Microsoft"),
    ("Lean Six Sigma Green Belt", "ASQ"),
    ("Certified Information Systems Auditor", "ISACA"),
    ("Diplomado en Finanzas Corporativas", "Universidad"),
]
TEMAS_PROYECTO = ["inventarios", "control escolar", "citas medicas", "ventas en linea",
                  "analisis de ventas", "nomina", "logistica de reparto", "reservaciones",
                  "gestion de proyectos", "monitoreo de redes", "tienda de ropa", "finanzas personales"]
ESTADOS = [  # id, clave, nombre, es_final, orden
    (1, "postulada", "Postulada", False, 1),
    (2, "en_revision", "En revision", False, 2),
    (3, "entrevista", "Entrevista", False, 3),
    (4, "oferta", "Oferta", False, 4),
    (5, "contratado", "Contratado", True, 5),
    (6, "rechazada", "Rechazada", True, 6),
    (7, "retirada", "Retirada", True, 7),
]
CLAVE_ESTADO = {e[0]: e[1] for e in ESTADOS}

TRANSICIONES = {
    1: [(2, 0.85), (None, 0.15)],
    2: [(3, 0.50), (6, 0.20), (7, 0.05), (None, 0.25)],
    3: [(4, 0.45), (6, 0.25), (7, 0.03), (None, 0.27)],
    4: [(5, 0.65), (7, 0.15), (6, 0.05), (None, 0.15)],
}
MOTIVOS = {
    2: ["Perfil en revision por reclutamiento", "CV recibido para analisis"],
    3: ["Perfil seleccionado para entrevista", "Cumple requisitos obligatorios"],
    4: ["Candidato aprobado, se envia oferta", "Resultado favorable en entrevistas"],
    5: ["Oferta aceptada por el candidato"],
    6: ["No cumple con los anos de experiencia requeridos", "Se selecciono a otro candidato",
        "Expectativa salarial fuera de rango", "Perfil no alineado a la vacante"],
    7: ["El candidato desistio del proceso", "Acepto otra oferta", "Rechazo la oferta"],
}


# UTILIDADES
def slug(texto):
    t = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]", "", t.lower())


def rand_dt(a, b):
    if b <= a:
        return a
    return a + timedelta(seconds=random.randint(0, int((b - a).total_seconds())))


def pesos(opciones):
    return random.choices([o[0] for o in opciones], [o[1] for o in opciones])[0]


def lit(v):
    if v is None:
        return "NULL"
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (int, float, Decimal)):
        return str(v)
    if isinstance(v, datetime):
        return "'" + v.strftime("%Y-%m-%d %H:%M:%S") + "'"
    if isinstance(v, date):
        return "'" + v.isoformat() + "'"
    if isinstance(v, (dict, list)):
        return "'" + json.dumps(v, ensure_ascii=False).replace("'", "''") + "'::jsonb"
    return "'" + str(v).replace("'", "''") + "'"


# GENERACION
def construir(fake, cfg, password, rondas):
    T = {}  # tabla -> (columnas, filas)

    # roles / permisos
    T["roles"] = (["id_rol", "nombre"], [(i + 1, n) for i, n in enumerate(ROLES)])
    T["permisos"] = (["id_permiso", "clave", "descripcion"],
                     [(i + 1, c, d) for i, (c, d) in enumerate(PERMISOS)])
    id_permiso = {c: i + 1 for i, (c, _) in enumerate(PERMISOS)}
    T["roles_permisos"] = (["id_rol", "id_permiso"],
                           [(r, id_permiso[c]) for r, cs in PERMISOS_ROL.items() for c in cs])

    # usuarios (con BCrypt)
    usuarios = []
    correos_usados = set()

    def hash_pw():
        return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt(rounds=rondas)).decode("utf-8")

    def correo_unico(nombre, apellido, dominio):
        base = f"{slug(nombre)}.{slug(apellido.split()[0])}"
        correo, n = f"{base}@{dominio}", 1
        while correo in correos_usados:
            n += 1
            correo = f"{base}{n}@{dominio}"
        correos_usados.add(correo)
        return correo

    def nuevo_usuario(id_rol, correo, fecha, activo=True):
        uid = len(usuarios) + 1
        usuarios.append((uid, id_rol, correo, hash_pw(), fecha, activo))
        return uid

    def telefono():
        return fake.numerify("+52 33 ####-####") if random.random() < 0.85 else None

    # administradores
    for i in range(cfg["administradores"]):
        nombre, ape = fake.first_name(), fake.last_name()
        correo = f"admin{i + 1}@bolsa-egresados.edu.mx"
        correos_usados.add(correo)
        nuevo_usuario(ROL_ADMIN, correo, NOW - timedelta(days=1600 + i))

    # facultades y carreras 
    facultades, carreras = [], []
    carr_por_fac = {}
    for fi, (fac, data) in enumerate(FACULTADES.items(), start=1):
        facultades.append((fi, fac))
        carr_por_fac[fac] = []
        for nombre, nivel in data["carreras"]:
            cid = len(carreras) + 1
            carreras.append((cid, fi, nombre, nivel))
            carr_por_fac[fac].append((cid, nivel))
    T["facultades"] = (["id_facultad", "nombre"], facultades)
    T["carreras"] = (["id_carrera", "id_facultad", "nombre", "nivel"], carreras)

    # habilidades
    habs = {}  # nombre -> (id, categoria)
    for _, (_, hs) in CATEGORIAS.items():
        for nombre, cat in hs:
            if nombre not in habs:
                habs[nombre] = (len(habs) + 1, cat)
    for nombre in BLANDAS:
        habs[nombre] = (len(habs) + 1, "blanda")
    T["habilidades"] = (["id_habilidad", "nombre", "categoria", "activa"],
                        [(i, n, c, True) for n, (i, c) in habs.items()])

    def pool_area(areas):
        out = []
        for a in areas:
            out += [n for n, _ in CATEGORIAS[a][1]]
        return list(dict.fromkeys(out))

    # egresados y perfil academico / curriculum 
    egresados, eg_carr, certs, eg_habs, proyectos, idiomas = [], [], [], [], [], []
    info_eg = {}  # id_egresado -> dict
    for i in range(1, cfg["egresados"] + 1):
        nombres = fake.first_name()
        apellidos = f"{fake.last_name()} {fake.last_name()}"
        correo = correo_unico(nombres, apellidos,
                              random.choice(["gmail.com", "outlook.com", "hotmail.com", "yahoo.com.mx"]))
        reg = rand_dt(NOW - timedelta(days=1440), NOW - timedelta(days=540))
        uid = nuevo_usuario(ROL_EGRESADO, correo, reg, activo=random.random() < 0.95)
        slug_li = f"{slug(nombres)}-{slug(apellidos.split()[0])}-{random.randint(100, 999)}"
        egresados.append((
            i, uid, nombres, apellidos, telefono(),
            fake.paragraph(nb_sentences=2) if random.random() < 0.8 else None,
            f"https://www.linkedin.com/in/{slug_li}" if random.random() < 0.7 else None))

        fac = random.choice(list(FACULTADES))
        lics = [c for c in carr_por_fac[fac] if c[1] != "Maestria"]
        maes = [c for c in carr_por_fac[fac] if c[1] == "Maestria"]
        cid, _ = random.choice(lics)
        if random.random() < 0.9:
            grad_year = random.randint(2012, 2025)
            inicio = grad_year - random.randint(4, 5)
        else:
            grad_year, inicio = None, random.randint(2022, 2024)
        eg_carr.append((i, cid, inicio, grad_year, round(random.uniform(70, 98), 2)))
        grad_date = date(grad_year, 6, 15) if grad_year else None
        if grad_year and maes and random.random() < 0.10:
            ini2 = grad_year + random.randint(0, 1)
            grad2 = ini2 + 2 if ini2 + 2 <= 2025 else None
            eg_carr.append((i, maes[0][0], ini2, grad2, round(random.uniform(80, 99), 2)))
        info_eg[i] = {"uid": uid, "grad_date": grad_date, "inicio": inicio, "fac": fac,
                      "nombre": f"{nombres} {apellidos}"}

        # certificaciones
        for nombre_c, emisor in random.sample(CERTIFICACIONES, random.choice([0, 0, 1, 1, 2])):
            f_em = rand_dt(datetime(inicio + 1, 1, 1), NOW).date()
            certs.append((len(certs) + 1, i, nombre_c, emisor, f_em,
                          f"https://credenciales.example.com/{fake.uuid4()}"))

        # habilidades
        pool = pool_area(FACULTADES[fac]["areas"])
        elegidas = random.sample(pool, min(len(pool), random.randint(2, 5)))
        elegidas += random.sample(BLANDAS, random.randint(1, 3))
        yrs = max(0.5, min(HOY.year - inicio, 10))
        for nombre_h in dict.fromkeys(elegidas):
            exp = round(random.uniform(0.2, yrs), 1)
            nivel = "basico" if exp < 1 else ("intermedio" if exp < 3 else "avanzado")
            eg_habs.append((i, habs[nombre_h][0], exp, nivel))

        # proyectos de portafolio
        for _ in range(random.choice([0, 1, 1, 2, 3])):
            tema = random.choice(TEMAS_PROYECTO)
            titulo = f"{random.choice(['Sistema de', 'Plataforma de', 'App de', 'Analisis de'])} {tema}"
            f_ini = rand_dt(datetime(inicio + 1, 1, 1), NOW - timedelta(days=60)).date()
            f_fin = f_ini + timedelta(days=random.randint(30, 240))
            f_fin = min(f_fin, HOY)
            proyectos.append((len(proyectos) + 1, i, titulo, fake.paragraph(nb_sentences=3),
                              f"https://github.com/{slug(nombres)}{i}/{slug(titulo)}",
                              f_ini, f_fin))

        # idiomas
        idiomas.append((i, "Espanol", "nativo"))
        idiomas.append((i, "Ingles", pesos([("basico", 1), ("intermedio", 4), ("avanzado", 3)])))
        if random.random() < 0.15:
            idiomas.append((i, random.choice(IDIOMAS_EXTRA), random.choice(["basico", "intermedio"])))

    T["usuarios_pendiente"] = None  # se completa al final (los reclutadores tambien crean usuarios)
    T["egresados"] = (["id_egresado", "id_usuario", "nombres", "apellidos", "telefono",
                       "biografia", "enlace_linkedin"], egresados)
    T["egresados_carreras"] = (["id_egresado", "id_carrera", "anio_inicio", "anio_graduacion",
                                "promedio"], eg_carr)
    T["certificaciones"] = (["id_certificacion", "id_egresado", "nombre", "institucion_emisora",
                             "fecha_emision", "enlace_credencial"], certs)
    T["egresados_habilidades"] = (["id_egresado", "id_habilidad", "anios_experiencia", "nivel"], eg_habs)
    T["proyectos_portafolio"] = (["id_proyecto", "id_egresado", "titulo", "descripcion",
                                  "enlace_proyecto", "fecha_inicio", "fecha_fin"], proyectos)
    T["egresados_idiomas"] = (["id_egresado", "idioma", "nivel"], idiomas)

    # empresas, sedes, reclutadores 
    empresas, sedes, reclutadores = [], [], []
    emp_info = {}   # id_empresa -> dict
    rfcs, nombres_emp = set(), set()
    n_emp = cfg["empresas"]
    for i in range(1, n_emp + 1):
        nombre = fake.company()[:120]
        while nombre in nombres_emp:
            nombre = f"{fake.company()[:100]} {random.randint(2, 99)}"
        nombres_emp.add(nombre)
        while True:
            rfc = (fake.lexify("???", letters="ABCDEFGHIJKLMNOPQRSTUVWXYZ")
                   + fake.numerify("######") + fake.lexify("???", letters="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"))
            if rfc not in rfcs:
                rfcs.add(rfc)
                break
        estatus = "verificada" if i <= max(3, int(n_emp * 0.7)) else pesos(
            [("verificada", 4), ("pendiente", 3), ("suspendida", 1)])
        reg = rand_dt(NOW - timedelta(days=900), NOW - timedelta(days=450))
        dominio = slug(nombre)[:20] + ".com.mx"
        empresas.append((i, nombre, rfc, random.choice(INDUSTRIAS), fake.paragraph(nb_sentences=3),
                         f"https://cdn.example.com/logos/{slug(nombre)[:20]}.png",
                         f"https://www.{dominio}", estatus, reg))
        emp_info[i] = {"nombre": nombre, "estatus": estatus, "reg": reg, "dominio": dominio,
                       "sedes": [], "reclutadores": []}
        for s in range(random.randint(1, 3)):
            ciudad, estado = random.choice(CIUDADES) if s else random.choice(CIUDADES[:4])
            sid = len(sedes) + 1
            sedes.append((sid, i, "Matriz" if s == 0 else f"Sucursal {ciudad}", fake.street_address()[:255],
                          ciudad, estado, "Mexico", s == 0))
            emp_info[i]["sedes"].append(sid)

    T["empresas"] = (["id_empresa", "nombre", "rfc", "industria", "descripcion", "enlace_logo",
                      "sitio_web", "estatus", "fecha_registro"], empresas)
    T["sedes_empresa"] = (["id_sede", "id_empresa", "nombre", "direccion", "ciudad", "estado",
                           "pais", "es_matriz"], sedes)
    sede_dir = {s[0]: f"{s[3]}, {s[4]}, {s[5]}" for s in sedes}

    asignacion = list(range(1, n_emp + 1))
    asignacion += [random.randint(1, n_emp) for _ in range(max(0, cfg["reclutadores"] - n_emp))]
    rec_usuario = {}
    for rid, eid in enumerate(asignacion, start=1):
        nombres = fake.first_name()
        apellidos = f"{fake.last_name()} {fake.last_name()}"
        correo = correo_unico(nombres, apellidos, emp_info[eid]["dominio"])
        reg = emp_info[eid]["reg"] + timedelta(days=random.randint(0, 30), hours=random.randint(0, 20))
        uid = nuevo_usuario(ROL_RECLUTADOR, correo, reg)
        reclutadores.append((rid, uid, eid, nombres, apellidos,
                             random.choice(PUESTOS_RECLUTADOR), telefono()))
        emp_info[eid]["reclutadores"].append(rid)
        rec_usuario[rid] = uid
    T["reclutadores"] = (["id_reclutador", "id_usuario", "id_empresa", "nombres", "apellidos",
                          "puesto", "telefono"], reclutadores)

    # tabla usuarios completa (orden por id)
    del T["usuarios_pendiente"]
    T["usuarios"] = (["id_usuario", "id_rol", "correo", "contrasena_cifrada", "fecha_registro", "activo"],
                     usuarios)

    # catalogos de vacantes
    cat_id = {n: i + 1 for i, n in enumerate(CATEGORIAS)}
    T["categorias_vacantes"] = (["id_categoria", "nombre"], [(i, n) for n, i in cat_id.items()])
    T["prestaciones"] = (["id_prestacion", "nombre"], [(i + 1, n) for i, (n, _) in enumerate(PRESTACIONES)])

    #vacantes
    vacantes, vac_hab, vac_pres = [], [], []
    vinfo = {}
    verificadas = [e for e, d in emp_info.items() if d["estatus"] == "verificada"]
    for vid in range(1, cfg["vacantes"] + 1):
        eid = random.choice(verificadas)
        ed = emp_info[eid]
        cat = random.choice(list(CATEGORIAS))
        titulos, hs = CATEGORIAS[cat]
        titulo = random.choice(titulos)
        estatus = pesos([("publicada", 50), ("cerrada", 25), ("pausada", 10), ("borrador", 15)])
        tipo = pesos([("tiempo_completo", 65), ("medio_tiempo", 8), ("practicas", 20), ("por_proyecto", 7)])
        reg = rand_dt(NOW - timedelta(days=365), NOW - timedelta(days=10))
        pub = None if estatus == "borrador" else reg + timedelta(days=random.randint(0, 3), hours=random.randint(0, 8))
        if estatus == "cerrada":
            cierre = min(pub.date() + timedelta(days=random.randint(20, 90)), HOY)
        elif estatus == "publicada" and random.random() < 0.6:
            cierre = HOY + timedelta(days=random.randint(10, 60))
        else:
            cierre = None
        if random.random() < 0.10:
            smin = smax = None
        else:
            smin = Decimal(random.randrange(6000, 12000, 500)) if tipo == "practicas" \
                else Decimal(random.randrange(12000, 60000, 500))
            smax = smin + Decimal(random.randrange(2000, 20000, 500))
        sede = random.choice(ed["sedes"])
        rec = random.choice(ed["reclutadores"])
        desc = (f"{ed['nombre']} busca {titulo} para integrarse a su equipo. "
                f"{fake.paragraph(nb_sentences=4)} Responsabilidades: {fake.sentence(nb_words=12)}")
        vacantes.append((vid, eid, sede, rec, cat_id[cat], titulo, desc, smin, smax, "MXN",
                         pesos([("presencial", 40), ("hibrido", 40), ("remoto", 20)]),
                         tipo, estatus, pub, cierre, reg))
        vinfo[vid] = {"eid": eid, "sede": sede, "rec": rec, "estatus": estatus, "pub": pub,
                      "cierre": cierre, "titulo": titulo, "reg": reg}

        n_tec = min(len(hs), random.randint(3, 5))
        tecnicas = random.sample([n for n, _ in hs], n_tec)
        n_obl = max(2, n_tec - 2)
        for k, nombre_h in enumerate(tecnicas):
            if k < n_obl:
                vac_hab.append((vid, habs[nombre_h][0], "obligatoria", random.choice([0, 1, 1, 2, 3])))
            else:
                vac_hab.append((vid, habs[nombre_h][0], "deseable", None))
        vac_hab.append((vid, habs[random.choice(BLANDAS)][0], "deseable", None))
        for pid in random.sample(range(1, len(PRESTACIONES) + 1), random.randint(2, 5)):
            vac_pres.append((vid, pid, PRESTACIONES[pid - 1][1]))

    T["vacantes"] = (["id_vacante", "id_empresa", "id_sede", "id_reclutador", "id_categoria", "titulo",
                      "descripcion", "sueldo_min", "sueldo_max", "moneda", "modalidad", "tipo_contrato",
                      "estatus", "fecha_publicacion", "fecha_cierre", "fecha_registro"], vacantes)
    T["vacantes_habilidades"] = (["id_vacante", "id_habilidad", "tipo_requisito", "anios_minimos"], vac_hab)
    T["vacantes_prestaciones"] = (["id_vacante", "id_prestacion", "detalle"], vac_pres)

    # postulaciones, historial, entrevistas, retroalimentacion
    T["estados_postulacion"] = (["id_estado", "clave", "nombre", "es_final", "orden"], ESTADOS)
    elegibles = [v for v, d in vinfo.items() if d["estatus"] != "borrador"]
    postulaciones, historial, entrevistas, retro = [], [], [], []
    contratados = {}   # id_egresado -> (id_postulacion, id_empresa, titulo, fecha_contratacion)
    pares = set()
    intentos = 0
    notif_eventos = []   # (fecha, id_usuario, tipo, titulo, mensaje)
    bit_eventos = []     # (fecha, id_usuario, accion, entidad, id_entidad, detalles)

    def generar_camino(t0, puede_contratarse):
        camino, actual, t = [(1, t0)], 1, t0
        while actual in TRANSICIONES:
            sig = pesos(TRANSICIONES[actual])
            if sig is None:
                break
            if sig == 5 and not puede_contratarse:
                sig = 7
            t = t + timedelta(days=random.randint(1, 8), hours=random.randint(0, 8))
            if t > NOW - timedelta(hours=1):
                break
            camino.append((sig, t))
            actual = sig
            if sig in (5, 6, 7):
                break
        return camino

    while len(postulaciones) < cfg["postulaciones"] and intentos < cfg["postulaciones"] * 30:
        intentos += 1
        vid = random.choice(elegibles)
        eid_g = random.randint(1, cfg["egresados"])
        if (vid, eid_g) in pares:
            continue
        vd = vinfo[vid]
        inicio = vd["pub"] + timedelta(hours=1)
        fin = NOW - timedelta(days=1)
        if vd["estatus"] == "cerrada":
            fin = min(fin, datetime.combine(vd["cierre"], time(23, 59)))
        if fin <= inicio:
            continue
        pares.add((vid, eid_g))
        t0 = rand_dt(inicio, fin).replace(microsecond=0)
        camino = generar_camino(t0, eid_g not in contratados)
        pid = len(postulaciones) + 1
        postulaciones.append((pid, vid, eid_g, camino[-1][0],
                              fake.paragraph(nb_sentences=3) if random.random() < 0.7 else None,
                              t0, camino[-1][1]))
        uid_eg = info_eg[eid_g]["uid"]
        uid_rec = rec_usuario[vd["rec"]]
        nombre_eg = info_eg[eid_g]["nombre"]

        # historial + notificaciones + bitacora
        for k, (est, t) in enumerate(camino):
            if k == 0:
                historial.append((len(historial) + 1, pid, None, 1, uid_eg, "Postulacion registrada", t))
                notif_eventos.append((t, uid_rec, "nueva_postulacion", "Nueva postulacion recibida",
                                      f"{nombre_eg} se postulo a la vacante {vd['titulo']}."))
                bit_eventos.append((t, uid_eg, "crear", "postulacion", pid, {"id_vacante": vid}))
                continue
            anterior = camino[k - 1][0]
            autor = uid_eg if est == 7 else uid_rec
            motivo = random.choice(MOTIVOS[est])
            historial.append((len(historial) + 1, pid, anterior, est, autor, motivo, t))
            notif_eventos.append((t, uid_eg, "cambio_estado", "Actualizacion de tu postulacion",
                                  f"Tu postulacion a {vd['titulo']} cambio a: {ESTADOS[est - 1][2]}."))
            bit_eventos.append((t, autor, "cambiar_estado", "postulacion", pid,
                                {"de": CLAVE_ESTADO[anterior], "a": CLAVE_ESTADO[est]}))
        if camino[-1][0] == 5:
            contratados[eid_g] = (pid, vd["eid"], vd["titulo"], camino[-1][1])

        # entrevistas
        idx3 = next((k for k, (e, _) in enumerate(camino) if e == 3), None)
        if idx3 is not None:
            entrada = camino[idx3][1]
            sig = camino[idx3 + 1] if idx3 + 1 < len(camino) else None
            n_ent = 2 if (sig and sig[0] in (4, 5) and random.random() < 0.3) else 1
            for n in range(n_ent):
                if sig:
                    dt = entrada + (sig[1] - entrada) * random.uniform(0.2, 0.7)
                else:
                    dt = entrada + timedelta(days=random.randint(2, 8))
                dt = dt.replace(minute=0, second=0, microsecond=0)
                if dt <= entrada:
                    dt += timedelta(hours=1)
                if sig:
                    estatus_e = "realizada"
                elif dt > NOW:
                    estatus_e = "cancelada" if random.random() < 0.05 else "programada"
                else:
                    estatus_e = "cancelada" if random.random() < 0.10 else "realizada"
                tipo_e = pesos([("telefonica", 20), ("video", 50), ("presencial", 30)])
                lugar = {"telefonica": fake.numerify("+52 33 ####-####"),
                         "video": f"https://meet.example.com/{fake.lexify('???-????-???', letters='abcdefghijklmnopqrstuvwxyz')}",
                         "presencial": sede_dir[vd["sede"]][:255]}[tipo_e]
                enid = len(entrevistas) + 1
                entrevistas.append((enid, pid, vd["rec"], dt, tipo_e, lugar, estatus_e))
                bit_eventos.append((entrada, uid_rec, "programar", "entrevista", enid, {"id_postulacion": pid}))
                notif_eventos.append((entrada, uid_eg, "entrevista_programada", "Entrevista programada",
                                      f"Tienes una entrevista {tipo_e} para {vd['titulo']} el {dt:%d/%m/%Y %H:%M}."))
                if estatus_e == "realizada":
                    final = camino[-1][0]
                    if final in (4, 5) or (sig and sig[0] in (4, 5)):
                        cal, rec_ = random.randint(4, 5), "avanzar"
                    elif final in (6, 7):
                        cal = random.randint(1, 3)
                        rec_ = "descartar" if cal <= 2 else "en_espera"
                    else:
                        cal = random.randint(3, 5)
                        rec_ = "en_espera" if cal == 3 else "avanzar"
                    retro.append((len(retro) + 1, enid, cal, rec_, fake.sentence(nb_words=14),
                                  min(dt + timedelta(hours=random.randint(1, 20)), NOW)))
                if n_ent == 2:
                    entrada = dt

    T["postulaciones"] = (["id_postulacion", "id_vacante", "id_egresado", "id_estado", "carta_presentacion",
                           "fecha_postulacion", "fecha_actualizacion"], postulaciones)
    T["historial_estados_postulacion"] = (["id_historial", "id_postulacion", "id_estado_anterior",
                                           "id_estado_nuevo", "id_usuario", "motivo", "fecha_cambio"], historial)
    T["entrevistas"] = (["id_entrevista", "id_postulacion", "id_reclutador", "fecha_programada", "tipo",
                         "lugar_o_enlace", "estatus"], entrevistas)
    T["retroalimentacion_entrevista"] = (["id_retroalimentacion", "id_entrevista", "calificacion",
                                          "recomendacion", "comentarios", "fecha_registro"], retro)

    # historial laboral
    empleos = []
    jobs_por_eg = {}

    def add_empleo(eg, id_emp, nombre_ext, id_post, puesto, f_ini, f_fin, actual, origen):
        eid_ = len(empleos) + 1
        empleos.append((eid_, eg, id_emp, nombre_ext, id_post, puesto, f_ini, f_fin, actual, origen))
        jobs_por_eg.setdefault(eg, []).append((eid_, f_ini, f_fin))

    for eg, (pid, id_emp, titulo, t_contrato) in contratados.items():
        f_ini = min((t_contrato + timedelta(days=14)).date(), HOY)
        add_empleo(eg, id_emp, None, pid, titulo, f_ini, None, True, "bolsa")

    for eg, d in info_eg.items():
        if not d["grad_date"] or random.random() > 0.85:
            continue
        bolsa_ini = next((j[1] for j in jobs_por_eg.get(eg, [])), None)
        limite = (bolsa_ini - timedelta(days=1)) if bolsa_ini else HOY
        if (limite - d["grad_date"]).days < 250:
            continue
        # primer empleo poco despues de graduarse
        f_ini = d["grad_date"] + timedelta(days=random.randint(30, 400))
        if (limite - f_ini).days < 150:
            continue
        dur_max = (limite - f_ini).days
        if bolsa_ini is None and random.random() < 0.65:
            f_fin, actual = None, True
        else:
            f_fin, actual = f_ini + timedelta(days=random.randint(120, max(121, dur_max))), False
            f_fin = min(f_fin, limite)
        add_empleo(eg, None, fake.company()[:120], None, random.choice(PUESTOS_EXTERNOS),
                   f_ini, f_fin, actual, "externo")
    T["historial_laboral"] = (["id_empleo", "id_egresado", "id_empresa", "nombre_empresa_externa",
                               "id_postulacion", "puesto", "fecha_inicio", "fecha_fin", "es_actual",
                               "origen"], empleos)

    # encuestas de empleabilidad
    encuestas = []
    for eg, d in info_eg.items():
        if not d["grad_date"]:
            continue
        inicios_trabajo = [j[1] for j in jobs_por_eg.get(eg, [])]
        for anio in (2023, 2024, 2025):
            if anio < d["grad_date"].year or random.random() > 0.6:
                continue
            corte = date(anio, 12, 31)
            job = next((j for j in jobs_por_eg.get(eg, [])
                        if j[1] <= corte and (j[2] is None or j[2] >= corte)), None)
            if job:
                meses = max(0, (min(inicios_trabajo).year - d["grad_date"].year) * 12
                            + min(inicios_trabajo).month - d["grad_date"].month)
                sueldo, id_emp_, tiene, meses_v = Decimal(random.randrange(8000, 60000, 500)), job[0], True, meses
            else:
                sueldo, id_emp_, tiene, meses_v = None, None, False, None
            f_resp = rand_dt(datetime(anio + 1, 1, 5), datetime(anio + 1, 3, 31, 23))
            if f_resp > NOW:
                f_resp = NOW
            encuestas.append((len(encuestas) + 1, eg, id_emp_, anio, tiene, sueldo, "MXN", meses_v, f_resp))
    T["encuestas_empleabilidad"] = (["id_encuesta", "id_egresado", "id_empleo", "anio", "tiene_empleo",
                                     "sueldo_mensual", "moneda", "meses_primer_empleo", "fecha_respuesta"],
                                    encuestas)

    # notificaciones 
    notifs = []
    for k, (f, uid, tipo, titulo, msg) in enumerate(notif_eventos, start=1):
        leida = random.random() < (0.9 if (NOW - f).days > 14 else 0.4)
        notifs.append((k, uid, tipo, titulo[:100], msg[:300], leida, f))
    T["notificaciones"] = (["id_notificacion", "id_usuario", "tipo", "titulo", "mensaje", "leida",
                            "fecha_registro"], notifs)

    # bitacora
    for vid, vd in vinfo.items():
        bit_eventos.append((vd["reg"], rec_usuario[vd["rec"]], "crear", "vacante", vid,
                            {"titulo": vd["titulo"], "estatus": vd["estatus"]}))
    for (uid, rol, correo, _, reg, _) in usuarios:
        bit_eventos.append((reg, uid, "registrar", "usuario", uid, {"rol": ROLES[rol - 1]}))
    for _ in range(cfg["inicios_sesion"]):
        u = random.choice(usuarios)
        bit_eventos.append((rand_dt(u[4] + timedelta(minutes=5), NOW), u[0], "login", "usuario", u[0],
                            {"exito": True}))
    bit_eventos.sort(key=lambda x: x[0])
    bitacora = [(k, uid, accion, ent, ident, det, fake.ipv4(), f)
                for k, (f, uid, accion, ent, ident, det) in enumerate(bit_eventos, start=1)]
    T["bitacora"] = (["id_bitacora", "id_usuario", "accion", "entidad", "id_entidad", "detalles",
                      "direccion_ip", "fecha_registro"], bitacora)
    return T

# Orden de insercion respetando llaves foraneas
ORDEN = [
    "roles", "permisos", "roles_permisos", "usuarios", "facultades", "carreras", "egresados",
    "egresados_carreras", "certificaciones", "habilidades", "egresados_habilidades",
    "proyectos_portafolio", "egresados_idiomas", "empresas", "sedes_empresa", "reclutadores",
    "categorias_vacantes", "prestaciones", "vacantes", "vacantes_habilidades",
    "vacantes_prestaciones", "estados_postulacion", "postulaciones",
    "historial_estados_postulacion", "entrevistas", "retroalimentacion_entrevista",
    "historial_laboral", "encuestas_empleabilidad", "notificaciones", "bitacora",
]
PK_SERIAL = { 
    "roles": "id_rol", "permisos": "id_permiso", "usuarios": "id_usuario", "facultades": "id_facultad",
    "carreras": "id_carrera", "egresados": "id_egresado", "certificaciones": "id_certificacion",
    "habilidades": "id_habilidad", "proyectos_portafolio": "id_proyecto", "empresas": "id_empresa",
    "sedes_empresa": "id_sede", "reclutadores": "id_reclutador", "categorias_vacantes": "id_categoria",
    "prestaciones": "id_prestacion", "vacantes": "id_vacante", "postulaciones": "id_postulacion",
    "historial_estados_postulacion": "id_historial", "entrevistas": "id_entrevista",
    "retroalimentacion_entrevista": "id_retroalimentacion", "historial_laboral": "id_empleo",
    "encuestas_empleabilidad": "id_encuesta", "notificaciones": "id_notificacion",
    "bitacora": "id_bitacora",
}

def a_sql(T):
    out = ["-- Generado por generate_seeds.py", "begin;",
           "truncate table " + ", ".join(ORDEN) + " restart identity cascade;", ""]
    for tabla in ORDEN:
        cols, filas = T[tabla]
        if not filas:
            continue
        out.append(f"-- {tabla}: {len(filas)} filas")
        for i in range(0, len(filas), 500):
            lote = filas[i:i + 500]
            valores = ",\n".join("  (" + ", ".join(lit(v) for v in f) + ")" for f in lote)
            out.append(f"insert into {tabla} ({', '.join(cols)}) values\n{valores};")
        out.append("")
    out.append("-- Sincroniza las secuencias serial")
    for tabla, col in PK_SERIAL.items():
        out.append(f"select setval(pg_get_serial_sequence('{tabla}', '{col}'), "
                   f"coalesce((select max({col}) from {tabla}), 1));")
    out += ["", "commit;", ""]
    return "\n".join(out)

CATALOGOS_MIN_15 = ["permisos", "carreras", "habilidades", "categorias_vacantes", "prestaciones"]
TRANSACCIONALES_MIN_100 = [
    "usuarios", "egresados", "certificaciones", "egresados_habilidades", "proyectos_portafolio",
    "egresados_idiomas", "empresas", "sedes_empresa", "reclutadores", "vacantes",
    "vacantes_habilidades", "vacantes_prestaciones", "postulaciones", "historial_estados_postulacion",
    "entrevistas", "retroalimentacion_entrevista", "historial_laboral", "encuestas_empleabilidad",
    "notificaciones", "bitacora",
]

def verificar_cantidades(T):
    """Avisa si algun catalogo tiene <15 filas o alguna tabla transaccional <100."""
    mal = [(t, len(T[t][1])) for t in CATALOGOS_MIN_15 if len(T[t][1]) < 15]
    mal += [(t, len(T[t][1])) for t in TRANSACCIONALES_MIN_100 if len(T[t][1]) < 100]
    if mal:
        print("\nAVISO: tablas por debajo del minimo (catalogos 15+, transaccionales 100+):")
        for t, n in mal:
            print(f"  {t}: {n}")
    else:
        print("\nCantidades OK: catalogos principales >= 15 y tablas transaccionales >= 100.")

def main():
    ap = argparse.ArgumentParser(description="Genera datos semilla para la bolsa de trabajo de egresados")
    ap.add_argument("--salida", default="seeds.sql", help="archivo SQL de salida")
    ap.add_argument("--semilla", type=int, default=42, help="semilla aleatoria (reproducible)")
    ap.add_argument("--password", default="Seed#2026", help="contrasena en claro de los usuarios de prueba")
    ap.add_argument("--rondas", type=int, default=10, help="costo de BCrypt (4-14)")
    for k, v in CANTIDADES.items():
        ap.add_argument(f"--{k.replace('_', '-')}", type=int, default=v)
    ap.add_argument("--ejecutar", action="store_true", help="ejecuta el SQL en PostgreSQL")
    ap.add_argument("--crear-esquema", action="store_true", help="ejecuta antes los scripts de --tablas")
    ap.add_argument("--tablas", default="Tablas", help="carpeta con los scripts 01..07")
    ap.add_argument("--vistas", default="views.sql", help="script de vistas que se ejecuta tras los datos (con --ejecutar)")
    ap.add_argument("--db", default=os.getenv("DATABASE_URL"), help="URL de conexion PostgreSQL")
    args = ap.parse_args()

    cfg = {k: getattr(args, k) for k in CANTIDADES}
    cfg["reclutadores"] = max(cfg["reclutadores"], cfg["empresas"])

    random.seed(args.semilla)
    Faker.seed(args.semilla)
    fake = Faker("es_MX")

    print("Generando datos (el hash BCrypt puede tardar unos segundos)...")
    T = construir(fake, cfg, args.password, args.rondas)
    sql = a_sql(T)
    with open(args.salida, "w", encoding="utf-8") as f:
        f.write(sql)

    print(f"\nArchivo generado: {args.salida}")
    for t in ORDEN:
        print(f"  {t:<32}{len(T[t][1]):>6}")
    verificar_cantidades(T)
    print(f"\nContrasena en claro de todos los usuarios de prueba: {args.password}")
    print("Admin de ejemplo: admin1@bolsa-egresados.edu.mx")

    if args.ejecutar:
        if not args.db:
            sys.exit("Falta --db o la variable de entorno DATABASE_URL")
        import psycopg2
        conn = psycopg2.connect(args.db)
        try:
            with conn.cursor() as cur:
                if args.crear_esquema:
                    for ruta in sorted(glob.glob(os.path.join(args.tablas, "*.sql"))):
                        print(f"Ejecutando {ruta}")
                        with open(ruta, encoding="utf-8") as fh:
                            cur.execute(fh.read())
                cur.execute(sql)
                if args.vistas and os.path.exists(args.vistas):
                    print(f"Creando vistas desde {args.vistas}")
                    with open(args.vistas, encoding="utf-8") as fh:
                        cur.execute(fh.read())
            conn.commit()
            print("Datos insertados correctamente.")
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

if __name__ == "__main__":
    main()