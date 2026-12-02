
import { useState } from 'react'
import { Link } from 'react-router-dom'

const ejemplos = [
  {
    id: 1,
    egresado: 'María Fernanda López',
    empresa: 'Tech Solutions',
    puesto: 'Desarrolladora Frontend',
    tipo: 'Tiempo completo',
    fecha: '2026-10-15',
    estado: 'Empleado',
    observaciones: 'Se incorporó al área de desarrollo web.',
  },
  {
    id: 2,
    egresado: 'Carlos Ramírez Torres',
    empresa: 'Data México',
    puesto: 'Analista de datos',
    tipo: 'Prácticas',
    fecha: '2026-09-20',
    estado: 'Prácticas',
    observaciones: 'Participa en proyectos de análisis de información.',
  },
  {
    id: 3,
    egresado: 'Andrea Sánchez Ruiz',
    empresa: 'Sin empresa',
    puesto: 'Sin puesto',
    tipo: 'No aplica',
    fecha: '2026-11-01',
    estado: 'En búsqueda',
    observaciones: 'Actualmente busca oportunidades laborales.',
  },
]

const formularioInicial = {
  egresado: '',
  empresa: '',
  puesto: '',
  tipo: 'Tiempo completo',
  fecha: new Date().toISOString().slice(0, 10),
  estado: 'Empleado',
  observaciones: '',
}

