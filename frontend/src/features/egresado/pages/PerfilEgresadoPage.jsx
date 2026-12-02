
import { useState } from 'react'
import { Link } from 'react-router-dom'

function PerfilEgresadoPage() {
  const perfilGuardado = JSON.parse(
    localStorage.getItem('alumni_perfil') || '{}'
  )

  const [perfil, setPerfil] = useState({
    nombre: perfilGuardado.nombre || '',
    correo: perfilGuardado.correo || '',
    telefono: perfilGuardado.telefono || '',
    carrera: perfilGuardado.carrera || '',
    generacion: perfilGuardado.generacion || '',
    habilidades: perfilGuardado.habilidades || '',
    cv: perfilGuardado.cv || ''
  })

  const [mensaje, setMensaje] = useState('')

  const actualizarCampo = (e) => {
    setPerfil({
      ...perfil,
      [e.target.name]: e.target.value
    })
  }

  const seleccionarCV = (e) => {
    const archivo = e.target.files[0]
    if (archivo) {
      setPerfil({ ...perfil, cv: archivo.name })
    }
  }

  const guardarPerfil = (e) => {
    e.preventDefault()
    localStorage.setItem('alumni_perfil', JSON.stringify(perfil))
    setMensaje('Tu perfil se guardó correctamente.')
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">Mi perfil</h2>
          <p className="text-muted mb-0">
            Administra tu información como egresado.
          </p>
        </div>
        <Link to="/egresado/dashboard" className="btn btn-outline-secondary">
          Volver al inicio
        </Link>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <form onSubmit={guardarPerfil}>
            <h5 className="fw-bold mb-3">Información personal</h5>

            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Nombre completo</label>
                <input
                  className="form-control"
                  name="nombre"
                  value={perfil.nombre}
                  onChange={actualizarCampo}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Correo electrónico</label>
                <input
                  type="email"
                  className="form-control"
                  name="correo"
                  value={perfil.correo}
                  onChange={actualizarCampo}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Teléfono</label>
                <input
                  className="form-control"
                  name="telefono"
                  value={perfil.telefono}
                  onChange={actualizarCampo}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Carrera</label>
                <input
                  className="form-control"
                  name="carrera"
                  value={perfil.carrera}
                  onChange={actualizarCampo}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Generación</label>
                <input
                  className="form-control"
                  name="generacion"
                  placeholder="Ej. 2020-2024"
                  value={perfil.generacion}
                  onChange={actualizarCampo}
                />
              </div>
            </div>

            <hr className="my-4" />

            <h5 className="fw-bold mb-3">Habilidades</h5>
            <label className="form-label">
              Describe tus conocimientos y habilidades
            </label>
            <textarea
              className="form-control"
              rows="4"
              name="habilidades"
              placeholder="Ej. Java, Python, bases de datos, trabajo en equipo..."
              value={perfil.habilidades}
              onChange={actualizarCampo}
            />

            <hr className="my-4" />

            <h5 className="fw-bold mb-3">Currículum</h5>
            <label className="form-label">Seleccionar archivo CV</label>
            <input
              type="file"
              className="form-control"
              accept=".pdf,.doc,.docx"
              onChange={seleccionarCV}
            />

            {perfil.cv && (
              <p className="text-muted small mt-2">
                Archivo seleccionado: {perfil.cv}
              </p>
            )}

            <div className="mt-4">
              <button type="submit" className="btn btn-primary px-4">
                Guardar perfil
              </button>
            </div>

            {mensaje && (
              <div className="alert alert-success mt-3 mb-0">
                {mensaje}
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}

export default PerfilEgresadoPage
