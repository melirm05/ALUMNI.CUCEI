
import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function MisPostulacionesPage() {
  const [postulaciones, setPostulaciones] = useState(() => {
    return JSON.parse(localStorage.getItem('alumni_postulaciones_egresado') || '[]')
  })

  const retirar = (id) => {
    const actualizadas = postulaciones.filter(p => p.vacanteId !== id)
    setPostulaciones(actualizadas)
    localStorage.setItem('alumni_postulaciones_egresado', JSON.stringify(actualizadas))
  }

  return (
    <div className="container py-4">
      <h2 className="mb-2">Mis postulaciones</h2>
      <p className="text-muted">Consulta el estado de tus postulaciones.</p>

      <div className="mb-4">
        <Link to="/egresado/oportunidades" className="btn btn-primary">
          Buscar vacantes
        </Link>
      </div>

      {postulaciones.length === 0 ? (
        <div className="card p-5 text-center">
          <h5>Aún no tienes postulaciones</h5>
          <p className="text-muted">Cuando te postules a una vacante aparecerá aquí.</p>
        </div>
      ) : (
        <div className="row g-3">
          {postulaciones.map(p => (
            <div className="col-12" key={p.vacanteId}>
              <div className="card p-3">
                <h5>{p.puesto || 'Vacante'}</h5>
                <p className="text-muted">{p.empresa || 'Empresa'}</p>
                <span className="badge bg-success mb-3">Postulación enviada</span>
                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => retirar(p.vacanteId)}
                >
                  Retirar postulación
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
