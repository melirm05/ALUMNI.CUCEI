
import { useState } from 'react'
import { Link } from 'react-router-dom'

const ejemplos = [
  {
    id: 1,
    egresado: 'María Fernanda López',
    vacante: 'Desarrollador Frontend',
    empresa: 'Tech Solutions',
    fecha: '2026-11-20',
    estado: 'En revisión',
  },
  {
    id: 2,
    egresado: 'Carlos Ramírez Torres',
    vacante: 'Analista de datos',
    empresa: 'Data México',
    fecha: '2026-11-22',
    estado: 'Aceptada',
  },
  {
    id: 3,
    egresado: 'Andrea Sánchez Ruiz',
    vacante: 'Diseñador UX/UI',
    empresa: 'Creativa Digital',
    fecha: '2026-11-25',
    estado: 'Pendiente',
  },
  {
    id: 4,
    egresado: 'Luis Hernández',
    vacante: 'Ingeniero de software',
    empresa: 'Innovatech',
    fecha: '2026-11-27',
    estado: 'Rechazada',
  },
]

const formularioInicial = {
  egresado: '',
  vacante: '',
  empresa: '',
  fecha: new Date().toISOString().slice(0, 10),
  estado: 'Pendiente',
}

function PostulacionesPage() {
  const [postulaciones, setPostulaciones] = useState(() => {
    const guardadas = JSON.parse(
      localStorage.getItem('alumni_postulaciones') || '[]'
    )
    return [...ejemplos, ...guardadas]
  })

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('Todas')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [formulario, setFormulario] = useState(formularioInicial)

  const guardarLocalmente = (lista) => {
    localStorage.setItem(
      'alumni_postulaciones',
      JSON.stringify(lista.filter((p) => p.id > 1000000000000))
    )
  }

  const filtradas = postulaciones.filter((p) => {
    const texto = busqueda.toLowerCase()

    const coincideTexto =
      p.egresado.toLowerCase().includes(texto) ||
      p.vacante.toLowerCase().includes(texto) ||
      p.empresa.toLowerCase().includes(texto)

    const coincideEstado =
      filtroEstado === 'Todas' || p.estado === filtroEstado

    return coincideTexto && coincideEstado
  })

  const actualizarCampo = (e) => {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value,
    })
  }

  const guardarPostulacion = (e) => {
    e.preventDefault()

    const nueva = {
      id: Date.now(),
      ...formulario,
    }

    const actualizadas = [...postulaciones, nueva]

    setPostulaciones(actualizadas)
    guardarLocalmente(actualizadas)
    setFormulario(formularioInicial)
    setMostrarFormulario(false)
  }

  const cambiarEstado = (id, estado) => {
    if (id <= 1000000000000) {
      alert('Este registro es de ejemplo. Puedes cambiar el estado de uno nuevo.')
      return
    }

    const actualizadas = postulaciones.map((p) =>
      p.id === id ? { ...p, estado } : p
    )

    setPostulaciones(actualizadas)
    guardarLocalmente(actualizadas)
  }

  const eliminarPostulacion = (id) => {
    if (id <= 1000000000000) {
      alert('Este registro es de ejemplo y no se puede eliminar.')
      return
    }

    if (!window.confirm('¿Deseas eliminar esta postulación?')) return

    const actualizadas = postulaciones.filter((p) => p.id !== id)

    setPostulaciones(actualizadas)
    guardarLocalmente(actualizadas)
  }

  const colorEstado = (estado) => {
    if (estado === 'Aceptada') return 'success'
    if (estado === 'Rechazada') return 'danger'
    if (estado === 'En revisión') return 'info'
    return 'warning'
  }

  return (
    <div className="min-vh-100" style={{ background: '#F7F3EB' }}>
      <nav className="navbar px-4 py-3" style={{ background: '#20364F' }}>
        <div className="container-fluid">
          <Link to="/admin/dashboard" className="navbar-brand text-white fw-semibold">
            <i className="bi bi-arrow-left me-2"></i>
            ALUMNI
          </Link>
          <span className="text-white">Gestión de postulaciones</span>
        </div>
      </nav>

      <main className="container-fluid p-4 p-lg-5">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <h3 className="mb-1">Postulaciones</h3>
            <p className="text-secondary mb-0">
              Consulta y administra las solicitudes a vacantes laborales.
            </p>
          </div>

          <button
            className="btn btn-primary"
            onClick={() => setMostrarFormulario(!mostrarFormulario)}
          >
            <i className="bi bi-plus-lg me-2"></i>
            Nueva postulación
          </button>
        </div>

        <div className="row g-3 mb-4">
          {[
            { titulo: 'Total', valor: postulaciones.length, icono: 'bi-file-earmark-text' },
            { titulo: 'Pendientes', valor: postulaciones.filter(p => p.estado === 'Pendiente').length, icono: 'bi-clock' },
            { titulo: 'En revisión', valor: postulaciones.filter(p => p.estado === 'En revisión').length, icono: 'bi-search' },
            { titulo: 'Aceptadas', valor: postulaciones.filter(p => p.estado === 'Aceptada').length, icono: 'bi-check-circle' },
          ].map((dato) => (
            <div className="col-12 col-sm-6 col-xl-3" key={dato.titulo}>
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <small className="text-secondary">{dato.titulo}</small>
                      <h3 className="mb-0">{dato.valor}</h3>
                    </div>
                    <i className={`bi ${dato.icono} fs-2 text-secondary`}></i>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {mostrarFormulario && (
          <div className="card shadow-sm mb-4">
            <div className="card-body p-4">
              <h5 className="mb-3">Registrar postulación</h5>

              <form onSubmit={guardarPostulacion}>
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label">Nombre del egresado *</label>
                    <input
                      className="form-control"
                      name="egresado"
                      value={formulario.egresado}
                      onChange={actualizarCampo}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label">Vacante *</label>
                    <input
                      className="form-control"
                      name="vacante"
                      value={formulario.vacante}
                      onChange={actualizarCampo}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label">Empresa *</label>
                    <input
                      className="form-control"
                      name="empresa"
                      value={formulario.empresa}
                      onChange={actualizarCampo}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-3">
                    <label className="form-label">Fecha *</label>
                    <input
                      type="date"
                      className="form-control"
                      name="fecha"
                      value={formulario.fecha}
                      onChange={actualizarCampo}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-3">
                    <label className="form-label">Estado</label>
                    <select
                      className="form-select"
                      name="estado"
                      value={formulario.estado}
                      onChange={actualizarCampo}
                    >
                      <option>Pendiente</option>
                      <option>En revisión</option>
                      <option>Aceptada</option>
                      <option>Rechazada</option>
                    </select>
                  </div>
                </div>

                <div className="d-flex gap-2 mt-4">
                  <button type="submit" className="btn btn-primary">
                    <i className="bi bi-check-lg me-2"></i>
                    Guardar
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setMostrarFormulario(false)}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="card shadow-sm">
          <div className="card-body p-4">
            <div className="row g-3 mb-4">
              <div className="col-12 col-md-8">
                <label className="form-label">Buscar</label>
                <input
                  className="form-control"
                  placeholder="Egresado, empresa o vacante..."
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
                  <option value="Pendiente">Pendientes</option>
                  <option value="En revisión">En revisión</option>
                  <option value="Aceptada">Aceptadas</option>
                  <option value="Rechazada">Rechazadas</option>
                </select>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Egresado</th>
                    <th>Vacante</th>
                    <th>Empresa</th>
                    <th>Fecha</th>
                    <th>Estado</th>
                    <th>Actualizar estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {filtradas.map((p) => (
                    <tr key={p.id}>
                      <td className="fw-semibold">{p.egresado}</td>
                      <td>{p.vacante}</td>
                      <td>{p.empresa}</td>
                      <td>{p.fecha}</td>
                      <td>
                        <span className={`badge text-bg-${colorEstado(p.estado)}`}>
                          {p.estado}
                        </span>
                      </td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          value={p.estado}
                          disabled={p.id <= 1000000000000}
                          onChange={(e) => cambiarEstado(p.id, e.target.value)}
                        >
                          <option>Pendiente</option>
                          <option>En revisión</option>
                          <option>Aceptada</option>
                          <option>Rechazada</option>
                        </select>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          title="Eliminar"
                          onClick={() => eliminarPostulacion(p.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filtradas.length === 0 && (
                    <tr>
                      <td colSpan="7" className="text-center text-secondary py-4">
                        No se encontraron postulaciones.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <small className="text-secondary">
              Información de demostración. Los registros nuevos se guardan en este navegador.
            </small>
          </div>
        </div>
      </main>
    </div>
  )
}

export default PostulacionesPage
