import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../../api'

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
  const [carreras, setCarreras] = useState([])
  const [cargandoCarreras, setCargandoCarreras] = useState(true)
  const [errorCarreras, setErrorCarreras] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [registrado, setRegistrado] = useState(false)
  const [errorServidor, setErrorServidor] = useState('')

  useEffect(() => {
    const ctrl = new AbortController()
    api('/catalogos/carreras', { auth: false, signal: ctrl.signal })
      .then(datos => {
        if (!Array.isArray(datos) || !datos.length) throw new Error('No hay carreras disponibles.')
        setCarreras(datos)
      })
      .catch(e => { if (!ctrl.signal.aborted) setErrorCarreras(e.message) })
      .finally(() => { if (!ctrl.signal.aborted) setCargandoCarreras(false) })
    return () => ctrl.abort()
  }, [])

  const cambiar = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrores({ ...errores, [e.target.name]: '' })
    setMensaje('')
    setErrorServidor('')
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

    if (!carreras.some(c => String(c.id_carrera) === form.carrera))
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

  const enviar = async (e) => {
    e.preventDefault()
    if (ocupado || registrado || cargandoCarreras || errorCarreras) return
    setMensaje('')
    setErrorServidor('')
    if (!validar()) {
      setMensaje('Revisa los campos señalados antes de continuar.')
      return
    }
    setOcupado(true)
    try {
      await api('/auth/registro/egresado', {
        method: 'POST', auth: false,
        body: {
          nombres: form.nombres.trim(),
          apellidos: form.apellidos.trim(),
          correo: form.correo.trim(),
          contrasena: form.contrasena,
          telefono: form.telefono.trim() || null,
          id_carrera: Number(form.carrera),
          anio_inicio: Number(form.anio_inicio),
          anio_graduacion: Number(form.anio_graduacion),
          promedio: form.promedio === '' ? null : Number(form.promedio)
        }
      })
      setRegistrado(true)
      setForm(prev => ({ ...prev, contrasena: '', confirmar: '' }))
    } catch (e) {
      setErrorServidor(e.message)
    } finally {
      setOcupado(false)
    }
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
            {errorCarreras && <div className="alert alert-danger" role="alert">No se pudo cargar el catálogo: {errorCarreras}. Recarga la página.</div>}
            {errorServidor && <div className="alert alert-danger" role="alert">{errorServidor}</div>}
            {registrado && <div className="alert alert-success" role="status">Cuenta registrada correctamente. <Link to="/login">Iniciar sesión</Link>.</div>}
            <form onSubmit={enviar} noValidate>
              <fieldset disabled={ocupado || registrado}>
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
                    <option value="">{cargandoCarreras ? 'Cargando carreras…' : 'Selecciona tu carrera'}</option>
                    {carreras.map(c => (
                      <option key={c.id_carrera} value={String(c.id_carrera)}>
                        {c.nombre}{c.facultad ? ` — ${c.facultad}` : ''}
                      </option>
                    ))}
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

              <button type="submit" className="btn btn-primary btn-lg w-100" disabled={ocupado || registrado || cargandoCarreras || !!errorCarreras || !carreras.length}>
                {registrado ? 'Cuenta registrada' : ocupado ? 'Registrando…' : 'Crear mi cuenta'}
              </button>
              </fieldset>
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
