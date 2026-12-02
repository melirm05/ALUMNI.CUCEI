import { Link } from 'react-router-dom'

function InicioPage() {
  return (
    <div className="min-vh-100 bg-light">
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
        <div className="container">
          <Link className="navbar-brand fw-bold" to="/">
            ALUMNI
          </Link>
          <span className="text-white">
            Bolsa de Trabajo y Seguimiento de Egresados
          </span>
        </div>
      </nav>

      <main className="container py-5">
        <div className="row align-items-center">
          <div className="col-lg-7">
            <span className="badge bg-primary-subtle text-primary mb-3">
              Plataforma universitaria
            </span>

            <h1 className="display-4 fw-bold">
              Conectando talento con oportunidades
            </h1>

            <p className="lead text-secondary mt-3">
              Una plataforma para conectar egresados con empresas,
              encontrar oportunidades laborales y dar seguimiento
              al desarrollo profesional.
            </p>

            <div className="d-flex flex-wrap gap-3 mt-4">
              <Link to="/login" className="btn btn-primary btn-lg">
                Iniciar sesión
              </Link>
              <Link to="/registro" className="btn btn-outline-primary btn-lg">
                Crear cuenta
              </Link>
            </div>
          </div>

          <div className="col-lg-5 mt-5 mt-lg-0">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h4 className="fw-bold mb-3">ALUMNI</h4>
                <p className="text-secondary">
                  Tu futuro profesional comienza aquí.
                </p>
                <hr />

                <div className="d-flex align-items-center gap-3 mb-3">
                  <i className="bi bi-mortarboard-fill fs-2 text-primary"></i>
                  <span>Seguimiento de egresados</span>
                </div>

                <div className="d-flex align-items-center gap-3 mb-3">
                  <i className="bi bi-briefcase-fill fs-2 text-primary"></i>
                  <span>Bolsa de trabajo</span>
                </div>

                <div className="d-flex align-items-center gap-3">
                  <i className="bi bi-building-fill fs-2 text-primary"></i>
                  <span>Conexión con empresas</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="text-center text-secondary py-4">
        © 2026 ALUMNI | CUCEI
      </footer>
    </div>
  )
}

export default InicioPage
