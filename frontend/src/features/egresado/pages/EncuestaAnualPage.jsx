
import { useState } from 'react'
import { Link } from 'react-router-dom'

function EncuestaAnualPage() {
  const encuestaGuardada = JSON.parse(
    localStorage.getItem('alumni_encuesta_anual') || '{}'
  )

  const [encuesta, setEncuesta] = useState({
    situacion: encuestaGuardada.situacion || '',
    empresa: encuestaGuardada.empresa || '',
    puesto: encuestaGuardada.puesto || '',
    sueldo: encuestaGuardada.sueldo || '',
    tiempoEmpleo: encuestaGuardada.tiempoEmpleo || '',
    relacionCarrera: encuestaGuardada.relacionCarrera || '',
    comentarios: encuestaGuardada.comentarios || '',
  })

  const [mensaje, setMensaje] = useState('')

  const actualizarCampo = (e) => {
    setEncuesta({
      ...encuesta,
      [e.target.name]: e.target.value,
    })
  }

  const guardarEncuesta = (e) => {
    e.preventDefault()
    localStorage.setItem('alumni_encuesta_anual', JSON.stringify(encuesta))
    setMensaje('Tus respuestas se guardaron correctamente.')
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="fw-bold">Encuesta anual de egresados</h2>
          <p className="text-secondary mb-0">
            Comparte información sobre tu desarrollo profesional.
          </p>
        </div>
        <Link to="/egresado/dashboard" className="btn btn-outline-secondary">
          Volver al inicio
        </Link>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <form onSubmit={guardarEncuesta}>
            <h5 className="fw-bold mb-3">Situación laboral</h5>

            <div className="mb-3">
              <label className="form-label">¿Cuál es tu situación laboral actual?</label>
              <select
                className="form-select"
                name="situacion"
                value={encuesta.situacion}
                onChange={actualizarCampo}
                required
              >
                <option value="">Selecciona una opción</option>
                <option value="Trabajando">Actualmente estoy trabajando</option>
                <option value="Buscando empleo">Estoy buscando empleo</option>
                <option value="Estudiando">Estoy estudiando</option>
                <option value="Independiente">Trabajo por cuenta propia</option>
                <option value="Otro">Otra situación</option>
              </select>
            </div>

            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Empresa donde trabajas</label>
                <input
                  className="form-control"
                  name="empresa"
                  value={encuesta.empresa}
                  onChange={actualizarCampo}
                  placeholder="Nombre de la empresa"
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Puesto actual</label>
                <input
                  className="form-control"
                  name="puesto"
                  value={encuesta.puesto}
                  onChange={actualizarCampo}
                  placeholder="Ej. Desarrollador de software"
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Sueldo mensual aproximado (MXN)</label>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  name="sueldo"
                  value={encuesta.sueldo}
                  onChange={actualizarCampo}
                  placeholder="Ej. 15000"
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  ¿Cuánto tardaste en conseguir tu primer empleo?
                </label>
                <select
                  className="form-select"
                  name="tiempoEmpleo"
                  value={encuesta.tiempoEmpleo}
                  onChange={actualizarCampo}
                >
                  <option value="">Selecciona una opción</option>
                  <option value="Menos de 3 meses">Menos de 3 meses</option>
                  <option value="De 3 a 6 meses">De 3 a 6 meses</option>
                  <option value="De 6 a 12 meses">De 6 a 12 meses</option>
                  <option value="Más de un año">Más de un año</option>
                  <option value="Aún no consigo empleo">Aún no consigo empleo</option>
                </select>
              </div>
            </div>

            <hr className="my-4" />

            <h5 className="fw-bold mb-3">Relación con tu formación académica</h5>

            <div className="mb-3">
              <label className="form-label">
                ¿Tu empleo está relacionado con tu carrera?
              </label>
              <select
                className="form-select"
                name="relacionCarrera"
                value={encuesta.relacionCarrera}
                onChange={actualizarCampo}
              >
                <option value="">Selecciona una opción</option>
                <option value="Totalmente relacionado">Sí, totalmente relacionado</option>
                <option value="Parcialmente relacionado">Parcialmente relacionado</option>
                <option value="No relacionado">No está relacionado</option>
                <option value="No aplica">No aplica</option>
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">Comentarios adicionales</label>
              <textarea
                className="form-control"
                rows="4"
                name="comentarios"
                value={encuesta.comentarios}
                onChange={actualizarCampo}
                placeholder="Comparte algún comentario sobre tu experiencia profesional..."
              />
            </div>

            <button type="submit" className="btn btn-primary px-4">
              <i className="bi bi-save me-2"></i>
              Guardar respuestas
            </button>

            {mensaje && (
              <div className="alert alert-success mt-3 mb-0">
                {mensaje}
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}

export default EncuestaAnualPage
