
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

const vacantesEjemplo = [
  {
    id: 1,
    puesto: 'Desarrollador Frontend',
    empresa: 'Tech Solutions',
    descripcion: 'Desarrollo de interfaces web y mantenimiento de aplicaciones.',
    categoria: 'Tecnología',
    modalidad: 'Híbrido',
    tipoEmpleo: 'Tiempo completo',
    ubicacion: 'Guadalajara, Jalisco',
    sueldo: '18000',
    fecha: '01/12/2026',
    fechaLimite: '2026-12-20',
    estado: 'Activa',
  },
  {
    id: 2,
    puesto: 'Analista de datos',
    empresa: 'Data México',
    descripcion: 'Análisis de información, elaboración de reportes y manejo de bases de datos.',
    categoria: 'Tecnología',
    modalidad: 'Remoto',
    tipoEmpleo: 'Tiempo completo',
    ubicacion: 'México',
    sueldo: '16000',
    fecha: '28/11/2026',
    fechaLimite: '2026-12-18',
    estado: 'Activa',
  },
  {
    id: 3,
    puesto: 'Ingeniero de software',
    empresa: 'Innovatech',
    descripcion: 'Participación en proyectos de desarrollo y pruebas de software.',
    categoria: 'Ingeniería',
    modalidad: 'Presencial',
    tipoEmpleo: 'Tiempo completo',
    ubicacion: 'Zapopan, Jalisco',
    sueldo: '20000',
    fecha: '25/11/2026',
    fechaLimite: '2026-12-15',
    estado: 'Activa',
  },
  {
    id: 4,
    puesto: 'Diseñador UX/UI',
    empresa: 'Creativa Digital',
    descripcion: 'Diseño de experiencias digitales y prototipos de interfaces.',
    categoria: 'Diseño',
    modalidad: 'Híbrido',
    tipoEmpleo: 'Medio tiempo',
    ubicacion: 'Guadalajara, Jalisco',
    sueldo: '12000',
    fecha: '20/11/2026',
    fechaLimite: '2026-12-12',
    estado: 'Cerrada',
  },
]

function obtenerVacantes() {
  const guardadas = JSON.parse(localStorage.getItem('alumni_vacantes') || '[]')
  return [...vacantesEjemplo, ...guardadas]
}

