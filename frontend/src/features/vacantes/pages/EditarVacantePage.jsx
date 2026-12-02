import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

function EditarVacantePage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [vacante] = useState(() => {
    const guardadas = JSON.parse(localStorage.getItem('alumni_vacantes') || '[]')
    return guardadas.find((v) => String(v.id) === id)
  })

  const [form, setForm] = useState(() => ({
    puesto: vacante?.puesto || '',
    empresa: vacante?.empresa || '',
    descripcion: vacante?.descripcion || '',
    categoria: vacante?.categoria || '',
    modalidad: vacante?.modalidad || 'Presencial',
    tipoEmpleo: vacante?.tipoEmpleo || 'Tiempo completo',
    ubicacion: vacante?.ubicacion || '',
    sueldo: vacante?.sueldo || '',
    fechaLimite: vacante?.fechaLimite || '',
  }))

  const [error, setError] = useState('')

  if (!vacante) {
    return (
      <main className="container py-5">
        <div className="alert alert-warning">No se encontró la vacante.</div>
        <Link to="/admin/vacantes" className="btn btn-primary">Volver al listado</Link>
      </main>
    )
  }

  const manejarCambio = (e) => {
    const { name, value } = e.target
    setForm((actual) => ({ ...actual, [name]: value }))
  }

  const guardarCambios = (e) => {
    e.preventDefault()

    if (
      !form.puesto.trim() ||
      !form.empresa.trim() ||
      !form.descripcion.trim() ||
      !form.categoria ||
      !form.ubicacion.trim() ||
      !form.fechaLimite
    ) {
      setError('Completa todos los campos obligatorios.')
      return
    }

    const guardadas = JSON.parse(localStorage.getItem('alumni_vacantes') || '[]')

    const actualizadas = guardadas.map((v) =>
      String(v.id) === id ? { ...v, ...form } : v
    )

    localStorage.setItem('alumni_vacantes', JSON.stringify(actualizadas))
    navigate('/admin/vacantes')
  }

  return (
    <div className="min-vh-100" style={{ background: '#F7F3EB' }}>
      <nav className="navbar px-4 py-3" style={{ background: '#20364F' }}>
        <div className="container-fluid">
          <Link to="/admin/vacantes" className="navbar-brand text-white fw-semibold">
            <i className="bi bi-arrow-left me-2"></i> ALUMNI
          </Link>
          <span className="text-white">Editar vacante</span>
        </div>
      </nav>

      <main className="container py-5">
        <div className="mb-4">
          <h3>Editar vacante</h3>
          <p className="text-secondary">Modifica la información de la oportunidad laboral.</p>
        </div>

        <div className="card shadow-sm">
          <div className="card-body p-4 p-lg-5">
            {error && <div className="alert alert-danger">{error}</div>}

            <form onSubmit={guardarCambios}>
              <h5 className="mb-3">Información general</h5>

              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="form-label">Nombre del puesto *</label>
                  <input className="form-control" name="puesto" value={form.puesto} onChange={manejarCambio} required />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Empresa *</label>
                  <input className="form-control" name="empresa" value={form.empresa} onChange={manejarCambio} required />
                </div>

                <div className="col-12">
                  <label className="form-label">Descripción *</label>
                  <textarea className="form-control" name="descripcion" rows="4" value={form.descripcion} onChange={manejarCambio} required />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Categoría *</label>
                  <select className="form-select" name="categoria" value={form.categoria} onChange={manejarCambio} required>
                    <option value="">Selecciona una categoría</option>
                    <option value="Tecnología">Tecnología</option>
                    <option value="Ingeniería">Ingeniería</option>
                    <option value="Administración">Administración</option>
                    <option value="Diseño">Diseño</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Otra">Otra</option>
                  </select>
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Modalidad</label>
                  <select className="form-select" name="modalidad" value={form.modalidad} onChange={manejarCambio}>
                    <option>Presencial</option>
                    <option>Híbrido</option>
                    <option>Remoto</option>
                  </select>
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Tipo de empleo</label>
                  <select className="form-select" name="tipoEmpleo" value={form.tipoEmpleo} onChange={manejarCambio}>
                    <option>Tiempo completo</option>
                    <option>Medio tiempo</option>
                    <option>Prácticas profesionales</option>
                    <option>Temporal</option>
                  </select>
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Ubicación *</label>
                  <input className="form-control" name="ubicacion" value={form.ubicacion} onChange={manejarCambio} required />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Sueldo mensual</label>
                  <input className="form-control" type="number" min="0" name="sueldo" value={form.sueldo} onChange={manejarCambio} />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Fecha límite *</label>
                  <input className="form-control" type="date" name="fechaLimite" value={form.fechaLimite} onChange={manejarCambio} required />
                </div>
              </div>

              <hr className="my-4" />

              <div className="d-flex justify-content-end gap-2">
                <Link to="/admin/vacantes" className="btn btn-outline-secondary">Cancelar</Link>
                <button type="submit" className="btn btn-primary">
                  <i className="bi bi-check-lg me-2"></i> Guardar cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}

export default EditarVacantePage
