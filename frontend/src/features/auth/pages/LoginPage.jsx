import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login, homeForRole, clearSession } from '../../../api'

function LoginPage() {
  const navigate=useNavigate()
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true)
    const fields=new FormData(e.currentTarget)
    try {
      const result=await login(fields.get('correo'),fields.get('contrasena'))
      const destination=homeForRole(result.rol)
      if(!destination){clearSession(); throw new Error('Rol no reconocido')}
      navigate(destination,{replace:true})
    }catch(err){setError(err.message)}finally{setBusy(false)}
  }

  return (
    <main className="container-fluid min-vh-100 d-flex align-items-center justify-content-center py-5">
      <div className="row w-100 justify-content-center">
        <div className="col-12 col-md-8 col-lg-5 col-xl-4">
          <div className="text-center mb-4">
            <h2 className="fw-bold mb-1">ALUMNI</h2>
            <p className="text-secondary mb-0">
              CUCEI · Bolsa de Trabajo y Seguimiento de Egresados
            </p>
          </div>

          <div className="card shadow-sm border-0 p-4 p-md-5">
            <div className="text-center mb-4">
              <h3 className="fw-semibold">¡Bienvenido!</h3>
              <p className="text-secondary">
                Ingresa a tu cuenta para continuar.
              </p>
            </div>

            <form onSubmit={submit}>
              {error && <div className="alert alert-danger" role="alert">{error}</div>}
              <div className="mb-3">
                <label htmlFor="correo" className="form-label">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  className="form-control form-control-lg"
                  id="correo" name="correo" autoComplete="username"
                  placeholder="nombre@ejemplo.com"
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="contrasena" className="form-label">
                  Contraseña
                </label>
                <input
                  type="password"
                  className="form-control form-control-lg"
                  id="contrasena" name="contrasena" autoComplete="current-password"
                  placeholder="Ingresa tu contraseña"
                  required
                />
              </div>

              <div className="d-flex justify-content-end mb-4">
                <span className="small text-secondary">
                  Recuperación de contraseña no disponible
                </span>
              </div>

              <button type="submit" disabled={busy} className="btn btn-primary btn-lg w-100">
                {busy ? "Ingresando…" : "Iniciar sesión"}
              </button>
            </form>

            <div className="text-center mt-4">
              <span className="text-secondary">
                ¿Aún no tienes cuenta?
              </span>
              {' '}
              <Link to="/registro" className="text-decoration-none fw-semibold">
                Crear cuenta
              </Link>
            </div>
          </div>

          <div className="text-center mt-4">
            <Link to="/" className="text-secondary text-decoration-none small">
              <i className="bi bi-arrow-left me-1"></i>
              Volver al inicio
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}

export default LoginPage
