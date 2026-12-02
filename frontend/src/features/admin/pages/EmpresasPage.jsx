
import { useState } from 'react'
import { Link } from 'react-router-dom'

const empresasIniciales = [
  {
    id: 1,
    nombre: 'Tech Solutions',
    rfc: 'TSO240101AB1',
    industria: 'Tecnología',
    ciudad: 'Guadalajara',
    correo: 'contacto@techsolutions.com',
    estado: 'Activa',
  },
  {
    id: 2,
    nombre: 'Data México',
    rfc: 'DME240201BC2',
    industria: 'Análisis de datos',
    ciudad: 'Zapopan',
    correo: 'contacto@datamexico.com',
    estado: 'Activa',
  },
  {
    id: 3,
    nombre: 'Innovatech',
    rfc: 'INO240301CD3',
    industria: 'Software',
    ciudad: 'Monterrey',
    correo: 'info@innovatech.com',
    estado: 'Inactiva',
  },
]

const formularioVacio = {
  nombre: '',
  rfc: '',
  industria: '',
  ciudad: '',
  correo: '',
  estado: 'Activa',
}

function EmpresasPage() {
  const [empresas, setEmpresas] = useState(() => {
    const guardadas = JSON.parse(
      localStorage.getItem('alumni_empresas') || '[]'
    )
    return [...empresasIniciales, ...guardadas]
  })

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('Todas')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [empresaEditando, setEmpresaEditando] = useState(null)
  const [formulario, setFormulario] = useState(formularioVacio)

  const guardarLocalmente = (lista) => {
    localStorage.setItem(
      'alumni_empresas',
      JSON.stringify(lista.filter((e) => e.id > 1000000000000))
    )
  }

  const empresasFiltradas = empresas.filter((empresa) => {
    const texto = busqueda.toLowerCase()

    const coincideBusqueda =
      empresa.nombre.toLowerCase().includes(texto) ||
      empresa.rfc.toLowerCase().includes(texto) ||
      empresa.ciudad.toLowerCase().includes(texto)

    const coincideEstado =
      filtroEstado === 'Todas' || empresa.estado === filtroEstado

    return coincideBusqueda && coincideEstado
  })

  const actualizarCampo = (e) => {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value,
    })
  }

  const abrirNuevo = () => {
    setEmpresaEditando(null)
    setFormulario(formularioVacio)
    setMostrarFormulario(true)
  }

  const abrirEdicion = (empresa) => {
    if (empresa.id <= 1000000000000) {
      alert('Esta empresa es un ejemplo. Registra una nueva para probar la edición.')
      return
    }

    setEmpresaEditando(empresa.id)
    setFormulario({
      nombre: empresa.nombre,
      rfc: empresa.rfc,
      industria: empresa.industria,
      ciudad: empresa.ciudad,
      correo: empresa.correo,
      estado: empresa.estado,
    })
    setMostrarFormulario(true)
  }

  const guardarEmpresa = (e) => {
    e.preventDefault()

    if (
      !formulario.nombre.trim() ||
      !formulario.rfc.trim() ||
      !formulario.correo.trim() ||
      !formulario.ciudad.trim()
    ) {
      alert('Completa los campos obligatorios.')
      return
    }

    let actualizadas

    if (empresaEditando) {
      actualizadas = empresas.map((empresa) =>
        empresa.id === empresaEditando
          ? { ...empresa, ...formulario }
          : empresa
      )
    } else {
      const nuevaEmpresa = {
        id: Date.now(),
        ...formulario,
      }

      actualizadas = [...empresas, nuevaEmpresa]
    }

    setEmpresas(actualizadas)
    guardarLocalmente(actualizadas)
    setMostrarFormulario(false)
    setFormulario(formularioVacio)
    setEmpresaEditando(null)
  }

  const eliminarEmpresa = (id) => {
    if (id <= 1000000000000) {
      alert('Esta empresa es un ejemplo y no se puede eliminar.')
      return
    }

    if (!window.confirm('¿Seguro que deseas eliminar esta empresa?')) return

    const actualizadas = empresas.filter((empresa) => empresa.id !== id)

    setEmpresas(actualizadas)
    guardarLocalmente(actualizadas)
  }

  const cambiarEstado = (id) => {
    if (id <= 1000000000000) {
      alert('Esta empresa es un ejemplo. Puedes probar con una nueva.')
      return
    }

    const actualizadas = empresas.map((empresa) =>
      empresa.id === id
        ? {
            ...empresa,
            estado: empresa.estado === 'Activa' ? 'Inactiva' : 'Activa',
          }
        : empresa
    )

    setEmpresas(actualizadas)
    guardarLocalmente(actualizadas)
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
          <span className="text-white">Gestión de empresas</span>
        </div>
      </nav>

      <main className="container-fluid p-4 p-lg-5">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <h3 className="mb-1">Empresas registradas</h3>
            <p className="text-secondary mb-0">
              Administra la información de las empresas participantes.
            </p>
          </div>

          <button className="btn btn-primary" onClick={abrirNuevo}>
            <i className="bi bi-plus-lg me-2"></i>
            Nueva empresa
          </button>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-12 col-md-6">
            <div className="card shadow-sm">
              <div className="card-body">
                <small className="text-secondary">Total de empresas</small>
                <h3 className="mb-0">{empresas.length}</h3>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-6">
            <div className="card shadow-sm">
              <div className="card-body">
                <small className="text-secondary">Empresas activas</small>
                <h3 className="mb-0">
                  {empresas.filter((e) => e.estado === 'Activa').length}
                </h3>
              </div>
            </div>
          </div>
        </div>

        {mostrarFormulario && (
          <div className="card shadow-sm mb-4">
            <div className="card-body p-4">
              <h5 className="mb-3">
                {empresaEditando ? 'Editar empresa' : 'Registrar empresa'}
              </h5>

              <form onSubmit={guardarEmpresa}>
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label">Nombre de la empresa *</label>
                    <input
                      className="form-control"
                      name="nombre"
                      value={formulario.nombre}
                      onChange={actualizarCampo}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label">RFC *</label>
                    <input
                      className="form-control"
                      name="rfc"
                      value={formulario.rfc}
                      onChange={actualizarCampo}
                      required
                      maxLength="13"
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label">Industria</label>
                    <input
                      className="form-control"
                      name="industria"
                      value={formulario.industria}
                      onChange={actualizarCampo}
                      placeholder="Ej. Tecnología"
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label">Ciudad *</label>
                    <input
                      className="form-control"
                      name="ciudad"
                      value={formulario.ciudad}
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
                    <label className="form-label">Estado</label>
                    <select
                      className="form-select"
                      name="estado"
                      value={formulario.estado}
                      onChange={actualizarCampo}
                    >
                      <option value="Activa">Activa</option>
                      <option value="Inactiva">Inactiva</option>
                    </select>
                  </div>
                </div>

                <div className="d-flex gap-2 mt-4">
                  <button type="submit" className="btn btn-primary">
                    <i className="bi bi-check-lg me-2"></i>
                    Guardar empresa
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
                <label className="form-label">Buscar empresa</label>
                <input
                  className="form-control"
                  placeholder="Nombre, RFC o ciudad..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>

              <div className="col-12 col-md-4">
                <label className="form-label">Estado</label>
                <select
                  className="form-select"
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value)}
                >
                  <option value="Todas">Todos los estados</option>
                  <option value="Activa">Activas</option>
                  <option value="Inactiva">Inactivas</option>
                </select>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Empresa</th>
                    <th>RFC</th>
                    <th>Industria</th>
                    <th>Ciudad</th>
                    <th>Correo</th>
                    <th>Estado</th>
                    <th className="text-center">Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {empresasFiltradas.map((empresa) => (
                    <tr key={empresa.id}>
                      <td className="fw-semibold">{empresa.nombre}</td>
                      <td>{empresa.rfc}</td>
                      <td>{empresa.industria || 'No especificada'}</td>
                      <td>{empresa.ciudad}</td>
                      <td>{empresa.correo}</td>
                      <td>
                        <span
                          className={`badge text-bg-${
                            empresa.estado === 'Activa' ? 'success' : 'secondary'
                          }`}
                        >
                          {empresa.estado}
                        </span>
                      </td>
                      <td className="text-center">
                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          title="Editar"
                          onClick={() => abrirEdicion(empresa)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>

                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          title="Cambiar estado"
                          onClick={() => cambiarEstado(empresa.id)}
                        >
                          <i className="bi bi-arrow-repeat"></i>
                        </button>

                        <button
                          className="btn btn-sm btn-outline-danger"
                          title="Eliminar"
                          onClick={() => eliminarEmpresa(empresa.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}

                  {empresasFiltradas.length === 0 && (
                    <tr>
                      <td colSpan="7" className="text-center text-secondary py-4">
                        No se encontraron empresas.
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

export default EmpresasPage
