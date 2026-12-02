
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

const vacantesIniciales = [
  { id: 1, puesto: 'Desarrollador Frontend', empresa: 'Tech Solutions', modalidad: 'Híbrido', fecha: '01/12/2026', estado: 'Activa' },
  { id: 2, puesto: 'Analista de datos', empresa: 'Data México', modalidad: 'Remoto', fecha: '28/11/2026', estado: 'Activa' },
  { id: 3, puesto: 'Ingeniero de software', empresa: 'Innovatech', modalidad: 'Presencial', fecha: '25/11/2026', estado: 'Pendiente' },
  { id: 4, puesto: 'Diseñador UX/UI', empresa: 'Creativa Digital', modalidad: 'Híbrido', fecha: '20/11/2026', estado: 'Cerrada' },
]

function VacantesPage() {
  const [vacantes, setVacantes] = useState(() => {
    const guardadas = JSON.parse(
      localStorage.getItem('alumni_vacantes') || '[]'
    )
    return [...vacantesIniciales, ...guardadas]
  })

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('Todas')

  const vacantesFiltradas = useMemo(() => {
    return vacantes.filter((vacante) => {
      const coincideBusqueda =
        vacante.puesto.toLowerCase().includes(busqueda.toLowerCase()) ||
        vacante.empresa.toLowerCase().includes(busqueda.toLowerCase())

      const coincideEstado =
        filtroEstado === 'Todas' || vacante.estado === filtroEstado

      return coincideBusqueda && coincideEstado
    })
  }, [vacantes, busqueda, filtroEstado])

  const eliminarVacante = (id) => {
    if (!window.confirm('¿Deseas eliminar esta vacante?')) return

    setVacantes((actuales) => {
      const actualizadas = actuales.filter((v) => v.id !== id)

      localStorage.setItem(
        'alumni_vacantes',
        JSON.stringify(actualizadas.filter((v) => v.id > 1000000000000))
      )

      return actualizadas
    })
  }

  const cambiarEstado = (id) => {
    setVacantes((actuales) => {
      const actualizadas = actuales.map((v) =>
        v.id === id
          ? {
              ...v,
              estado: v.estado === 'Activa' ? 'Cerrada' : 'Activa',
            }
          : v
      )

      localStorage.setItem(
        'alumni_vacantes',
        JSON.stringify(actualizadas.filter((v) => v.id > 1000000000000))
      )

      return actualizadas
    })
  }

  const colorEstado = (estado) => {
    if (estado === 'Activa') return 'success'
    if (estado === 'Pendiente') return 'warning'
    return 'secondary'
  }

  return (
    <div className="min-vh-100" style={{ background: '#F7F3EB' }}>
      <nav className="navbar px-4 py-3" style={{ background: '#20364F' }}>
        <div className="container-fluid">
          <Link
            to="/admin/dashboard"
            className="navbar-brand text-white fw-semibold"
          >
            <i className="bi bi-arrow-left me-2"></i>
            ALUMNI
          </Link>

          <span className="text-white">Gestión de vacantes</span>
        </div>
      </nav>

      <main className="container-fluid p-4 p-lg-5">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <h3 className="mb-1">Vacantes laborales</h3>
            <p className="text-secondary mb-0">
              Consulta y administra las oportunidades laborales.
            </p>
          </div>

          <Link to="/admin/vacantes/nueva" className="btn btn-primary">
            <i className="bi bi-plus-lg me-2"></i>
            Nueva vacante
          </Link>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-12 col-md-6">
            <div className="card shadow-sm">
              <div className="card-body">
                <small className="text-secondary">
                  Vacantes registradas
                </small>
                <h3 className="mb-0">{vacantes.length}</h3>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-6">
            <div className="card shadow-sm">
              <div className="card-body">
                <small className="text-secondary">
                  Vacantes activas
                </small>
                <h3 className="mb-0">
                  {vacantes.filter((v) => v.estado === 'Activa').length}
                </h3>
              </div>
            </div>
          </div>
        </div>

        <div className="card shadow-sm">
          <div className="card-body p-4">
            <div className="row g-3 mb-4">
              <div className="col-12 col-md-8">
                <label className="form-label">Buscar vacante</label>
                <input
                  className="form-control"
                  placeholder="Buscar por puesto o empresa..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>

              <div className="col-12 col-md-4">
                <label className="form-label">Filtrar por estado</label>
                <select
                  className="form-select"
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value)}
                >
                  <option value="Todas">Todos los estados</option>
                  <option value="Activa">Activas</option>
                  <option value="Pendiente">Pendientes</option>
                  <option value="Cerrada">Cerradas</option>
                </select>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Puesto</th>
                    <th>Empresa</th>
                    <th>Modalidad</th>
                    <th>Fecha</th>
                    <th>Estado</th>
                    <th className="text-center">Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {vacantesFiltradas.map((vacante) => (
                    <tr key={vacante.id}>
                      <td className="fw-semibold">{vacante.puesto}</td>
                      <td>{vacante.empresa}</td>
                      <td>{vacante.modalidad}</td>
                      <td>{vacante.fecha}</td>

                      <td>
                        <span
                          className={`badge text-bg-${colorEstado(vacante.estado)}`}
                        >
                          {vacante.estado}
                        </span>
                      </td>

                      <td className="text-center">
                        <Link
                          to={`/admin/vacantes/editar/${vacante.id}`}
                          className="btn btn-sm btn-outline-primary me-2"
                          title="Editar"
                        >
                          <i className="bi bi-pencil"></i>
                        </Link>

                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          title="Cambiar estado"
                          onClick={() => cambiarEstado(vacante.id)}
                        >
                          <i className="bi bi-arrow-repeat"></i>
                        </button>

                        <button
                          className="btn btn-sm btn-outline-danger"
                          title="Eliminar"
                          onClick={() => eliminarVacante(vacante.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}

                  {vacantesFiltradas.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        className="text-center text-secondary py-4"
                      >
                        No se encontraron vacantes.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <small className="text-secondary">
              Los registros nuevos se guardan localmente en este navegador
              como datos de prueba.
            </small>
          </div>
        </div>
      </main>
    </div>
  )
}

export default VacantesPage

