
import { useState } from 'react'
import { Link } from 'react-router-dom'

const egresadosIniciales = [
  {
    id: 1,
    nombre: 'María Fernanda López',
    correo: 'maria.lopez@alumnos.udg.mx',
    carrera: 'Ingeniería Informática',
    generacion: '2023',
    estado: 'Activo',
  },
  {
    id: 2,
    nombre: 'Carlos Ramírez Torres',
    correo: 'carlos.ramirez@alumnos.udg.mx',
    carrera: 'Ingeniería en Computación',
    generacion: '2022',
    estado: 'Activo',
  },
  {
    id: 3,
    nombre: 'Andrea Sánchez Ruiz',
    correo: 'andrea.sanchez@alumnos.udg.mx',
    carrera: 'Ingeniería Industrial',
    generacion: '2024',
    estado: 'Inactivo',
  },
]

const formularioInicial = {
  nombre: '',
  correo: '',
  carrera: '',
  generacion: '',
  estado: 'Activo',
}

function EgresadosPage() {
  const [egresados, setEgresados] = useState(() => {
    const guardados = JSON.parse(
      localStorage.getItem('alumni_egresados') || '[]'
    )
    return [...egresadosIniciales, ...guardados]
  })

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('Todos')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [egresadoEditando, setEgresadoEditando] = useState(null)
  const [formulario, setFormulario] = useState(formularioInicial)

  const guardarLocalmente = (lista) => {
    localStorage.setItem(
      'alumni_egresados',
      JSON.stringify(lista.filter((e) => e.id > 1000000000000))
    )
  }

  const egresadosFiltrados = egresados.filter((egresado) => {
    const texto = busqueda.toLowerCase()

    const coincideBusqueda =
      egresado.nombre.toLowerCase().includes(texto) ||
      egresado.correo.toLowerCase().includes(texto) ||
      egresado.carrera.toLowerCase().includes(texto)

    const coincideEstado =
      filtroEstado === 'Todos' || egresado.estado === filtroEstado

    return coincideBusqueda && coincideEstado
  })

  const actualizarCampo = (e) => {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value,
    })
  }

  const abrirNuevo = () => {
    setEgresadoEditando(null)
    setFormulario(formularioInicial)
    setMostrarFormulario(true)
  }

  const abrirEdicion = (egresado) => {
    if (egresado.id <= 1000000000000) {
      alert('Este egresado es un ejemplo. Registra uno nuevo para probar la edición.')
      return
    }

    setEgresadoEditando(egresado.id)
    setFormulario({
      nombre: egresado.nombre,
      correo: egresado.correo,
      carrera: egresado.carrera,
      generacion: egresado.generacion,
      estado: egresado.estado,
    })
    setMostrarFormulario(true)
  }

  const guardarEgresado = (e) => {
    e.preventDefault()

    let actualizados

    if (egresadoEditando) {
      actualizados = egresados.map((egresado) =>
        egresado.id === egresadoEditando
          ? { ...egresado, ...formulario }
          : egresado
      )
    } else {
      actualizados = [
        ...egresados,
        {
          id: Date.now(),
          ...formulario,
        },
      ]
    }

    setEgresados(actualizados)
    guardarLocalmente(actualizados)
    setMostrarFormulario(false)
    setFormulario(formularioInicial)
    setEgresadoEditando(null)
  }

  const eliminarEgresado = (id) => {
    if (id <= 1000000000000) {
      alert('Este egresado es un ejemplo y no se puede eliminar.')
      return
    }

    if (!window.confirm('¿Deseas eliminar este egresado?')) return

    const actualizados = egresados.filter((e) => e.id !== id)
    setEgresados(actualizados)
    guardarLocalmente(actualizados)
  }

  const cambiarEstado = (id) => {
    if (id <= 1000000000000) {
      alert('Este egresado es un ejemplo. Puedes probar con uno nuevo.')
      return
    }

    const actualizados = egresados.map((egresado) =>
      egresado.id === id
        ? {
            ...egresado,
            estado: egresado.estado === 'Activo' ? 'Inactivo' : 'Activo',
          }
        : egresado
    )

    setEgresados(actualizados)
    guardarLocalmente(actualizados)
  }

  return (
    <div className="min-vh-100" style={{ background: '#F7F3EB' }}>
      <nav className="navbar px-4 py-3" style={{ background: '#20364F' }}>
        <div className="container-fluid">
          <Link to="/admin/dashboard" className="navbar-brand text-white fw-semibold">
            <i className="bi bi-arrow-left me-2"></i>
            ALUMNI
          </Link>
          <span className="text-white">Gestión de egresados</span>
        </div>
      </nav>

      <main className="container-fluid p-4 p-lg-5">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <h3 className="mb-1">Egresados registrados</h3>
            <p className="text-secondary mb-0">
              Consulta y administra la información de los egresados.
            </p>
          </div>

          <button className="btn btn-primary" onClick={abrirNuevo}>
            <i className="bi bi-plus-lg me-2"></i>
            Nuevo egresado
          </button>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-12 col-md-6">
            <div className="card shadow-sm">
              <div className="card-body">
                <small className="text-secondary">Total de egresados</small>
                <h3 className="mb-0">{egresados.length}</h3>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-6">
            <div className="card shadow-sm">
              <div className="card-body">
                <small className="text-secondary">Egresados activos</small>
                <h3 className="mb-0">
                  {egresados.filter((e) => e.estado === 'Activo').length}
                </h3>
              </div>
            </div>
          </div>
        </div>

        {mostrarFormulario && (
          <div className="card shadow-sm mb-4">
            <div className="card-body p-4">
              <h5 className="mb-3">
                {egresadoEditando ? 'Editar egresado' : 'Registrar egresado'}
              </h5>

              <form onSubmit={guardarEgresado}>
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label">Nombre completo *</label>
                    <input
                      className="form-control"
                      name="nombre"
                      value={formulario.nombre}
                      onChange={actualizarCampo}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label">Correo electrónico *</label>
                    <input
                      className="form-control"
                      type="email"
                      name="correo"
                      value={formulario.correo}
                      onChange={actualizarCampo}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label">Carrera *</label>
                    <input
                      className="form-control"
                      name="carrera"
                      value={formulario.carrera}
                      onChange={actualizarCampo}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-3">
                    <label className="form-label">Año de egreso *</label>
                    <input
                      className="form-control"
                      type="number"
                      name="generacion"
                      min="1950"
                      max="2100"
                      value={formulario.generacion}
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
                      <option value="Activo">Activo</option>
                      <option value="Inactivo">Inactivo</option>
                    </select>
                  </div>
                </div>

                <div className="d-flex gap-2 mt-4">
                  <button type="submit" className="btn btn-primary">
                    <i className="bi bi-check-lg me-2"></i>
                    Guardar egresado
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
                <label className="form-label">Buscar egresado</label>
                <input
                  className="form-control"
                  placeholder="Nombre, correo o carrera..."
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
                  <option value="Todos">Todos los estados</option>
                  <option value="Activo">Activos</option>
                  <option value="Inactivo">Inactivos</option>
                </select>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Correo</th>
                    <th>Carrera</th>
                    <th>Generación</th>
                    <th>Estado</th>
                    <th className="text-center">Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {egresadosFiltrados.map((egresado) => (
                    <tr key={egresado.id}>
                      <td className="fw-semibold">{egresado.nombre}</td>
                      <td>{egresado.correo}</td>
                      <td>{egresado.carrera}</td>
                      <td>{egresado.generacion}</td>
                      <td>
                        <span
                          className={`badge text-bg-${
                            egresado.estado === 'Activo' ? 'success' : 'secondary'
                          }`}
                        >
                          {egresado.estado}
                        </span>
                      </td>
                      <td className="text-center">
                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          title="Editar"
                          onClick={() => abrirEdicion(egresado)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>

                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          title="Cambiar estado"
                          onClick={() => cambiarEstado(egresado.id)}
                        >
                          <i className="bi bi-arrow-repeat"></i>
                        </button>

                        <button
                          className="btn btn-sm btn-outline-danger"
                          title="Eliminar"
                          onClick={() => eliminarEgresado(egresado.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}

                  {egresadosFiltrados.length === 0 && (
                    <tr>
                      <td colSpan="6" className="text-center text-secondary py-4">
                        No se encontraron egresados.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <small className="text-secondary">
              Los registros nuevos se guardan localmente en este navegador.
              Los datos de ejemplo no se pueden modificar.
            </small>
          </div>
        </div>
      </main>
    </div>
  )
}

export default EgresadosPage
