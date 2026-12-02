import { Link } from 'react-router-dom'

const resumen = [
  { titulo: 'Postulaciones enviadas', cantidad: '08', icono: 'bi-send', color: '#526A7E' },
  { titulo: 'En revisión', cantidad: '03', icono: 'bi-hourglass-split', color: '#B58A4B' },
  { titulo: 'Vacantes guardadas', cantidad: '05', icono: 'bi-bookmark', color: '#68856F' },
]

function DashboardEgresadoPage() {
  return (
    <div className="d-flex min-vh-100" style={{ background: '#F7F3EB' }}>
      <aside className="d-flex flex-column p-3 text-white" style={{ width: '250px', background: '#20364F' }}>
        <div className="mb-5 px-2">
          <h4 className="text-white mb-1">ALUMNI</h4>
          <small style={{ color: '#D8C5AC' }}>CUCEI · Portal de egresados</small>
        </div>

        <small className="text-uppercase mb-3 px-2" style={{ color: '#D8C5AC' }}>Menú principal</small>

        <Link to="/egresado/dashboard" className="text-white text-decoration-none rounded p-3 mb-2" style={{ background: '#526A7E' }}>
          <i className="bi bi-grid me-2"></i> Inicio
        </Link>
        <a href="#vacantes" className="text-white text-decoration-none rounded p-3 mb-2">
          <i className="bi bi-briefcase me-2"></i> Buscar vacantes
        </a>
        <a href="#postulaciones" className="text-white text-decoration-none rounded p-3 mb-2">
          <i className="bi bi-file-earmark-text me-2"></i> Mis postulaciones
        </a>
        <a href="#perfil" className="text-white text-decoration-none rounded p-3 mb-2">
          <i className="bi bi-person me-2"></i> Mi perfil
        </a>
        <a href="#seguimiento" className="text-white text-decoration-none rounded p-3 mb-2">
          <i className="bi bi-clipboard-check me-2"></i> Seguimiento
        </a>

        <div className="mt-auto pt-4">
          <Link to="/login" className="text-white text-decoration-none p-3 d-block">
            <i className="bi bi-box-arrow-left me-2"></i> Cerrar sesión
          </Link>
        </div>
      </aside>

      <main className="flex-grow-1 p-4 p-lg-5" style={{ minWidth: 0 }}>
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-5">
          <div>
            <h3 className="mb-1">Panel de egresado</h3>
            <p className="text-secondary mb-0">Consulta tus oportunidades y actividad reciente.</p>
          </div>
          <div className="d-flex align-items-center gap-3">
            <div className="text-end">
              <strong className="d-block">Usuario egresado</strong>
              <small className="text-secondary">Cuenta de egresado</small>
            </div>
            <div className="rounded-circle d-flex align-items-center justify-content-center text-white"
              style={{ width: 44, height: 44, background: '#526A7E' }}>
              <i className="bi bi-person-fill fs-5"></i>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <h4>¡Bienvenido!</h4>
          <p className="text-secondary">Este es tu espacio para dar seguimiento a tu desarrollo profesional.</p>
        </div>

        <div className="row g-3 mb-5">
          {resumen.map((item) => (
            <div className="col-12 col-md-6 col-xl-4" key={item.titulo}>
              <div className="card h-100 shadow-sm">
                <div className="card-body p-4 d-flex justify-content-between align-items-center">
                  <div>
                    <p className="text-secondary mb-2">{item.titulo}</p>
                    <h2 className="mb-0">{item.cantidad}</h2>
                  </div>
                  <div className="rounded-3 d-flex align-items-center justify-content-center"
                    style={{ width: 52, height: 52, background: '#F0ECE4', color: item.color }}>
                    <i className={`bi ${item.icono} fs-3`}></i>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="row g-4">
          <div className="col-12 col-xl-7" id="postulaciones">
            <div className="card shadow-sm h-100">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="mb-0">Mis postulaciones recientes</h5>
                  <a href="#postulaciones" className="small text-decoration-none">Ver todas</a>
                </div>
                <div className="table-responsive">
                  <table className="table align-middle">
                    <thead>
                      <tr>
                        <th>Vacante</th>
                        <th>Empresa</th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Desarrollador junior</td>
                        <td>Empresa Demo</td>
                        <td><span className="badge text-bg-warning">En revisión</span></td>
                      </tr>
                      <tr>
                        <td>Analista de sistemas</td>
                        <td>Compañía Ejemplo</td>
                        <td><span className="badge text-bg-success">Aceptada</span></td>
                      </tr>
                      <tr>
                        <td>Soporte técnico</td>
                        <td>Empresa Prueba</td>
                        <td><span className="badge text-bg-secondary">Enviada</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <small className="text-secondary">Información de ejemplo para el diseño.</small>
              </div>
            </div>
          </div>

          <div className="col-12 col-xl-5" id="vacantes">
            <div className="card shadow-sm h-100">
              <div className="card-body p-4">
                <h5 className="mb-3">Oportunidades laborales</h5>
                <p className="text-secondary">Explora vacantes relacionadas con tu formación y encuentra nuevas oportunidades profesionales.</p>
                <div className="rounded-3 p-3 mb-3" style={{ background: '#F7F3EB' }}>
                  <i className="bi bi-briefcase fs-3" style={{ color: '#526A7E' }}></i>
                  <p className="fw-semibold mt-2 mb-1">Encuentra tu próxima oportunidad</p>
                  <small className="text-secondary">Próximamente podrás consultar las vacantes disponibles.</small>
                </div>
                <button className="btn btn-primary w-100" disabled>
                  Próximamente
                </button>
              </div>
            </div>
          </div>
        </div>

        <p className="text-secondary small mt-5 mb-0 text-center">
          ALUMNI · CUCEI · 2026
        </p>
      </main>
    </div>
  )
}

export default DashboardEgresadoPage
