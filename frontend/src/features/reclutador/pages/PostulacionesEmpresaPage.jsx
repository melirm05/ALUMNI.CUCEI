
import {useEffect, useState} from 'react'
import {Link} from 'react-router-dom'
import {api} from '../../../api'

const transitions = {
  postulada: ['en_revision', 'rechazada'],
  en_revision: ['entrevista', 'oferta', 'rechazada'],
  entrevista: ['oferta', 'rechazada'],
  oferta: ['contratado', 'rechazada']
}

const labels = {
  postulada: 'Postulada',
  en_revision: 'En revisión',
  entrevista: 'Entrevista',
  oferta: 'Oferta',
  contratado: 'Contratado',
  rechazada: 'Rechazada',
  retirada: 'Retirada'
}

const sections = {
  skills: 'Habilidades',
  education: 'Formación académica',
  experience: 'Experiencia laboral',
  languages: 'Idiomas',
  certifications: 'Certificaciones',
  projects: 'Proyectos'
}

const fieldLabels = {
  name: 'Nombre',
  title: 'Título',
  level: 'Nivel',
  category: 'Categoría',
  years_experience: 'Años de experiencia',
  institution: 'Institución',
  university: 'Universidad',
  school: 'Escuela',
  degree: 'Grado académico',
  field: 'Área de estudio',
  field_of_study: 'Área de estudio',
  company: 'Empresa',
  company_name: 'Empresa',
  position: 'Puesto',
  job_title: 'Puesto',
  location: 'Ubicación',
  description: 'Descripción',
  start_date: 'Fecha de inicio',
  end_date: 'Fecha de finalización',
  language: 'Idioma',
  proficiency: 'Dominio',
  issuer: 'Institución emisora',
  issuing_organization: 'Organización emisora',
  issue_date: 'Fecha de emisión',
  expiration_date: 'Fecha de vencimiento',
  credential_id: 'Identificador de credencial',
  credential_url: 'Enlace de credencial',
  url: 'Enlace',
  technologies: 'Tecnologías',
  responsibilities: 'Responsabilidades',
  achievements: 'Logros',
  current: 'Actualmente',
  is_current: 'Actualmente'
}

function fieldLabel(key) {
  return fieldLabels[key] ||
    key.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase())
}

function present(value) {
  return value !== null &&
    value !== undefined &&
    value !== '' &&
    (!Array.isArray(value) || value.length > 0)
}

function CVValue({value}) {
  if (!present(value)) return <span>No especificado</span>

  if (Array.isArray(value)) {
    return (
      <ul className="mb-0 ps-3">
        {value.map((item, index) => (
          <li key={index}>
            <CVValue value={item}/>
          </li>
        ))}
      </ul>
    )
  }

  if (typeof value === 'object') {
    return (
      <div className="ps-2">
        {Object.entries(value).filter(([, v]) => present(v)).map(([k, v]) => (
          <div key={k} className="mb-1">
            <strong>{fieldLabel(k)}: </strong>
            <CVValue value={v}/>
          </div>
        ))}
      </div>
    )
  }

  if (typeof value === 'boolean') {
    return <span>{value ? 'Sí' : 'No'}</span>
  }

  if (typeof value === 'string') {
    if (/^https?:\/\//i.test(value)) {
      return (
        <a href={value} target="_blank" rel="noopener noreferrer">
          Abrir enlace ↗
        </a>
      )
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [year, month, day] = value.split('-')
      return <span>{day}/{month}/{year}</span>
    }
  }

  return <span>{String(value)}</span>
}

function CVItem({item}) {
  if (typeof item !== 'object' || item === null || Array.isArray(item)) {
    return (
      <div className="border rounded p-3 bg-light">
        <CVValue value={item}/>
      </div>
    )
  }

  const titleKey = [
    'title', 'name', 'position', 'job_title',
    'degree', 'language', 'institution'
  ].find(k => typeof item[k] === 'string' && item[k].trim())

  return (
    <div className="border rounded p-3 bg-light h-100">
      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
        <strong style={{color: '#20364F'}}>
          {titleKey ? item[titleKey] : 'Información profesional'}
        </strong>

        {typeof item.level === 'string' && item.level && (
          <span className="badge text-bg-secondary text-capitalize">
            {item.level}
          </span>
        )}
      </div>

      {Object.entries(item)
        .filter(([key, value]) =>
          key !== titleKey &&
          !(key === 'level' && typeof value === 'string') &&
          key !== '_id' &&
          present(value)
        )
        .map(([key, value]) => (
          <div key={key} className="small mb-2">
            <strong>{fieldLabel(key)}: </strong>
            <CVValue value={value}/>
          </div>
        ))}
    </div>
  )
}

