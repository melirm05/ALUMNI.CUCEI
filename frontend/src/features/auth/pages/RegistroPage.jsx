import { Link } from 'react-router-dom'

function RegistroPage() {
  return (
    <main className="container min-vh-100 d-flex align-items-center justify-content-center py-5">
      <div className="row justify-content-center w-100">
        <div className="col-12 col-lg-9">
          <div className="text-center mb-5">
            <h2 className="fw-bold">Únete a ALUMNI</h2>
            <p className="text-secondary">
              Selecciona el tipo de cuenta que deseas crear.
            </p>
            <span className="badge bg-primary-subtle text-primary">
              CUCEI · Universidad de Guadalajara
            </span>
          </div>

          <div className="row g-4">
            <div className="col-md-6">
              <div className="card h-100 border-0 shadow-sm p-4 text-center">
                <i className="bi bi-mortarboard-fill display-3 text-primary mb-3"></i>
                <h4 className="fw-bold">Soy egresado</h4>
                <p className="text-secondary">
                  Crea tu perfil profesional, encuentra vacantes y
                  da seguimiento a tus postulaciones.
                </p>
                <Link
                  to="/registro/egresado"
                  className="btn btn-primary btn-lg mt-auto"
                >
                  Registrarme como egresado
                </Link>
              </div>
            </div>

            <div className="col-md-6">
              <div className="card h-100 border-0 shadow-sm p-4 text-center">
                <i className="bi bi-building-fill display-3 text-primary mb-3"></i>
                <h4 className="fw-bold">Soy empresa</h4>
                <p className="text-secondary">
                  Registra tu empresa, publica ofertas laborales
                  y encuentra talento universitario.
                </p>
                <Link
                  to="/registro/empresa"
                  className="btn btn-outline-primary btn-lg mt-auto"
                >
                  Registrarme como empresa
                </Link>
              </div>
            </div>
          </div>

          <div className="text-center mt-4">
            <p className="text-secondary">
              ¿Ya tienes una cuenta?{' '}
              <Link to="/login" className="text-decoration-none fw-semibold">
                Inicia sesión
              </Link>
            </p>
            <Link to="/" className="text-secondary text-decoration-none small">
              Volver al inicio
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}

export default RegistroPage
