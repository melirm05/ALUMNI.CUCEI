
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

const leerDatos = (clave, respaldo = []) => {
  try {
    const datos = localStorage.getItem(clave)
    return datos ? JSON.parse(datos) : respaldo
  } catch {
    return respaldo
  }
}

function ReportesPage() {
  const [egresados, setEgresados] = useState([])
  const [empresas, setEmpresas] = useState([])
  const [vacantes, setVacantes] = useState([])
  const [postulaciones, setPostulaciones] = useState([])
  const [seguimiento, setSeguimiento] = useState([])

  useEffect(() => {
    const cargarDatos = () => {
      setEgresados(leerDatos('alumni_egresados'))
      setEmpresas(leerDatos('alumni_empresas'))
      setVacantes(leerDatos('alumni_vacantes'))
      setPostulaciones(leerDatos('alumni_postulaciones'))
      setSeguimiento(leerDatos('alumni_seguimiento'))
    }

    cargarDatos()
    window.addEventListener('focus', cargarDatos)

    return () => window.removeEventListener('focus', cargarDatos)
  }, [])

  const datosGenerales = [
    {
      titulo: 'Egresados registrados',
      total: egresados.length,
      icono: 'bi-mortarboard',
      color: 'primary',
    },
    {
      titulo: 'Empresas registradas',
      total: empresas.length,
      icono: 'bi-building',
      color: 'success',
    },
    {
      titulo: 'Vacantes registradas',
      total: vacantes.length,
      icono: 'bi-briefcase',
      color: 'warning',
    },
    {
      titulo: 'Postulaciones',
      total: postulaciones.length,
      icono: 'bi-file-earmark-text',
      color: 'info',
    },
  ]

  const postulacionesPorEstado = useMemo(() => {
    const estados = ['Pendiente', 'En revisión', 'Aceptada', 'Rechazada']

    return estados.map((estado) => ({
      nombre: estado,
      total: postulaciones.filter((p) => p.estado === estado).length,
    }))
  }, [postulaciones])

  const egresadosPorEstado = useMemo(() => {
    const estados = [...new Set(egresados.map((e) => e.estado).filter(Boolean))]

    return estados.map((estado) => ({
      nombre: estado,
      total: egresados.filter((e) => e.estado === estado).length,
    }))
  }, [egresados])

  const vacantesPorEstado = useMemo(() => {
    const estados = ['Activa', 'Inactiva', 'Cerrada']

    return estados.map((estado) => ({
      nombre: estado,
      total: vacantes.filter(
        (v) => (v.estado || '').toLowerCase() === estado.toLowerCase()
      ).length,
    }))
  }, [vacantes])

  const totalColocaciones = seguimiento.filter(
    (registro) => registro.estado === 'Empleado'
  ).length

  const totalEnBusqueda = seguimiento.filter(
    (registro) => registro.estado === 'En búsqueda'
  ).length

  const porcentajeAceptadas =
    postulaciones.length > 0
      ? Math.round(
          (postulaciones.filter((p) => p.estado === 'Aceptada').length /
            postulaciones.length) *
            100
        )
      : 0

  const descargarCSV = () => {
    const filas = [
      ['REPORTE GENERAL ALUMNI'],
      ['Fecha de generación', new Date().toLocaleDateString('es-MX')],
      [],
      ['Indicador', 'Cantidad'],
      ['Egresados registrados', egresados.length],
      ['Empresas registradas', empresas.length],
      ['Vacantes registradas', vacantes.length],
      ['Postulaciones', postulaciones.length],
      ['Egresados empleados', totalColocaciones],
      ['Egresados en búsqueda', totalEnBusqueda],
      [],
      ['Postulaciones por estado', 'Cantidad'],
      ...postulacionesPorEstado.map((item) => [item.nombre, item.total]),
    ]

    const contenido = filas
      .map((fila) =>
        fila
          .map((valor) => `"${String(valor ?? '').replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n')

    const archivo = new Blob(['\uFEFF' + contenido], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(archivo)
    const enlace = document.createElement('a')
    enlace.href = url
    enlace.download = 'reporte_alumni.csv'
    enlace.click()
    URL.revokeObjectURL(url)
  }

  const GraficaBarras = ({ datos, color = '#526A7E' }) => {
    const maximo = Math.max(...datos.map((item) => item.total), 1)

    return (
      <div className="d-flex flex-column gap-3">
        {datos.map((item) => (
          <div key={item.nombre}>
            <div className="d-flex justify-content-between mb-1">
              <span className="small fw-semibold">{item.nombre}</span>
              <span className="small text-muted">{item.total}</span>
            </div>

            <div
              className="progress"
              style={{ height: '12px', backgroundColor: '#edf0f2' }}
            >
              <div
                className="progress-bar"
                role="progressbar"
                style={{
                  width: `${(item.total / maximo) * 100}%`,
                  backgroundColor: color,
                }}
                aria-valuenow={item.total}
                aria-valuemin="0"
                aria-valuemax={maximo}
              ></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="container-fluid py-4 px-3 px-md-4">
      <Link to="/admin/dashboard" className="btn btn-outline-secondary btn-sm mb-3">
        <i className="bi bi-arrow-left me-1"></i>
        Volver al panel
      </Link>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Reportes y estadísticas</h2>
          <p className="text-muted mb-0">
            Consulta los indicadores generales de la plataforma ALUMNI.
          </p>
        </div>

        <button className="btn btn-primary" onClick={descargarCSV}>
          <i className="bi bi-download me-2"></i>
          Exportar reporte CSV
        </button>
      </div>

      <div className="row g-3 mb-4">
        {datosGenerales.map((dato) => (
          <div className="col-12 col-sm-6 col-xl-3" key={dato.titulo}>
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body d-flex justify-content-between align-items-center">
                <div>
                  <p className="text-muted small mb-1">{dato.titulo}</p>
                  <h3 className="fw-bold mb-0">{dato.total}</h3>
                </div>

                <div
                  className={`bg-${dato.color}-subtle text-${dato.color} rounded-3 p-3`}
                >
                  <i className={`bi ${dato.icono} fs-3`}></i>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-muted small mb-1">Egresados empleados</p>
              <h3 className="fw-bold text-success">{totalColocaciones}</h3>
              <small className="text-muted">
                Registros con estado Empleado en seguimiento
              </small>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-muted small mb-1">En búsqueda de empleo</p>
              <h3 className="fw-bold text-warning">{totalEnBusqueda}</h3>
              <small className="text-muted">
                Registros con estado En búsqueda
              </small>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-muted small mb-1">Postulaciones aceptadas</p>
              <h3 className="fw-bold text-primary">{porcentajeAceptadas}%</h3>
              <small className="text-muted">
                Porcentaje respecto al total de postulaciones
              </small>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-12 col-lg-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-4">Postulaciones por estado</h5>

              {postulaciones.length > 0 ? (
                <GraficaBarras datos={postulacionesPorEstado} color="#526A7E" />
              ) : (
                <p className="text-muted mb-0">
                  Aún no hay postulaciones registradas.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-4">Egresados por estado</h5>

              {egresados.length > 0 && egresadosPorEstado.length > 0 ? (
                <GraficaBarras datos={egresadosPorEstado} color="#198754" />
              ) : (
                <p className="text-muted mb-0">
                  Aún no hay egresados registrados.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-4">Vacantes por estado</h5>

              {vacantes.length > 0 ? (
                <GraficaBarras datos={vacantesPorEstado} color="#d39b36" />
              ) : (
                <p className="text-muted mb-0">
                  Aún no hay vacantes registradas.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-4">Resumen de colocación</h5>

              <GraficaBarras
                datos={[
                  { nombre: 'Empleados', total: totalColocaciones },
                  { nombre: 'En búsqueda', total: totalEnBusqueda },
                ]}
                color="#526A7E"
              />

              <p className="text-muted small mt-3 mb-0">
                Información basada en los registros del módulo de seguimiento.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <h5 className="fw-bold mb-2">Información del reporte</h5>
          <p className="text-muted mb-0">
            Los indicadores se calculan a partir de los registros almacenados
            en el navegador. Para obtener estadísticas institucionales reales,
            será necesario conectar estos módulos con el backend y la base de
            datos del proyecto.
          </p>
        </div>
      </div>
    </div>
  )
}

export default ReportesPage
