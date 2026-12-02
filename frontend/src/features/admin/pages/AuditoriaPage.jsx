
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

const actividadesIniciales = [
  {
    id: 1,
    usuario: 'Administrador ALUMNI',
    accion: 'Registro',
    modulo: 'Egresados',
    descripcion: 'Se registró un nuevo egresado.',
    fecha: '2026-12-01T10:30:00',
  },
  {
    id: 2,
    usuario: 'Administrador ALUMNI',
    accion: 'Actualización',
    modulo: 'Empresas',
    descripcion: 'Se actualizaron los datos de una empresa.',
    fecha: '2026-12-01T11:15:00',
  },
  {
    id: 3,
    usuario: 'Reclutador',
    accion: 'Registro',
    modulo: 'Vacantes',
    descripcion: 'Se publicó una nueva vacante.',
    fecha: '2026-12-01T12:00:00',
  },
  {
    id: 4,
    usuario: 'Administrador ALUMNI',
    accion: 'Cambio de estado',
    modulo: 'Postulaciones',
    descripcion: 'Se modificó el estado de una postulación.',
    fecha: '2026-12-01T13:20:00',
  },
]

function AuditoriaPage() {
  const [actividades, setActividades] = useState(() => {
    try {
      const guardadas = localStorage.getItem('alumni_auditoria')
      return guardadas ? JSON.parse(guardadas) : actividadesIniciales
    } catch {
      return actividadesIniciales
    }
  })

  const [busqueda, setBusqueda] = useState('')
  const [filtroModulo, setFiltroModulo] = useState('Todos')
  const [filtroAccion, setFiltroAccion] = useState('Todos')

  useEffect(() => {
    localStorage.setItem('alumni_auditoria', JSON.stringify(actividades))
  }, [actividades])

  const actividadesFiltradas = useMemo(() => {
    return actividades.filter((actividad) => {
      const texto = busqueda.toLowerCase()

      const coincideBusqueda =
        actividad.usuario.toLowerCase().includes(texto) ||
        actividad.descripcion.toLowerCase().includes(texto)

      const coincideModulo =
        filtroModulo === 'Todos' || actividad.modulo === filtroModulo

      const coincideAccion =
        filtroAccion === 'Todos' || actividad.accion === filtroAccion

      return coincideBusqueda && coincideModulo && coincideAccion
    })
  }, [actividades, busqueda, filtroModulo, filtroAccion])

  const registrarActividad = () => {
    const nuevaActividad = {
      id: Date.now(),
      usuario: 'Administrador ALUMNI',
      accion: 'Consulta',
      modulo: 'Auditoría',
      descripcion: 'Se consultó el historial de actividades.',
      fecha: new Date().toISOString(),
    }

    setActividades((actuales) => [nuevaActividad, ...actuales])
  }

  const limpiarHistorial = () => {
    if (
      window.confirm(
        '¿Deseas eliminar los registros de auditoría guardados? Esta acción no se puede deshacer.'
      )
    ) {
      setActividades([])
    }
  }

  const colorAccion = (accion) => {
    switch (accion) {
      case 'Registro':
        return 'success'
      case 'Actualización':
        return 'primary'
      case 'Eliminación':
        return 'danger'
      case 'Cambio de estado':
        return 'warning'
      default:
        return 'secondary'
    }
  }

  const formatoFecha = (fecha) => {
    return new Date(fecha).toLocaleString('es-MX', {
      dateStyle: 'short',
      timeStyle: 'short',
    })
  }

  const exportarCSV = () => {
    const filas = [
      ['Usuario', 'Acción', 'Módulo', 'Descripción', 'Fecha'],
      ...actividadesFiltradas.map((actividad) => [
        actividad.usuario,
        actividad.accion,
        actividad.modulo,
        actividad.descripcion,
        formatoFecha(actividad.fecha),
      ]),
    ]

    const contenido = filas
      .map((fila) =>
        fila
          .map((valor) => `"${String(valor).replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n')

    const archivo = new Blob(['\uFEFF' + contenido], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(archivo)
    const enlace = document.createElement('a')
    enlace.href = url
    enlace.download = 'auditoria_alumni.csv'
    enlace.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="container-fluid py-4 px-3 px-md-4">
      <Link to="/admin/dashboard" className="btn btn-outline-secondary btn-sm mb-3">
        <i className="bi bi-arrow-left me-1"></i>
        Volver al panel
      </Link>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Auditoría del sistema</h2>
          <p className="text-muted mb-0">
            Consulta el historial de actividades realizadas en ALUMNI.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <button className="btn btn-outline-primary" onClick={exportarCSV}>
            <i className="bi bi-download me-2"></i>
            Exportar CSV
          </button>

          <button className="btn btn-primary" onClick={registrarActividad}>
            <i className="bi bi-arrow-clockwise me-2"></i>
            Registrar consulta
          </button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="text-muted small mb-1">Total de actividades</p>
              <h3 className="fw-bold mb-0">{actividades.length}</h3>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="text-muted small mb-1">Registros realizados</p>
              <h3 className="fw-bold text-success mb-0">
                {actividades.filter((a) => a.accion === 'Registro').length}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="text-muted small mb-1">Modificaciones</p>
              <h3 className="fw-bold text-primary mb-0">
                {actividades.filter((a) => a.accion === 'Actualización').length}
              </h3>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body p-3 p-md-4">
          <div className="row g-3 mb-4">
            <div className="col-12 col-md-5">
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Buscar usuario o descripción..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>
            </div>

            <div className="col-6 col-md-3">
              <select
                className="form-select"
                value={filtroModulo}
                onChange={(e) => setFiltroModulo(e.target.value)}
              >
                <option value="Todos">Todos los módulos</option>
                <option value="Egresados">Egresados</option>
                <option value="Empresas">Empresas</option>
                <option value="Vacantes">Vacantes</option>
                <option value="Postulaciones">Postulaciones</option>
                <option value="Auditoría">Auditoría</option>
              </select>
            </div>

            <div className="col-6 col-md-4">
              <select
                className="form-select"
                value={filtroAccion}
                onChange={(e) => setFiltroAccion(e.target.value)}
              >
                <option value="Todos">Todas las acciones</option>
                <option value="Registro">Registro</option>
                <option value="Actualización">Actualización</option>
                <option value="Eliminación">Eliminación</option>
                <option value="Cambio de estado">Cambio de estado</option>
                <option value="Consulta">Consulta</option>
              </select>
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">Historial de actividades</h5>
            <span className="text-muted small">
              {actividadesFiltradas.length} resultados
            </span>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>Usuario</th>
                  <th>Acción</th>
                  <th>Módulo</th>
                  <th>Descripción</th>
                  <th>Fecha y hora</th>
                </tr>
              </thead>

              <tbody>
                {actividadesFiltradas.map((actividad) => (
                  <tr key={actividad.id}>
                    <td className="fw-semibold">{actividad.usuario}</td>
                    <td>
                      <span className={`badge text-bg-${colorAccion(actividad.accion)}`}>
                        {actividad.accion}
                      </span>
                    </td>
                    <td>{actividad.modulo}</td>
                    <td>{actividad.descripcion}</td>
                    <td className="text-muted small">
                      {formatoFecha(actividad.fecha)}
                    </td>
                  </tr>
                ))}

                {actividadesFiltradas.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center text-muted py-4">
                      No hay actividades para mostrar.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
            <small className="text-muted">
              Los registros de demostración no representan actividad real.
            </small>

            <button
              className="btn btn-sm btn-outline-danger"
              onClick={limpiarHistorial}
            >
              <i className="bi bi-trash me-2"></i>
              Limpiar historial
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AuditoriaPage
