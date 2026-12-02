import { useState } from 'react'
import { Link } from 'react-router-dom'

const carreras = [
  'Licenciatura en Física',
  'Licenciatura en Matemáticas',
  'Licenciatura en Química',
  'Químico Farmacéutico Biólogo',
  'Ingeniería en Ciencia de Materiales',
  'Ingeniería Civil',
  'Ingeniería en Alimentos y Biotecnología',
  'Ingeniería en Topografía Geomática',
  'Ingeniería Industrial',
  'Ingeniería Mecánica Eléctrica',
  'Ingeniería Química',
  'Ingeniería en Logística y Transporte',
  'Ingeniería Informática',
  'Ingeniería Biomédica',
  'Ingeniería en Computación',
  'Ingeniería en Electromovilidad y Autotrónica',
  'Ingeniería en Electrónica y Sistemas Inteligentes',
  'Ingeniería Fotónica',
  'Ingeniería en Mecatrónica Inteligente',
  'Ingeniería Robótica',
  'Licenciatura en Desarrollo de Sistemas Web',
  'Licenciatura en Tecnologías e Información',
]

function RegistroEgresadoPage() {
  const [form, setForm] = useState({
    nombres: '',
    apellidos: '',
    correo: '',
    telefono: '',
    carrera: '',
    anio_inicio: '',
    anio_graduacion: '',
    promedio: '',
    contrasena: '',
    confirmar: '',
  })

  const [errores, setErrores] = useState({})
  const [mostrarPassword, setMostrarPassword] = useState(false)
  const [mensaje, setMensaje] = useState('')

  const cambiar = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrores({ ...errores, [e.target.name]: '' })
    setMensaje('')
  }

  const validar = () => {
    const nuevos = {}
    const nombreRegex = /^[\p{L}]+(?:[ '\u2019-][\p{L}]+)*$/u
    const correoRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

    if (!nombreRegex.test(form.nombres.trim()) || form.nombres.trim().length < 2 || form.nombres.trim().length > 100)
      nuevos.nombres = 'Ingresa nombres válidos (2 a 100 caracteres).'

    if (!nombreRegex.test(form.apellidos.trim()) || form.apellidos.trim().length < 2 || form.apellidos.trim().length > 100)
      nuevos.apellidos = 'Ingresa apellidos válidos (2 a 100 caracteres).'

    if (!correoRegex.test(form.correo.trim()))
      nuevos.correo = 'Ingresa un correo electrónico válido.'

    if (form.telefono && !/^\d{10}$/.test(form.telefono))
      nuevos.telefono = 'El teléfono debe contener exactamente 10 números.'

    if (!carreras.includes(form.carrera))
      nuevos.carrera = 'Ingresa una carrera válida.'

    const inicio = Number(form.anio_inicio)
    const graduacion = Number(form.anio_graduacion)
    const anioActual = new Date().getFullYear()

    if (!form.anio_inicio || !Number.isInteger(inicio) || inicio < 1950 || inicio > anioActual)
      nuevos.anio_inicio = 'Ingresa un año de inicio válido.'

    if (!form.anio_graduacion || !Number.isInteger(graduacion) || graduacion < 1950 || graduacion > anioActual + 8)
      nuevos.anio_graduacion = 'Ingresa un año de graduación válido.'

    if (form.anio_inicio && form.anio_graduacion && graduacion < inicio)
      nuevos.anio_graduacion = 'La graduación no puede ser anterior al inicio.'

    if (form.promedio !== '' && (!Number.isFinite(Number(form.promedio)) || Number(form.promedio) < 0 || Number(form.promedio) > 100))
      nuevos.promedio = 'El promedio debe estar entre 0 y 100.'

    if (form.contrasena.length < 8)
      nuevos.contrasena = 'Debe tener al menos 8 caracteres.'

    else if (!/[A-Z]/.test(form.contrasena) || !/[a-z]/.test(form.contrasena) || !/[0-9]/.test(form.contrasena))
      nuevos.contrasena = 'Incluye mayúscula, minúscula y número.'

    if (form.confirmar !== form.contrasena)
      nuevos.confirmar = 'Las contraseñas no coinciden.'

    setErrores(nuevos)
    return Object.keys(nuevos).length === 0
  }

  const enviar = (e) => {
    e.preventDefault()

    if (!validar()) {
      setMensaje('Revisa los campos señalados antes de continuar.')
      return
    }

    setMensaje('¡Datos validados! El siguiente paso será conectar el registro con el servidor.')
  }

  return (
    <main className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-9 col-xl-8">
          <div className="text-center mb-4">
            <h2 className="fw-bold">Registro de egresados</h2>
            <p className="text-secondary">
              Completa tus datos para formar parte de ALUMNI · CUCEI.
            </p>
          </div>

          <div className="card border-0 shadow-sm p-4 p-md-5">
            <form onSubmit={enviar} noValidate>
              <h5 className="fw-bold mb-3">Datos personales</h5>

              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Nombres *</label>
                  <input name="nombres" className="form-control" value={form.nombres} onChange={cambiar} maxLength={100} />
                  {errores.nombres && <small className="text-danger">{errores.nombres}</small>}
                </div>

                <div className="col-md-6">
                  <label className="form-label">Apellidos *</label>
                  <input name="apellidos" className="form-control" value={form.apellidos} onChange={cambiar} maxLength={100} />
                  {errores.apellidos && <small className="text-danger">{errores.apellidos}</small>}
                </div>

                <div className="col-md-6">
                  <label className="form-label">Correo electrónico *</label>
                  <input type="email" name="correo" className="form-control" value={form.correo} onChange={cambiar} maxLength={255} />
                  {errores.correo && <small className="text-danger">{errores.correo}</small>}
                </div>

                <div className="col-md-6">
                  <label className="form-label">Teléfono</label>
                  <input type="tel" name="telefono" className="form-control" value={form.telefono} onChange={(e) => cambiar({ target: { name: 'telefono', value: e.target.value.replace(/\D/g, '').slice(0, 10) } })} placeholder="10 dígitos" maxLength={10} />
                  {errores.telefono && <small className="text-danger">{errores.telefono}</small>}
                </div>
              </div>

              <hr className="my-4" />

              <h5 className="fw-bold mb-3">Información académica</h5>

              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label">Carrera *</label>
                  <select name="carrera" className="form-select" value={form.carrera} onChange={cambiar}>
                    <option value="">Selecciona tu carrera</option>
                    <optgroup label="Ciencias Básicas">
                      <option value="Licenciatura en Física">Licenciatura en Física</option>
                      <option value="Licenciatura en Matemáticas">Licenciatura en Matemáticas</option>
                      <option value="Licenciatura en Química">Licenciatura en Química</option>
                      <option value="Químico Farmacéutico Biólogo">Químico Farmacéutico Biólogo</option>
                      <option value="Ingeniería en Ciencia de Materiales">Ingeniería en Ciencia de Materiales</option>
                    </optgroup>
                    <optgroup label="Ingenierías">
                      <option value="Ingeniería Civil">Ingeniería Civil</option>
                      <option value="Ingeniería en Alimentos y Biotecnología">Ingeniería en Alimentos y Biotecnología</option>
                      <option value="Ingeniería en Topografía Geomática">Ingeniería en Topografía Geomática</option>
                      <option value="Ingeniería Industrial">Ingeniería Industrial</option>
                      <option value="Ingeniería Mecánica Eléctrica">Ingeniería Mecánica Eléctrica</option>
                      <option value="Ingeniería Química">Ingeniería Química</option>
                      <option value="Ingeniería en Logística y Transporte">Ingeniería en Logística y Transporte</option>
                    </optgroup>
                    <optgroup label="Tecnologías para la Integración Ciber-Humana">
                      <option value="Ingeniería Informática">Ingeniería Informática</option>
                      <option value="Ingeniería Biomédica">Ingeniería Biomédica</option>
                      <option value="Ingeniería en Computación">Ingeniería en Computación</option>
                      <option value="Ingeniería en Electromovilidad y Autotrónica">Ingeniería en Electromovilidad y Autotrónica</option>
                      <option value="Ingeniería en Electrónica y Sistemas Inteligentes">Ingeniería en Electrónica y Sistemas Inteligentes</option>
                      <option value="Ingeniería Fotónica">Ingeniería Fotónica</option>
                      <option value="Ingeniería en Mecatrónica Inteligente">Ingeniería en Mecatrónica Inteligente</option>
                      <option value="Ingeniería Robótica">Ingeniería Robótica</option>
                      <option value="Licenciatura en Desarrollo de Sistemas Web">Licenciatura en Desarrollo de Sistemas Web</option>
                      <option value="Licenciatura en Tecnologías e Información">Licenciatura en Tecnologías e Información</option>
                    </optgroup>
                  </select>
                  {errores.carrera && <small className="text-danger">{errores.carrera}</small>}
                </div>

                <div className="col-md-4">
                  <label className="form-label">Año de inicio *</label>
                  <input type="number" name="anio_inicio" className="form-control" value={form.anio_inicio} onChange={cambiar} />
                  {errores.anio_inicio && <small className="text-danger">{errores.anio_inicio}</small>}
                </div>

                <div className="col-md-4">
                  <label className="form-label">Año de graduación *</label>
                  <input type="number" name="anio_graduacion" className="form-control" value={form.anio_graduacion} onChange={cambiar} />
                  {errores.anio_graduacion && <small className="text-danger">{errores.anio_graduacion}</small>}
                </div>

                <div className="col-md-4">
                  <label className="form-label">Promedio</label>
                  <input type="number" name="promedio" className="form-control" value={form.promedio} onChange={cambiar} min="0" max="100" step="0.01" placeholder="0 a 100" />
                  {errores.promedio && <small className="text-danger">{errores.promedio}</small>}
                </div>
              </div>

              <hr className="my-4" />

              <h5 className="fw-bold mb-3">Seguridad de la cuenta</h5>

              <div className="mb-3">
                <label className="form-label">Contraseña *</label>
                <div className="input-group">
                  <input type={mostrarPassword ? 'text' : 'password'} name="contrasena" className="form-control" value={form.contrasena} onChange={cambiar} />
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setMostrarPassword(!mostrarPassword)}>
                    <i className={`bi ${mostrarPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                  </button>
                </div>
                <small className="text-secondary">Mínimo 8 caracteres, una mayúscula, una minúscula y un número.</small>
                {errores.contrasena && <div><small className="text-danger">{errores.contrasena}</small></div>}
              </div>

              <div className="mb-4">
                <label className="form-label">Confirmar contraseña *</label>
                <input type={mostrarPassword ? 'text' : 'password'} name="confirmar" className="form-control" value={form.confirmar} onChange={cambiar} />
                {errores.confirmar && <small className="text-danger">{errores.confirmar}</small>}
              </div>

              {mensaje && (
                <div className={`alert ${Object.keys(errores).length ? 'alert-warning' : 'alert-info'}`}>
                  {mensaje}
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-lg w-100">
                Crear mi cuenta
              </button>
            </form>

            <div className="text-center mt-4">
              ¿Ya tienes cuenta? <Link to="/login" className="text-decoration-none fw-semibold">Iniciar sesión</Link>
            </div>
            <div className="text-center mt-2">
              <Link to="/registro" className="text-secondary text-decoration-none small">Cambiar tipo de registro</Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default RegistroEgresadoPage

