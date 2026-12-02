
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

const usuariosIniciales = [
  {
    id: 1,
    nombre: 'María Fernanda López',
    correo: 'maria.lopez@alumni.cucei.mx',
    rol: 'Egresado',
    estado: 'Activo',
  },
  {
    id: 2,
    nombre: 'Carlos Ramírez Torres',
    correo: 'carlos.ramirez@alumni.cucei.mx',
    rol: 'Egresado',
    estado: 'Activo',
  },
  {
    id: 3,
    nombre: 'Tech Solutions',
    correo: 'contacto@techsolutions.mx',
    rol: 'Reclutador',
    estado: 'Activo',
  },
  {
    id: 4,
    nombre: 'Administrador ALUMNI',
    correo: 'admin@alumni.cucei.mx',
    rol: 'Administrador',
    estado: 'Activo',
  },
]

const formularioInicial = {
  nombre: '',
  correo: '',
  rol: 'Egresado',
  estado: 'Activo',
}

function UsuariosPage() {
  const [usuarios, setUsuarios] = useState(() => {
    try {
      const guardados = localStorage.getItem('alumni_usuarios')
      return guardados ? JSON.parse(guardados) : usuariosIniciales
    } catch {
      return usuariosIniciales
    }
  })

  const [busqueda, setBusqueda] = useState('')
  const [filtroRol, setFiltroRol] = useState('Todos')
  const [filtroEstado, setFiltroEstado] = useState('Todos')
  const [formulario, setFormulario] = useState(formularioInicial)
  const [editando, setEditando] = useState(null)
  const [mostrarFormulario, setMostrarFormulario] = useState(false)

  useEffect(() => {
    localStorage.setItem('alumni_usuarios', JSON.stringify(usuarios))
  }, [usuarios])

  const usuariosFiltrados = useMemo(() => {
    return usuarios.filter((usuario) => {
      const coincideBusqueda =
        usuario.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
        usuario.correo.toLowerCase().includes(busqueda.toLowerCase())

      const coincideRol =
        filtroRol === 'Todos' || usuario.rol === filtroRol

      const coincideEstado =
        filtroEstado === 'Todos' || usuario.estado === filtroEstado

      return coincideBusqueda && coincideRol && coincideEstado
    })
  }, [usuarios, busqueda, filtroRol, filtroEstado])

  const totalActivos = usuarios.filter(
    (usuario) => usuario.estado === 'Activo'
  ).length

  const totalAdministradores = usuarios.filter(
    (usuario) => usuario.rol === 'Administrador'
  ).length

  const totalReclutadores = usuarios.filter(
    (usuario) => usuario.rol === 'Reclutador'
  ).length

  const abrirNuevo = () => {
    setFormulario(formularioInicial)
    setEditando(null)
    setMostrarFormulario(true)
  }

  const abrirEdicion = (usuario) => {
    if (usuario.id <= 4) {
      alert('Este usuario de ejemplo no se puede editar.')
      return
    }

    setFormulario({
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
      estado: usuario.estado,
    })

    setEditando(usuario.id)
    setMostrarFormulario(true)
  }

  const guardarUsuario = (e) => {
    e.preventDefault()

    const correoExiste = usuarios.some(
      (usuario) =>
        usuario.correo.toLowerCase() === formulario.correo.trim().toLowerCase() &&
        usuario.id !== editando
    )

    if (correoExiste) {
      alert('Ya existe un usuario registrado con ese correo.')
      return
    }

    if (editando) {
      setUsuarios((actuales) =>
        actuales.map((usuario) =>
          usuario.id === editando
            ? { ...usuario, ...formulario, nombre: formulario.nombre.trim(), correo: formulario.correo.trim() }
            : usuario
        )
      )
    } else {
      const nuevoUsuario = {
        id: Date.now(),
        ...formulario,
        nombre: formulario.nombre.trim(),
        correo: formulario.correo.trim(),
      }

      setUsuarios((actuales) => [...actuales, nuevoUsuario])
    }

    setMostrarFormulario(false)
    setFormulario(formularioInicial)
    setEditando(null)
  }

  const cambiarEstado = (id) => {
    if (id <= 4) {
      alert('Este usuario de ejemplo está protegido.')
      return
    }

    setUsuarios((actuales) =>
      actuales.map((usuario) =>
        usuario.id === id
          ? {
              ...usuario,
              estado: usuario.estado === 'Activo' ? 'Inactivo' : 'Activo',
            }
          : usuario
      )
    )
  }

  const eliminarUsuario = (id) => {
    if (id <= 4) {
      alert('Este usuario de ejemplo no se puede eliminar.')
      return
    }

    if (window.confirm('¿Estás segura de que deseas eliminar este usuario?')) {
      setUsuarios((actuales) =>
        actuales.filter((usuario) => usuario.id !== id)
      )
    }
  }

  const colorRol = (rol) => {
    if (rol === 'Administrador') return 'primary'
    if (rol === 'Reclutador') return 'info'
    return 'secondary'
  }

  return (
    <div className="container-fluid py-4 px-3 px-md-4">
      <Link to="/admin/dashboard" className="btn btn-outline-secondary btn-sm mb-3">
        <i className="bi bi-arrow-left me-1"></i>
        Volver al panel
      </Link>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Usuarios y roles</h2>
          <p className="text-muted mb-0">
            Administra los accesos y permisos de la plataforma ALUMNI.
          </p>
        </div>

        <button className="btn btn-primary" onClick={abrirNuevo}>
          <i className="bi bi-person-plus me-2"></i>
          Nuevo usuario
        </button>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small">Total de usuarios</div>
              <h3 className="fw-bold mb-0">{usuarios.length}</h3>
              <i className="bi bi-people text-primary fs-4"></i>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small">Usuarios activos</div>
              <h3 className="fw-bold mb-0">{totalActivos}</h3>
              <i className="bi bi-person-check text-success fs-4"></i>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small">Administradores</div>
              <h3 className="fw-bold mb-0">{totalAdministradores}</h3>
              <i className="bi bi-shield-check text-primary fs-4"></i>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small">Reclutadores</div>
              <h3 className="fw-bold mb-0">{totalReclutadores}</h3>
              <i className="bi bi-building text-info fs-4"></i>
            </div>
          </div>
        </div>
      </div>

      {mostrarFormulario && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">
                {editando ? 'Editar usuario' : 'Registrar usuario'}
              </h5>

              <button
                className="btn-close"
                onClick={() => setMostrarFormulario(false)}
                aria-label="Cerrar"
              ></button>
            </div>

            <form onSubmit={guardarUsuario}>
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="form-label">Nombre completo</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formulario.nombre}
                    onChange={(e) =>
                      setFormulario({ ...formulario, nombre: e.target.value })
                    }
                    placeholder="Nombre del usuario"
                    required
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Correo electrónico</label>
                  <input
                    type="email"
                    className="form-control"
                    value={formulario.correo}
                    onChange={(e) =>
                      setFormulario({ ...formulario, correo: e.target.value })
                    }
                    placeholder="correo@ejemplo.com"
                    required
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Rol</label>
                  <select
                    className="form-select"
                    value={formulario.rol}
                    onChange={(e) =>
                      setFormulario({ ...formulario, rol: e.target.value })
                    }
                  >
                    <option value="Egresado">Egresado</option>
                    <option value="Reclutador">Reclutador</option>
                    <option value="Administrador">Administrador</option>
                  </select>
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Estado</label>
                  <select
                    className="form-select"
                    value={formulario.estado}
                    onChange={(e) =>
                      setFormulario({ ...formulario, estado: e.target.value })
                    }
                  >
                    <option value="Activo">Activo</option>
                    <option value="Inactivo">Inactivo</option>
                  </select>
                </div>
              </div>

              <div className="d-flex gap-2 mt-4">
                <button type="submit" className="btn btn-primary">
                  <i className="bi bi-check-lg me-2"></i>
                  {editando ? 'Guardar cambios' : 'Registrar usuario'}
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
                  placeholder="Buscar por nombre o correo..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>
            </div>

            <div className="col-6 col-md-3">
              <select
                className="form-select"
                value={filtroRol}
                onChange={(e) => setFiltroRol(e.target.value)}
              >
                <option value="Todos">Todos los roles</option>
                <option value="Administrador">Administrador</option>
                <option value="Egresado">Egresado</option>
                <option value="Reclutador">Reclutador</option>
              </select>
            </div>

            <div className="col-6 col-md-4">
              <select
                className="form-select"
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
              >
                <option value="Todos">Todos los estados</option>
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
              </select>
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">Lista de usuarios</h5>
            <span className="text-muted small">
              {usuariosFiltrados.length} resultados
            </span>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>Usuario</th>
                  <th>Correo</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th className="text-end">Acciones</th>
                </tr>
              </thead>

              <tbody>
                {usuariosFiltrados.map((usuario) => (
                  <tr key={usuario.id}>
                    <td className="fw-semibold">{usuario.nombre}</td>
                    <td>{usuario.correo}</td>
                    <td>
                      <span className={`badge text-bg-${colorRol(usuario.rol)}`}>
                        {usuario.rol}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          usuario.estado === 'Activo'
                            ? 'text-bg-success'
                            : 'text-bg-secondary'
                        }`}
                      >
                        {usuario.estado}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="d-flex justify-content-end gap-1">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          title="Editar"
                          onClick={() => abrirEdicion(usuario)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>

                        <button
                          className="btn btn-sm btn-outline-warning"
                          title="Cambiar estado"
                          onClick={() => cambiarEstado(usuario.id)}
                        >
                          <i className="bi bi-arrow-repeat"></i>
                        </button>

                        <button
                          className="btn btn-sm btn-outline-danger"
                          title="Eliminar"
                          onClick={() => eliminarUsuario(usuario.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {usuariosFiltrados.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center text-muted py-4">
                      No se encontraron usuarios.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UsuariosPage

