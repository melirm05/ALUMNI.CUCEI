import { logout } from '../../../api'

import { useState } from 'react'
import { Link } from 'react-router-dom'

const indicadores = [
  { titulo: 'Vacantes publicadas', cantidad: '06', icono: 'bi-briefcase', color: '#526A7E' },
  { titulo: 'Postulaciones recibidas', cantidad: '24', icono: 'bi-people', color: '#68856F' },
  { titulo: 'Candidatos en revisión', cantidad: '08', icono: 'bi-hourglass-split', color: '#B58A4B' },
]

function DashboardEmpresaPage() {
  const [menuAbierto, setMenuAbierto] = useState(false)
  const menu = [
    { texto: 'Inicio', icono: 'bi-grid', destino: '#inicio' },
    { texto: 'Mis vacantes', icono: 'bi-briefcase', destino: '#vacantes' },
    { texto: 'Postulaciones', icono: 'bi-people', destino: '#postulaciones' },
    { texto: 'Candidatos', icono: 'bi-person-lines-fill', destino: '#candidatos' },
    { texto: 'Perfil de empresa', icono: 'bi-building', destino: '#perfil' },
  ]

  return (
    <div className="d-flex min-vh-100" style={{ background: '#F7F3EB' }}>
      {menuAbierto && (
        <div
          className="alumni-backdrop d-lg-none"
          onClick={() => setMenuAbierto(false)}
        ></div>
      )}

      <aside
        className={`alumni-sidebar d-flex flex-column p-3 text-white flex-shrink-0 ${menuAbierto ? 'abierto' : ''}`}
      >
        <div className="mb-5 px-2">
          <h4 className="text-white mb-1">ALUMNI</h4>
          <small style={{ color: '#D8C5AC' }}>CUCEI · Portal de empresas</small>
        </div>

        <small className="text-uppercase mb-3 px-2" style={{ color: '#D8C5AC' }}>
          Menú principal
        </small>

        {menu.map((item, index) => (
          <a
            key={item.texto}
            href={item.destino}
            onClick={() => setMenuAbierto(false)}
            className="text-white text-decoration-none rounded p-3 mb-2"
            style={{ background: index === 0 ? '#526A7E' : 'transparent' }}
          >
            <i className={`bi ${item.icono} me-2`}></i>
            {item.texto}
          </a>
        ))}

        <div className="mt-auto pt-4">
          <button type="button" onClick={logout} className="btn text-white text-start w-100 p-3">
            <i className="bi bi-box-arrow-left me-2"></i>
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="flex-grow-1 p-3 p-md-4 p-lg-5" style={{ minWidth: 0 }}>
        <div className="d-lg-none d-flex align-items-center gap-3 mb-4">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setMenuAbierto(true)}
            aria-label="Abrir menú"
          >
            <i className="bi bi-list fs-5"></i>
          </button>
          <strong>ALUMNI</strong>
        </div>

        <section id="inicio">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-5">
            <div>
              <h3 className="mb-1">Panel de empresa</h3>
              <p className="text-secondary mb-0">
                Administra tus oportunidades y conoce a tus candidatos.
              </p>
            </div>

            <div className="d-flex align-items-center gap-3">
              <div className="text-end">
                <strong className="d-block">Empresa Demo</strong>
                <small className="text-secondary">Cuenta empresarial</small>
              </div>
              <div
                className="rounded-circle d-flex align-items-center justify-content-center text-white"
                style={{ width: 44, height: 44, background: '#526A7E' }}
              >
                <i className="bi bi-building fs-5"></i>
              </div>
            </div>
          </div>

          <div className="mb-4">
            <h4>¡Bienvenido!</h4>
            <p className="text-secondary">
              Desde aquí puedes administrar tus vacantes y revisar las postulaciones.
            </p>
          </div>

          <div className="row g-3 mb-5">
            {indicadores.map((item) => (
              <div className="col-12 col-md-6 col-xl-4" key={item.titulo}>
                <div className="card h-100 shadow-sm">
                  <div className="card-body p-4 d-flex justify-content-between align-items-center">
                    <div>
                      <p className="text-secondary mb-2">{item.titulo}</p>
                      <h2 className="mb-0">{item.cantidad}</h2>
                    </div>
                    <div
                      className="rounded-3 d-flex align-items-center justify-content-center"
                      style={{
                        width: 52,
                        height: 52,
                        background: '#F0ECE4',
                        color: item.color,
                      }}
                    >
                      <i className={`bi ${item.icono} fs-3`}></i>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="row g-4">
          <section className="col-12 col-xl-7" id="vacantes">
            <div className="card shadow-sm h-100">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                  <h5 className="mb-0">Mis vacantes recientes</h5>
                  <Link to="/admin/vacantes/nueva" className="btn btn-primary btn-sm">
                    <i className="bi bi-plus-lg me-1"></i>
                    Nueva vacante
                  </Link>
                </div>

                <div className="table-responsive">
                  <table className="table align-middle">
                    <thead>
                      <tr>
                        <th>Vacante</th>
                        <th>Postulaciones</th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Desarrollador web</td>
                        <td>12</td>
                        <td><span className="badge text-bg-success">Publicada</span></td>
                      </tr>
                      <tr>
                        <td>Analista de datos</td>
                        <td>08</td>
                        <td><span className="badge text-bg-success">Publicada</span></td>
                      </tr>
                      <tr>
                        <td>Auxiliar de sistemas</td>
                        <td>04</td>
                        <td><span className="badge text-bg-warning">En revisión</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <small className="text-secondary">
                  Datos ficticios para el diseño del panel.
                </small>
              </div>
            </div>
          </section>

          <section className="col-12 col-xl-5" id="postulaciones">
            <div className="card shadow-sm h-100">
              <div className="card-body p-4">
                <h5 className="mb-3">Actividad reciente</h5>

                <div className="d-flex gap-3 mb-4">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center"
                    style={{ width: 42, height: 42, background: '#F0ECE4', color: '#526A7E' }}
                  >
                    <i className="bi bi-person"></i>
                  </div>
                  <div>
                    <strong className="d-block">Nueva postulación</strong>
                    <small className="text-secondary">
                      Un candidato se postuló a Desarrollador web.
                    </small>
                  </div>
                </div>

                <div className="d-flex gap-3 mb-4">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center"
                    style={{ width: 42, height: 42, background: '#F0ECE4', color: '#526A7E' }}
                  >
                    <i className="bi bi-file-earmark-check"></i>
                  </div>
                  <div>
                    <strong className="d-block">Vacante publicada</strong>
                    <small className="text-secondary">
                      Analista de datos está disponible.
                    </small>
                  </div>
                </div>

                <div className="rounded-3 p-3" style={{ background: '#F7F3EB' }}>
                  <h6 className="mb-1">Mantén tus vacantes actualizadas</h6>
                  <small className="text-secondary">
                    Revisa periódicamente tus publicaciones y el estado de tus candidatos.
                  </small>
                </div>
              </div>
            </div>
          </section>

          <section className="col-12 col-xl-6" id="candidatos">
            <div className="card shadow-sm h-100">
              <div className="card-body p-4">
                <h5 className="mb-3">Candidatos</h5>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center"
                    style={{ width: 45, height: 45, background: '#F0ECE4', color: '#526A7E' }}
                  >
                    <i className="bi bi-people fs-4"></i>
                  </div>
                  <div>
                    <strong>Consulta a tus postulantes</strong>
                    <p className="text-secondary small mb-0">
                      Revisa los perfiles de las personas interesadas en tus vacantes.
                    </p>
                  </div>
                </div>
                <hr />
                <p className="text-secondary mb-0">
                  Próximamente podrás consultar información académica y profesional
                  de los candidatos.
                </p>
                <span className="badge text-bg-secondary mt-3">Módulo en desarrollo</span>
              </div>
            </div>
          </section>

          <section className="col-12 col-xl-6" id="perfil">
            <div className="card shadow-sm h-100">
              <div className="card-body p-4">
                <h5 className="mb-3">Perfil de empresa</h5>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center text-white"
                    style={{ width: 55, height: 55, background: '#526A7E' }}
                  >
                    <i className="bi bi-building fs-3"></i>
                  </div>
                  <div>
                    <strong>Empresa Demo</strong>
                    <p className="text-secondary small mb-0">Cuenta empresarial</p>
                  </div>
                </div>
                <hr />
                <p className="mb-2"><strong>Correo:</strong> contacto@empresa.com</p>
                <p className="mb-2"><strong>Industria:</strong> Tecnología</p>
                <p className="mb-0"><strong>Ubicación:</strong> Guadalajara, Jalisco</p>
                <small className="text-secondary d-block mt-3">
                  Datos ilustrativos. El perfil se conectará posteriormente.
                </small>
              </div>
            </div>
          </section>
        </div>

        <p className="text-secondary small mt-5 mb-0 text-center">
          ALUMNI · CUCEI · 2026
        </p>
      </main>
    </div>
  )
}

export default DashboardEmpresaPage