function Curriculum({cv, onClose}) {
  return (
    <section className="card p-4 shadow-sm mt-4">
      <div className="d-flex justify-content-between align-items-start gap-3">
        <div>
          <small className="text-secondary">
            Currículum profesional
          </small>
          <h4 className="mt-1" style={{color: '#20364F'}}>
            {cv.first_name} {cv.last_name}
          </h4>
        </div>

        <button
          className="btn btn-outline-secondary"
          onClick={onClose}
        >
          Cerrar
        </button>
      </div>

      <hr/>

      <h6>Resumen profesional</h6>
      <p className="text-secondary" style={{whiteSpace: 'pre-wrap'}}>
        {cv.summary || 'Sin resumen profesional registrado.'}
      </p>

      {Object.entries(sections).map(([key, label]) => (
        <div key={key} className="mt-3">
          <h5 className="border-bottom pb-2 mb-3"
              style={{color: '#20364F'}}>
            {label}
          </h5>

          {Array.isArray(cv[key]) && cv[key].length > 0 ? (
            <div className="row g-3">
              {cv[key].map((item, index) => (
                <div
                  key={index}
                  className={key === 'skills' || key === 'languages'
                    ? 'col-12 col-md-6'
                    : 'col-12'}
                >
                  <CVItem item={item}/>
                </div>
              ))}
            </div>
          ) : (
            <p className="small text-secondary">
              Sin información registrada.
            </p>
          )}
        </div>
      ))}
    </section>
  )
}

export default function PostulacionesEmpresaPage() {
  const [rows, setRows] = useState([])
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('')
  const [cv, setCv] = useState(null)
  const [cvError, setCvError] = useState('')
  const [selected, setSelected] = useState(null)
  const [next, setNext] = useState('')
  const [motivo, setMotivo] = useState('')

  useEffect(() => {
    const c = new AbortController()

    api('/portal-empresa/postulaciones', {signal: c.signal})
      .then(setRows)
      .catch(e => {
        if (e.name !== 'AbortError') setError(e.message)
      })
      .finally(() => {
        if (!c.signal.aborted) setBusy(false)
      })

    return () => c.abort()
  }, [])

  async function change(e) {
    e.preventDefault()
    setBusy(true)
    setError('')

    try {
      const row = await api(
        `/portal-empresa/postulaciones/${selected.id_postulacion}/estado`,
        {
          method: 'PATCH',
          body: {
            estado: next,
            motivo: motivo || null
          }
        }
      )

      setRows(old => old.map(p =>
        p.id_postulacion === row.id_postulacion
          ? {
              ...p,
              ...row,
              es_final: ['contratado', 'rechazada', 'retirada'].includes(row.estado)
            }
          : p
      ))

      setSelected(null)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  async function view(p) {
    setBusy(true)
    setCv(null)
    setCvError('')

    try {
      setCv(await api(
        `/portal-empresa/postulaciones/${p.id_postulacion}/cv`
      ))
    } catch (e) {
      setCvError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-vh-100" style={{background: '#F7F3EB'}}>
      <nav className="navbar px-4 py-3" style={{background: '#20364F'}}>
        <Link className="navbar-brand text-white" to="/empresa/dashboard">
          ← ALUMNI
        </Link>
      </nav>

      <main className="container py-4">
        <h3>Postulaciones y candidatos</h3>

        <p className="text-secondary">
          Registros de tu empresa en PostgreSQL. Currículums de MongoDB.
        </p>

        {error && <div className="alert alert-danger">{error}</div>}

        <div className="card p-3 shadow-sm mb-3">
          <label>
            Buscar por candidato o puesto
            <input
              className="form-control"
              value={filter}
              onChange={e => setFilter(e.target.value)}
            />
          </label>
        </div>

        {busy && <p>Cargando…</p>}

        <div className="card p-3 shadow-sm table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Candidato</th>
                <th>Vacante</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {rows
                .filter(p =>
                  `${p.candidato} ${p.puesto}`
                    .toLowerCase()
                    .includes(filter.toLowerCase())
                )
                .map(p => (
                  <tr key={p.id_postulacion}>
                    <td>{p.candidato}</td>
                    <td>{p.puesto}</td>
                    <td>{labels[p.estado] || p.nombre_estado}</td>

                    <td>
                      <button
                        disabled={busy}
                        className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => view(p)}
                      >
                        Ver CV
                      </button>

                      {!p.es_final && transitions[p.estado]?.length > 0 && (
                        <button
                          disabled={busy}
                          className="btn btn-sm btn-primary"
                          onClick={() => {
                            setSelected(p)
                            setNext(transitions[p.estado][0])
                            setMotivo('')
                          }}
                        >
                          Cambiar estado
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>

          {!busy && !rows.length && <p>No hay postulaciones.</p>}
        </div>

        {selected && (
          <form onSubmit={change} className="card p-4 shadow-sm mt-3">
            <h5>Actualizar: {selected.candidato}</h5>

            <label>
              Nuevo estado
              <select
                className="form-select"
                value={next}
                onChange={e => setNext(e.target.value)}
              >
                {transitions[selected.estado].map(s => (
                  <option key={s} value={s}>{labels[s]}</option>
                ))}
              </select>
            </label>

            <label className="mt-3">
              Motivo (opcional)
              <input
                className="form-control"
                maxLength={255}
                value={motivo}
                onChange={e => setMotivo(e.target.value)}
              />
            </label>

            <div className="mt-3 d-flex gap-2">
              <button disabled={busy} className="btn btn-primary">
                Guardar estado
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setSelected(null)}
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        {cvError && (
          <div className="alert alert-warning mt-3">{cvError}</div>
        )}

        {cv && <Curriculum cv={cv} onClose={() => setCv(null)}/>}
      </main>
    </div>
  )
}
