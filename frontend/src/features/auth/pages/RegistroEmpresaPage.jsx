import { useState } from 'react'
import { Link } from 'react-router-dom'

const inicial = {
  nombres: '',
  apellidos: '',
  puesto: '',
  telefono: '',
  correo: '',
  contrasena: '',
  confirmar: '',
  empresa: '',
  rfc: '',
  industria: '',
  descripcion: '',
  sitio_web: '',
  sede: '',
  direccion: '',
  ciudad: '',
  estado: '',
}

function RegistroEmpresaPage() {
  const [form, setForm] = useState(inicial)
  const [errores, setErrores] = useState({})
  const [enviado, setEnviado] = useState(false)

  const cambiar = (e) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: name === 'rfc' ? value.toUpperCase() : value })
    setErrores({ ...errores, [name]: '' })
    setEnviado(false)
  }

  const validar = () => {
    const nuevos = {}
    const texto = /^[\p{L}\s.'-]+$/u

    if (!form.nombres.trim() || !texto.test(form.nombres.trim()))
      nuevos.nombres = 'Ingresa nombres válidos.'
    if (!form.apellidos.trim() || !texto.test(form.apellidos.trim()))
      nuevos.apellidos = 'Ingresa apellidos válidos.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo))
      nuevos.correo = 'Ingresa un correo válido.'
    if (form.telefono && !/^\d{10}$/.test(form.telefono))
      nuevos.telefono = 'El teléfono debe tener 10 dígitos.'
    if (form.contrasena.length < 8 || !/[A-Z]/.test(form.contrasena) ||
        !/[a-z]/.test(form.contrasena) || !/\d/.test(form.contrasena))
      nuevos.contrasena = 'Usa mínimo 8 caracteres, una mayúscula, una minúscula y un número.'
    if (form.confirmar !== form.contrasena)
      nuevos.confirmar = 'Las contraseñas no coinciden.'

    if (!form.empresa.trim() || form.empresa.trim().length > 120)
      nuevos.empresa = 'El nombre es obligatorio (máximo 120 caracteres).'
    if (!/^[A-Z&Ñ]{3,4}\d{6}[A-Z0-9]{3}$/.test(form.rfc))
      nuevos.rfc = 'Revisa el RFC. Debe tener 12 o 13 caracteres válidos.'
    if (form.industria.length > 80)
      nuevos.industria = 'Máximo 80 caracteres.'
    if (form.sitio_web && !/^https?:\/\/.+\..+/.test(form.sitio_web))
      nuevos.sitio_web = 'Incluye una dirección válida que comience con http:// o https://.'

    if (!form.sede.trim() || form.sede.trim().length > 80)
      nuevos.sede = 'Ingresa el nombre de la sede (máximo 80 caracteres).'
    if (!form.ciudad.trim() || form.ciudad.trim().length > 80)
      nuevos.ciudad = 'Ingresa una ciudad válida.'
    if (!form.estado.trim() || form.estado.trim().length > 80)
      nuevos.estado = 'Ingresa un estado válido.'

    setErrores(nuevos)
    return Object.keys(nuevos).length === 0
  }

  const enviar = (e) => {
    e.preventDefault()
    if (validar()) setEnviado(true)
  }

  const campo = (nombre, etiqueta, opciones = {}) => (
    <div className="col-md-6" key={nombre}>
      <label className="form-label">{etiqueta}{opciones.opcional ? ' (opcional)' : ' *'}</label>
      <input
        className={`form-control ${errores[nombre] ? 'is-invalid' : ''}`}
        name={nombre}
        value={form[nombre]}
        onChange={cambiar}
        type={opciones.tipo || 'text'}
        maxLength={opciones.max}
        required={!opciones.opcional}
      />
      {errores[nombre] && <div className="invalid-feedback">{errores[nombre]}</div>}
    </div>
  )

  return (
    <div className="min-vh-100 py-5" style={{ background: '#F7F3EB' }}>
      <div className="container" style={{ maxWidth: '900px' }}>
        <div className="mb-4">
          <Link to="/registro" className="text-decoration-none text-primary">
            <i className="bi bi-arrow-left me-2"></i>Volver
          </Link>
        </div>

        <div className="card shadow-sm">
          <div className="card-body p-4 p-md-5">
            <div className="text-center mb-4">
              <h2>Registro de empresa</h2>
              <p className="text-secondary">Crea una cuenta para publicar oportunidades laborales.</p>
            </div>

            {enviado && (
              <div className="alert alert-success">
                ¡Formulario validado! El registro todavía no se guarda porque falta conectar el backend.
              </div>
            )}

            <form onSubmit={enviar} noValidate>
              <h5 className="mb-3">Datos de contacto</h5>
              <div className="row g-3 mb-4">
                {campo('nombres', 'Nombre(s)', { max: 100 })}
                {campo('apellidos', 'Apellidos', { max: 100 })}
                {campo('correo', 'Correo electrónico', { tipo: 'email', max: 255 })}
                {campo('telefono', 'Teléfono', { opcional: true, max: 10 })}
                {campo('puesto', 'Puesto', { opcional: true, max: 80 })}
                {campo('contrasena', 'Contraseña', { tipo: 'password' })}
                {campo('confirmar', 'Confirmar contraseña', { tipo: 'password' })}
              </div>

              <hr />
              <h5 className="mb-3">Datos de la empresa</h5>
              <div className="row g-3 mb-4">
                {campo('empresa', 'Nombre de la empresa', { max: 120 })}
                {campo('rfc', 'RFC', { max: 13 })}
                {campo('industria', 'Industria o sector', { opcional: true, max: 80 })}
                {campo('sitio_web', 'Sitio web', { opcional: true, max: 255 })}
                <div className="col-12">
                  <label className="form-label">Descripción (opcional)</label>
                  <textarea
                    className="form-control"
                    name="descripcion"
                    rows="3"
                    value={form.descripcion}
                    onChange={cambiar}
                  />
                </div>
              </div>

              <hr />
              <h5 className="mb-3">Sede principal</h5>
              <div className="row g-3 mb-4">
                {campo('sede', 'Nombre de la sede', { max: 80 })}
                {campo('ciudad', 'Ciudad', { max: 80 })}
                {campo('estado', 'Estado', { max: 80 })}
                {campo('direccion', 'Dirección', { opcional: true, max: 255 })}
                <div className="col-md-6">
                  <label className="form-label">País</label>
                  <input className="form-control" value="México" disabled />
                </div>
              </div>

              <button type="submit" className="btn btn-primary w-100 py-2">
                Validar registro
              </button>
            </form>

            <p className="text-center text-secondary mt-4 mb-0">
              ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RegistroEmpresaPage
