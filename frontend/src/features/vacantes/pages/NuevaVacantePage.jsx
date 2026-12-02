import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function NuevaVacantePage() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    puesto: '',
    empresa: '',
    descripcion: '',
    categoria: '',
    modalidad: 'Presencial',
    tipoEmpleo: 'Tiempo completo',
    ubicacion: '',
    sueldo: '',
    fechaLimite: '',
  })

  const [error, setError] = useState('')

  const manejarCambio = (e) => {
    const { name, value } = e.target
    setForm((actual) => ({ ...actual, [name]: value }))
  }

  const guardarVacante = (e) => {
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

    const vacantesGuardadas = JSON.parse(
      localStorage.getItem('alumni_vacantes') || '[]'
    )

    const nuevaVacante = {
      id: Date.now(),
      puesto: form.puesto.trim(),
      empresa: form.empresa.trim(),
      descripcion: form.descripcion.trim(),
      categoria: form.categoria,
      modalidad: form.modalidad,
      tipoEmpleo: form.tipoEmpleo,
      ubicacion: form.ubicacion.trim(),
      sueldo: form.sueldo,
      fechaLimite: form.fechaLimite,
      fecha: new Date().toLocaleDateString('es-MX'),
      estado: 'Activa',
    }

    localStorage.setItem(
      'alumni_vacantes',
      JSON.stringify([...vacantesGuardadas, nuevaVacante])
    )

    navigate('/admin/vacantes')
  }

  return (
    <div className="min-vh-100" style={{ background: '#F7F3EB' }}>
      <nav className="navbar px-4 py-3" style={{ background: '#20364F' }}>
        <div className="container-fluid">
          <Link to="/admin/vacantes" className="navbar-brand text-white fw-semibold">
            <i className="bi bi-arrow-left me-2"></i>
            ALUMNI
          </Link>
          <span className="text-white">Nueva vacante</span>
        </div>
      </nav>

      <main className="container py-5">
        <div className="mb-4">
          <h3>Registrar nueva vacante</h3>
          <p className="text-secondary">
            Ingresa la información de la oportunidad laboral.
          </p>
        </div>

        <div className="card shadow-sm">
          <div className="card-body p-4 p-lg-5">
            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={guardarVacante}>
              <h5 className="mb-3">Información general</h5>

              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="form-label">Nombre del puesto *</label>
                  <input
                    className="form-control"
                    name="puesto"
                    value={form.puesto}
                    onChange={manejarCambio}
                    placeholder="Ej. Desarrollador web"
                    required
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Empresa *</label>
                  <input
                    className="form-control"
                    name="empresa"
                    value={form.empresa}
                    onChange={manejarCambio}
                    placeholder="Nombre de la empresa"
                    required
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">Descripción del puesto *</label>
                  <textarea
                    className="form-control"
                    name="descripcion"
                    rows="4"
                    value={form.descripcion}
                    onChange={manejarCambio}
                    placeholder="Describe las actividades y responsabilidades..."
                    required
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Área o categoría *</label>
                  <select
                    className="form-select"
                    name="categoria"
                    value={form.categoria}
                    onChange={manejarCambio}
                    required
                  >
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
                  <label className="form-label">Modalidad *</label>
                  <select
                    className="form-select"
                    name="modalidad"
                    value={form.modalidad}
                    onChange={manejarCambio}
                  >
                    <option>Presencial</option>
                    <option>Híbrido</option>
                    <option>Remoto</option>
                  </select>
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Tipo de empleo *</label>
                  <select
                    className="form-select"
                    name="tipoEmpleo"
                    value={form.tipoEmpleo}
                    onChange={manejarCambio}
                  >
                    <option>Tiempo completo</option>
                    <option>Medio tiempo</option>
                    <option>Prácticas profesionales</option>
                    <option>Temporal</option>
                  </select>
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Ubicación *</label>
                  <input
                    className="form-control"
                    name="ubicacion"
                    value={form.ubicacion}
                    onChange={manejarCambio}
                    placeholder="Ej. Guadalajara, Jalisco"
                    required
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Sueldo mensual (opcional)</label>
                  <input
                    className="form-control"
                    type="number"
                    min="0"
                    name="sueldo"
                    value={form.sueldo}
                    onChange={manejarCambio}
                    placeholder="Ej. 15000"
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Fecha límite de postulación *</label>
                  <input
                    className="form-control"
                    type="date"
                    name="fechaLimite"
                    min={new Date().toISOString().split('T')[0]}
                    value={form.fechaLimite}
                    onChange={manejarCambio}
                    required
                  />
                </div>
              </div>

              <hr className="my-4" />

              <div className="d-flex justify-content-end gap-2">
                <Link to="/admin/vacantes" className="btn btn-outline-secondary">
                  Cancelar
                </Link>
                <button type="submit" className="btn btn-primary">
                  <i className="bi bi-check-lg me-2"></i>
                  Guardar vacante
                </button>
              </div>
            </form>
          </div>
        </div>

        <p className="text-secondary small mt-3">
          * Campos obligatorios. Por ahora, la información se guarda localmente como datos de prueba.
        </p>
      </main>
    </div>
  )
}

export default NuevaVacantePage
