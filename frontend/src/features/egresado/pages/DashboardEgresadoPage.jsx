import { logout } from '../../../api'

import { useEffect, useState } from 'react'
import { listaPortal, perfilPortal } from '../portal'
import { Link } from 'react-router-dom'

function DashboardEgresadoPage() {
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [perfil,setPerfil] = useState(null)
  const [postulaciones,setPostulaciones] = useState(null)
  const [error,setError] = useState('')
  useEffect(()=>{
    const ctrl=new AbortController()
    Promise.all([perfilPortal(ctrl.signal),listaPortal('postulaciones',ctrl.signal)])
      .then(([p,ps])=>{setPerfil(p);setPostulaciones(ps)})
      .catch(e=>{if(e.name!=='AbortError')setError(e.message)})
    return ()=>ctrl.abort()
  },[])
  const nombre=perfil?`${perfil.personal.nombres} ${perfil.personal.apellidos}`:'Usuario egresado'
  const encuesta=perfil?.ultima_encuesta
  const resumen=[
    {titulo:'Postulaciones registradas',cantidad:postulaciones?.length??'—',icono:'bi-send',color:'#526A7E'},
    {titulo:'En revisión',cantidad:postulaciones?.filter(p=>p.estado==='en_revision').length??'—',icono:'bi-hourglass-split',color:'#B58A4B'},
    {titulo:'Postulaciones activas',cantidad:postulaciones?.filter(p=>!p.es_final&&p.estado!=='retirada').length??'—',icono:'bi-clipboard-check',color:'#68856F'},
  ]
  const menu = [
    { texto: 'Inicio', icono: 'bi-grid', destino: '#inicio' },
    { texto: 'Buscar vacantes', icono: 'bi-briefcase', destino: '/egresado/oportunidades' },
    { texto: 'Mis postulaciones', icono: 'bi-file-earmark-text', destino: '/egresado/postulaciones' },
    { texto: 'Mi perfil', icono: 'bi-person', destino: '/egresado/perfil' },
    { texto: 'Seguimiento', icono: 'bi-clipboard-check', destino: '#seguimiento' },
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
          <small style={{ color: '#D8C5AC' }}>CUCEI · Portal de egresados</small>
        </div>

        <small className="text-uppercase mb-3 px-2" style={{ color: '#D8C5AC' }}>
          Menú principal
        </small>

        {menu.map((item, index) => (
          item.destino.startsWith('/') ? (
            <Link
              key={item.texto}
              to={item.destino}
              onClick={() => setMenuAbierto(false)}
              className="text-white text-decoration-none rounded p-3 mb-2"
            >
              <i className={`bi ${item.icono} me-2`}></i>
              {item.texto}
            </Link>
          ) : (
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
          )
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
              <h3 className="mb-1">Panel de egresado</h3>
              <p className="text-secondary mb-0">
                Consulta tus oportunidades y actividad reciente.
              </p>
            </div>

            <div className="d-flex align-items-center gap-3">
              <div className="text-end">
                <strong className="d-block">{nombre}</strong>
                <small className="text-secondary">Cuenta de egresado</small>
              </div>
              <div
                className="rounded-circle d-flex align-items-center justify-content-center text-white"
                style={{ width: 44, height: 44, background: '#526A7E' }}
              >
                <i className="bi bi-person-fill fs-5"></i>
              </div>
            </div>
          </div>

          <div className="mb-4">
            <h4>¡Bienvenido{perfil?`, ${perfil.personal.nombres}`:''}!</h4>
            {error&&<div className="alert alert-danger" role="alert">{error}</div>}
            {!perfil&&!error&&<p className="text-secondary">Cargando tus datos…</p>}
            <p className="text-secondary">
              Este es tu espacio para dar seguimiento a tu desarrollo profesional.
            </p>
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
          <section className="col-12 col-xl-7" id="postulaciones">
            <div className="card shadow-sm h-100">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="mb-0">Mis postulaciones recientes</h5>
                  <Link to="/egresado/postulaciones" className="small text-decoration-none">
                    Ver todas
                  </Link>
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
                      {(postulaciones||[]).slice(0,5).map(p=><tr key={p.id_postulacion}><td>{p.puesto}</td><td>{p.empresa}</td><td><span className="badge text-bg-secondary">{p.nombre_estado||p.estado}</span></td></tr>)}
                      {postulaciones?.length===0&&<tr><td colSpan="3" className="text-secondary">Aún no tienes postulaciones.</td></tr>}
                    </tbody>
                  </table>
                </div>

                <small className="text-secondary">
                  Datos de PostgreSQL mediante FastAPI.
                </small>
              </div>
            </div>
          </section>

          <section className="col-12 col-xl-5" id="vacantes">
            <div className="card shadow-sm h-100">
              <div className="card-body p-4">
                <h5 className="mb-3">Oportunidades laborales</h5>
                <p className="text-secondary">
                  Explora vacantes relacionadas con tu formación y encuentra nuevas
                  oportunidades profesionales.
                </p>

                <div className="rounded-3 p-3 mb-3" style={{ background: '#F7F3EB' }}>
                  <i className="bi bi-briefcase fs-3" style={{ color: '#526A7E' }}></i>
                  <p className="fw-semibold mt-2 mb-1">
                    Encuentra tu próxima oportunidad
                  </p>
                  <small className="text-secondary">
                    Consulta vacantes, conoce sus requisitos y postúlate a las que te interesen.
                  </small>
                </div>

                <Link to="/egresado/oportunidades" className="btn btn-primary w-100">
                  <i className="bi bi-search me-2"></i>
                  Explorar vacantes
                </Link>
              </div>
            </div>
          </section>

          <section className="col-12 col-xl-6" id="perfil">
            <div className="card shadow-sm h-100">
              <div className="card-body p-4">
                <h5 className="mb-3">Mi perfil</h5>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center text-white"
                    style={{ width: 55, height: 55, background: '#526A7E' }}
                  >
                    <i className="bi bi-person-fill fs-3"></i>
                  </div>
                  <div>
                    <strong>{nombre}</strong>
                    <p className="text-secondary small mb-0">Información de tu cuenta</p>
                  </div>
                </div>
                <hr />
                <p className="mb-2"><strong>Correo:</strong> {perfil?.personal.correo||'—'}</p>
                <p className="mb-2"><strong>Carrera:</strong> {perfil?.carreras.map(c=>c.carrera).join(' · ')||'—'}</p>
                <p className="mb-0"><strong>Generación:</strong> {perfil?.carreras.map(c=>`${c.anio_inicio}–${c.anio_graduacion??'sin egreso'}`).join(' · ')||'—'}</p>

                <Link
                  to="/egresado/perfil"
                  className="btn btn-outline-primary w-100 mt-3"
                >
                  <i className="bi bi-pencil-square me-2"></i>
                  Editar mi perfil
                </Link>
              </div>
            </div>
          </section>

          <section className="col-12 col-xl-6" id="seguimiento">
            <div className="card shadow-sm h-100">
              <div className="card-body p-4">
                <h5 className="mb-3">Seguimiento profesional</h5>
                <div className="rounded-3 p-3 mb-3" style={{ background: '#F7F3EB' }}>
                  <div className="d-flex justify-content-between align-items-center">
                    <strong>Situación laboral</strong>
                    <span className="badge text-bg-info">{encuesta?(encuesta.tiene_empleo?'Con empleo':'Sin empleo'):'Sin datos'}</span>
                  </div>
                  <p className="text-secondary small mb-0 mt-2">
                    {encuesta?`Última encuesta registrada: ${encuesta.anio}. No necesariamente refleja la situación actual.`:'No hay una encuesta laboral registrada para esta cuenta.'}
                  </p>
                </div>
                <p className="text-secondary mb-0">
                  Consulta de seguimiento disponible. La captura de nuevas encuestas aún está pendiente de integración.
                </p>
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

export default DashboardEgresadoPage