function OportunidadesPage() {
  const [vacantes] = useState(obtenerVacantes)
  const [busqueda, setBusqueda] = useState('')
  const [modalidad, setModalidad] = useState('Todas')
  const [categoria, setCategoria] = useState('Todas')
  const [seleccionada, setSeleccionada] = useState(null)
  const [mensaje, setMensaje] = useState('')

  const postulaciones = JSON.parse(
    localStorage.getItem('alumni_postulaciones_egresado') || '[]'
  )

  const vacantesActivas = useMemo(() => {
    return vacantes.filter((vacante) => {
      const coincideBusqueda =
        vacante.puesto.toLowerCase().includes(busqueda.toLowerCase()) ||
        vacante.empresa.toLowerCase().includes(busqueda.toLowerCase()) ||
        (vacante.ubicacion || '').toLowerCase().includes(busqueda.toLowerCase())

      const coincideModalidad =
        modalidad === 'Todas' || vacante.modalidad === modalidad

      const coincideCategoria =
        categoria === 'Todas' || vacante.categoria === categoria

      return (
        vacante.estado === 'Activa' &&
        coincideBusqueda &&
        coincideModalidad &&
        coincideCategoria
      )
    })
  }, [vacantes, busqueda, modalidad, categoria])

  const yaEstaPostulado = (id) => {
    return postulaciones.some((p) => p.vacanteId === id)
  }

  const postularse = (vacante) => {
    if (yaEstaPostulado(vacante.id)) {
      setMensaje('Ya te has postulado a esta vacante.')
      return
    }

    const nuevaPostulacion = {
      id: Date.now(),
      vacanteId: vacante.id,
      vacante: vacante.puesto,
      empresa: vacante.empresa,
      fecha: new Date().toLocaleDateString('es-MX'),
      estado: 'Pendiente',
    }

    const actualizadas = [...postulaciones, nuevaPostulacion]

    localStorage.setItem(
      'alumni_postulaciones_egresado',
      JSON.stringify(actualizadas)
    )

    setMensaje('¡Tu postulación se registró correctamente!')
  }

  return (
    <div className="min-vh-100" style={{ background: '#F7F3EB' }}>
      <nav className="navbar px-4 py-3" style={{ background: '#20364F' }}>
        <div className="container-fluid">
          <Link to="/egresado/dashboard" className="navbar-brand text-white fw-semibold">
            <i className="bi bi-arrow-left me-2"></i>
            ALUMNI
          </Link>
          <span className="text-white">Oportunidades laborales</span>
        </div>
      </nav>

      <main className="container py-5">
        <div className="mb-4">
          <h3>Encuentra tu próxima oportunidad</h3>
          <p className="text-secondary">
            Explora las vacantes disponibles y encuentra una oportunidad acorde
            con tu perfil profesional.
          </p>
        </div>

        {mensaje && (
          <div className="alert alert-info alert-dismissible">
            {mensaje}
            <button
              type="button"
              className="btn-close"
              onClick={() => setMensaje('')}
            ></button>
          </div>
        )}

        <div className="card shadow-sm mb-4">
          <div className="card-body p-4">
            <div className="row g-3">
              <div className="col-12 col-md-4">
                <label className="form-label">Buscar oportunidades</label>
                <input
                  className="form-control"
                  placeholder="Puesto, empresa o ubicación..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>

              <div className="col-12 col-md-4">
                <label className="form-label">Modalidad</label>
                <select
                  className="form-select"
                  value={modalidad}
                  onChange={(e) => setModalidad(e.target.value)}
                >
                  <option value="Todas">Todas las modalidades</option>
                  <option value="Presencial">Presencial</option>
                  <option value="Híbrido">Híbrido</option>
                  <option value="Remoto">Remoto</option>
                </select>
              </div>

              <div className="col-12 col-md-4">
                <label className="form-label">Categoría</label>
                <select
                  className="form-select"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                >
                  <option value="Todas">Todas las categorías</option>
                  <option value="Tecnología">Tecnología</option>
                  <option value="Ingeniería">Ingeniería</option>
                  <option value="Administración">Administración</option>
                  <option value="Diseño">Diseño</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Otra">Otra</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="mb-0">Vacantes disponibles</h5>
          <span className="text-secondary small">
            {vacantesActivas.length} resultados
          </span>
        </div>

        <div className="row g-4">
          {vacantesActivas.map((vacante) => (
            <div className="col-12 col-lg-6" key={vacante.id}>
              <div className="card shadow-sm h-100">
                <div className="card-body p-4">
                  <div className="d-flex justify-content-between gap-2 mb-3">
                    <span className="badge text-bg-light border">
                      {vacante.categoria || 'Sin categoría'}
                    </span>
                    <span className="badge text-bg-success">Activa</span>
                  </div>

                  <h5>{vacante.puesto}</h5>
                  <p className="text-secondary mb-3">
                    <i className="bi bi-building me-2"></i>
                    {vacante.empresa}
                  </p>

                  <div className="d-flex flex-wrap gap-3 small text-secondary mb-3">
                    <span><i className="bi bi-geo-alt me-1"></i>{vacante.ubicacion || 'No especificada'}</span>
                    <span><i className="bi bi-laptop me-1"></i>{vacante.modalidad}</span>
                    <span><i className="bi bi-clock me-1"></i>{vacante.tipoEmpleo || 'No especificado'}</span>
                  </div>

                  <p className="text-secondary">
                    {vacante.descripcion || 'Consulta los detalles de esta oportunidad laboral.'}
                  </p>

                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-4">
                    <strong style={{ color: '#526A7E' }}>
                      {vacante.sueldo
                        ? `$${Number(vacante.sueldo).toLocaleString('es-MX')} MXN / mes`
                        : 'Sueldo no especificado'}
                    </strong>

                    <button
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => setSeleccionada(vacante)}
                    >
                      Ver detalles
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {vacantesActivas.length === 0 && (
            <div className="col-12">
              <div className="card shadow-sm">
                <div className="card-body text-center py-5">
                  <i className="bi bi-search fs-1 text-secondary"></i>
                  <h5 className="mt-3">No encontramos vacantes</h5>
                  <p className="text-secondary mb-0">
                    Intenta cambiar los filtros o el término de búsqueda.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {seleccionada && (
          <div
            className="modal d-block"
            tabIndex="-1"
            style={{ background: 'rgba(0,0,0,0.5)' }}
            onClick={() => setSeleccionada(null)}
          >
            <div
              className="modal-dialog modal-dialog-centered modal-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">{seleccionada.puesto}</h5>
                  <button
                    className="btn-close"
                    onClick={() => setSeleccionada(null)}
                  ></button>
                </div>

                <div className="modal-body">
                  <h6>{seleccionada.empresa}</h6>
                  <p className="text-secondary">{seleccionada.descripcion}</p>
                  <hr />
                  <p><strong>Categoría:</strong> {seleccionada.categoria || 'No especificada'}</p>
                  <p><strong>Modalidad:</strong> {seleccionada.modalidad}</p>
                  <p><strong>Tipo de empleo:</strong> {seleccionada.tipoEmpleo || 'No especificado'}</p>
                  <p><strong>Ubicación:</strong> {seleccionada.ubicacion || 'No especificada'}</p>
                  <p><strong>Sueldo mensual:</strong> {seleccionada.sueldo ? `$${Number(seleccionada.sueldo).toLocaleString('es-MX')} MXN` : 'No especificado'}</p>
                  <p><strong>Fecha límite:</strong> {seleccionada.fechaLimite || 'No especificada'}</p>
                </div>

                <div className="modal-footer">
                  <button
                    className="btn btn-outline-secondary"
                    onClick={() => setSeleccionada(null)}
                  >
                    Cerrar
                  </button>

                  <button
                    className="btn btn-primary"
                    disabled={yaEstaPostulado(seleccionada.id)}
                    onClick={() => postularse(seleccionada)}
                  >
                    {yaEstaPostulado(seleccionada.id)
                      ? 'Ya te postulaste'
                      : 'Postularme'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <p className="text-secondary small text-center mt-5">
          ALUMNI · CUCEI · 2026
        </p>
      </main>
    </div>
  )
}

export default OportunidadesPage