function SeguimientoPage() {
  const [registros, setRegistros] = useState(() => {
    const guardados = JSON.parse(
      localStorage.getItem('alumni_seguimiento') || '[]'
    )
    return [...ejemplos, ...guardados]
  })

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('Todos')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [registroEditando, setRegistroEditando] = useState(null)
  const [formulario, setFormulario] = useState(formularioInicial)

  const guardarLocalmente = (lista) => {
    localStorage.setItem(
      'alumni_seguimiento',
      JSON.stringify(lista.filter((r) => r.id > 1000000000000))
    )
  }

  const registrosFiltrados = registros.filter((registro) => {
    const texto = busqueda.toLowerCase()

    const coincideBusqueda =
      registro.egresado.toLowerCase().includes(texto) ||
      registro.empresa.toLowerCase().includes(texto) ||
      registro.puesto.toLowerCase().includes(texto)

    const coincideEstado =
      filtroEstado === 'Todos' || registro.estado === filtroEstado

    return coincideBusqueda && coincideEstado
  })

  const actualizarCampo = (e) => {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value,
    })
  }

  const abrirNuevo = () => {
    setRegistroEditando(null)
    setFormulario(formularioInicial)
    setMostrarFormulario(true)
  }

  const abrirEdicion = (registro) => {
    if (registro.id <= 1000000000000) {
      alert('Este registro es un ejemplo. Crea uno nuevo para probar la edición.')
      return
    }

    setRegistroEditando(registro.id)
    setFormulario({
      egresado: registro.egresado,
      empresa: registro.empresa,
      puesto: registro.puesto,
      tipo: registro.tipo,
      fecha: registro.fecha,
      estado: registro.estado,
      observaciones: registro.observaciones,
    })
    setMostrarFormulario(true)
  }

  const guardarRegistro = (e) => {
    e.preventDefault()

    let actualizados

    if (registroEditando) {
      actualizados = registros.map((registro) =>
        registro.id === registroEditando
          ? { ...registro, ...formulario }
          : registro
      )
    } else {
      actualizados = [
        ...registros,
        {
          id: Date.now(),
          ...formulario,
        },
      ]
    }

    setRegistros(actualizados)
    guardarLocalmente(actualizados)
    setFormulario(formularioInicial)
    setRegistroEditando(null)
    setMostrarFormulario(false)
  }

  const eliminarRegistro = (id) => {
    if (id <= 1000000000000) {
      alert('Este registro es un ejemplo y no se puede eliminar.')
      return
    }

    if (!window.confirm('¿Deseas eliminar este seguimiento?')) return

    const actualizados = registros.filter((r) => r.id !== id)
    setRegistros(actualizados)
    guardarLocalmente(actualizados)
  }

  const colorEstado = (estado) => {
    if (estado === 'Empleado') return 'success'
    if (estado === 'Prácticas') return 'info'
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
          <span className="text-white">Seguimiento laboral</span>
        </div>
      </nav>

      <main className="container-fluid p-4 p-lg-5">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <h3 className="mb-1">Seguimiento laboral</h3>
            <p className="text-secondary mb-0">
              Consulta la situación laboral de los egresados.
            </p>
          </div>

          <button className="btn btn-primary" onClick={abrirNuevo}>
            <i className="bi bi-plus-lg me-2"></i>
            Nuevo seguimiento
          </button>
        </div>

        <div className="row g-3 mb-4">
          {[
            {
              titulo: 'Total de registros',
              valor: registros.length,
              icono: 'bi-people',
            },
            {
              titulo: 'Empleados',
              valor: registros.filter((r) => r.estado === 'Empleado').length,
              icono: 'bi-briefcase',
            },
            {
              titulo: 'En búsqueda',
              valor: registros.filter((r) => r.estado === 'En búsqueda').length,
              icono: 'bi-search',
            },
            {
              titulo: 'En prácticas',
              valor: registros.filter((r) => r.estado === 'Prácticas').length,
              icono: 'bi-mortarboard',
            },
          ].map((dato) => (
            <div className="col-12 col-sm-6 col-xl-3" key={dato.titulo}>
              <div className="card shadow-sm h-100">
                <div className="card-body d-flex justify-content-between align-items-center">
                  <div>
                    <small className="text-secondary">{dato.titulo}</small>
                    <h3 className="mb-0">{dato.valor}</h3>
                  </div>
                  <i className={`bi ${dato.icono} fs-2 text-secondary`}></i>
                </div>
              </div>
            </div>
          ))}
        </div>

        {mostrarFormulario && (
          <div className="card shadow-sm mb-4">
            <div className="card-body p-4">
              <h5 className="mb-3">
                {registroEditando ? 'Editar seguimiento' : 'Registrar seguimiento'}
              </h5>

              <form onSubmit={guardarRegistro}>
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
                    <label className="form-label">Empresa</label>
                    <input
                      className="form-control"
                      name="empresa"
                      value={formulario.empresa}
                      onChange={actualizarCampo}
                      placeholder="Nombre de la empresa"
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label">Puesto</label>
                    <input
                      className="form-control"
                      name="puesto"
                      value={formulario.puesto}
                      onChange={actualizarCampo}
                      placeholder="Puesto laboral"
                    />
                  </div>

                  <div className="col-12 col-md-3">
                    <label className="form-label">Tipo de empleo</label>
                    <select
                      className="form-select"
                      name="tipo"
                      value={formulario.tipo}
                      onChange={actualizarCampo}
                    >
                      <option>Tiempo completo</option>
                      <option>Medio tiempo</option>
                      <option>Prácticas</option>
                      <option>Freelance</option>
                      <option>No aplica</option>
                    </select>
                  </div>

                  <div className="col-12 col-md-3">
                    <label className="form-label">Fecha de seguimiento *</label>
                    <input
                      type="date"
                      className="form-control"
                      name="fecha"
                      value={formulario.fecha}
                      onChange={actualizarCampo}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-4">
                    <label className="form-label">Situación laboral</label>
                    <select
                      className="form-select"
                      name="estado"
                      value={formulario.estado}
                      onChange={actualizarCampo}
                    >
                      <option>Empleado</option>
                      <option>En búsqueda</option>
                      <option>Prácticas</option>
                    </select>
                  </div>

                  <div className="col-12">
                    <label className="form-label">Observaciones</label>
                    <textarea
                      className="form-control"
                      name="observaciones"
                      rows="3"
                      value={formulario.observaciones}
                      onChange={actualizarCampo}
                      placeholder="Agrega información adicional..."
                    />
                  </div>
                </div>

                <div className="d-flex gap-2 mt-4">
                  <button type="submit" className="btn btn-primary">
                    <i className="bi bi-check-lg me-2"></i>
                    Guardar seguimiento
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
                <label className="form-label">Buscar seguimiento</label>
                <input
                  className="form-control"
                  placeholder="Egresado, empresa o puesto..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>

              <div className="col-12 col-md-4">
                <label className="form-label">Situación laboral</label>
                <select
                  className="form-select"
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value)}
                >
                  <option value="Todos">Todas las situaciones</option>
                  <option value="Empleado">Empleado</option>
                  <option value="En búsqueda">En búsqueda</option>
                  <option value="Prácticas">Prácticas</option>
                </select>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Egresado</th>
                    <th>Empresa</th>
                    <th>Puesto</th>
                    <th>Tipo</th>
                    <th>Fecha</th>
                    <th>Situación</th>
                    <th>Observaciones</th>
                    <th>Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {registrosFiltrados.map((registro) => (
                    <tr key={registro.id}>
                      <td className="fw-semibold">{registro.egresado}</td>
                      <td>{registro.empresa}</td>
                      <td>{registro.puesto}</td>
                      <td>{registro.tipo}</td>
                      <td>{registro.fecha}</td>
                      <td>
                        <span className={`badge text-bg-${colorEstado(registro.estado)}`}>
                          {registro.estado}
                        </span>
                      </td>
                      <td>{registro.observaciones || 'Sin observaciones'}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          title="Editar"
                          onClick={() => abrirEdicion(registro)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>

                        <button
                          className="btn btn-sm btn-outline-danger"
                          title="Eliminar"
                          onClick={() => eliminarRegistro(registro.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}

                  {registrosFiltrados.length === 0 && (
                    <tr>
                      <td colSpan="8" className="text-center text-secondary py-4">
                        No se encontraron registros.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <small className="text-secondary">
              Los registros nuevos se guardan localmente en este navegador.
              Los datos iniciales son ejemplos.
            </small>
          </div>
        </div>
      </main>
    </div>
  )
}

export default SeguimientoPage
