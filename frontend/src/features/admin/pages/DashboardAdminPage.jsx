import { api, logout } from '../../../api'

import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'

const indicadores = [
  { titulo: 'Egresados registrados', campo: 'total_egresados', icono: 'bi-mortarboard', color: '#526A7E', ruta: '/admin/egresados' },
  { titulo: 'Empresas verificadas', campo: 'empresas_verificadas', icono: 'bi-building', color: '#68856F', ruta: '/admin/empresas' },
  { titulo: 'Vacantes publicadas', campo: 'vacantes_activas', icono: 'bi-briefcase', color: '#B58A4B', ruta: '/admin/vacantes' },
  { titulo: 'Postulaciones', campo: 'total_postulaciones', icono: 'bi-file-earmark-text', color: '#806A91', ruta: '/admin/postulaciones' },
]

const menu = [
  { nombre: 'Inicio', ruta: '/admin/dashboard', icono: 'bi-grid' },
  { nombre: 'Egresados', ruta: '/admin/egresados', icono: 'bi-mortarboard' },
  { nombre: 'Empresas', ruta: '/admin/empresas', icono: 'bi-building' },
  { nombre: 'Vacantes', ruta: '/admin/vacantes', icono: 'bi-briefcase' },
  { nombre: 'Postulaciones', ruta: '/admin/postulaciones', icono: 'bi-file-earmark-text' },
  { nombre: 'Seguimiento', ruta: '/admin/seguimiento', icono: 'bi-graph-up-arrow' },
  { nombre: 'Usuarios', ruta: '/admin/usuarios', icono: 'bi-people' },
  { nombre: 'Reportes', ruta: '/admin/reportes', icono: 'bi-bar-chart' },
  { nombre: 'Auditoría', ruta: '/admin/auditoria', icono: 'bi-journal-text' },
]

function DashboardAdminPage() {
  const location = useLocation()
  const [stats,setStats]=useState(null)
  const [error,setError]=useState('')
  useEffect(()=>{const c=new AbortController();api('/admin/dashboard',{signal:c.signal}).then(setStats).catch(e=>{if(e.name!=='AbortError')setError(e.message)});return ()=>c.abort()},[])
  const [menuAbierto, setMenuAbierto] = useState(false)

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
          <small style={{ color: '#D8C5AC' }}>CUCEI · Administración</small>
        </div>

        <small className="text-uppercase mb-3 px-2" style={{ color: '#D8C5AC' }}>
          Administración
        </small>

        {menu.map((item) => {
          const activo = location.pathname === item.ruta

          return (
            <Link
              key={item.ruta}
              to={item.ruta}
              onClick={() => setMenuAbierto(false)}
              className="text-white text-decoration-none rounded p-3 mb-2"
              style={{
                background: activo ? '#526A7E' : 'transparent',
                transition: 'background 0.2s',
              }}
            >
              <i className={`bi ${item.icono} me-2`}></i>
              {item.nombre}
            </Link>
          )
        })}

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

        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-5">
          <div>
            <h3 className="mb-1">Panel de administración</h3>
            <p className="text-secondary mb-0">
              Consulta y administra la información general de ALUMNI.
            </p>
          </div>

          <div className="d-flex align-items-center gap-3">
            <div className="text-end">
              <strong className="d-block">Administrador</strong>
              <small className="text-secondary">Panel administrativo</small>
            </div>

            <div
              className="rounded-circle d-flex align-items-center justify-content-center text-white"
              style={{ width: 44, height: 44, background: '#526A7E' }}
            >
              <i className="bi bi-person-gear fs-5"></i>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <h4>Resumen general</h4>
          {error && <div className="alert alert-danger">{error}</div>}
          <p className="text-secondary">
            Indicadores principales de la plataforma.
          </p>
        </div>

        <div className="row g-3 mb-5">
          {indicadores.map((item) => (
            <div className="col-12 col-sm-6 col-xl-3" key={item.titulo}>
              <Link to={item.ruta} className="text-decoration-none text-dark">
                <div className="card h-100 shadow-sm border-0">
                  <div className="card-body p-4">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span className="text-secondary">{item.titulo}</span>
                      <i
                        className={`bi ${item.icono} fs-3`}
                        style={{ color: item.color }}
                      ></i>
                    </div>
                    <h2 className="mb-0">{stats?.[item.campo] ?? '—'}</h2>
                    <small className="text-primary">Ver módulo →</small>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>

        <div className="row g-4">
          <div className="col-12 col-xl-7">
            <div className="card shadow-sm border-0 h-100">
              <div className="card-body p-4">
                <h5 className="mb-3">Actividad reciente</h5>

                <div className="d-flex gap-3 align-items-start border-bottom py-3">
                  <i className="bi bi-person-plus fs-4" style={{ color: '#526A7E' }}></i>
                  <div>
                    <strong className="d-block">Nuevo egresado registrado</strong>
                    <small className="text-secondary">Se agregó una cuenta de egresado.</small>
                  </div>
                </div>

                <div className="d-flex gap-3 align-items-start border-bottom py-3">
                  <i className="bi bi-building-add fs-4" style={{ color: '#68856F' }}></i>
                  <div>
                    <strong className="d-block">Nueva empresa registrada</strong>
                    <small className="text-secondary">Se agregó una empresa al catálogo.</small>
                  </div>
                </div>

                <div className="d-flex gap-3 align-items-start py-3">
                  <i className="bi bi-briefcase fs-4" style={{ color: '#B58A4B' }}></i>
                  <div>
                    <strong className="d-block">Nueva vacante publicada</strong>
                    <small className="text-secondary">Se agregó una oportunidad laboral.</small>
                  </div>
                </div>

                <small className="text-secondary">
                  Actividad de ejemplo para el diseño del panel.
                </small>
              </div>
            </div>
          </div>

          <div className="col-12 col-xl-5">
            <div className="card shadow-sm border-0 h-100">
              <div className="card-body p-4">
                <h5 className="mb-3">Accesos rápidos</h5>

                <div className="d-grid gap-3">
                  {menu.slice(1).map((item) => (
                    <Link
                      key={item.ruta}
                      to={item.ruta}
                      className="btn btn-outline-primary text-start p-3"
                    >
                      <i className={`bi ${item.icono} me-2`}></i>
                      {item.nombre}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card shadow-sm border-0 mt-4">
          <div className="card-body p-4">
            <h5>Estado de la plataforma</h5>
            <p className="text-secondary mb-0">
              Desde este panel podrás supervisar los registros, publicaciones y
              actividad de los usuarios. Los indicadores se consultan desde PostgreSQL. La actividad reciente es ilustrativa.
            </p>
          </div>
        </div>

        <p className="text-secondary small mt-5 mb-0 text-center">
          ALUMNI · CUCEI · 2026
        </p>
      </main>
    </div>
  )
}

export default DashboardAdminPage
