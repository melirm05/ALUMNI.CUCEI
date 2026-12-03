import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../../api'
import { perfilPortal } from '../portal'

export default function PerfilEgresadoPage() {
  const [perfil,setPerfil]=useState(null)
  const [resumen,setResumen]=useState('')
  const [linkedin,setLinkedin]=useState('')
  const [habilidades,setHabilidades]=useState([])
  const [nueva,setNueva]=useState('')
  const [skillsDirty,setSkillsDirty]=useState(false)
  const [error,setError]=useState('')
  const [mensaje,setMensaje]=useState('')
  const [ocupado,setOcupado]=useState(false)
  function cargarCV(cv) {setResumen(cv?.summary||'');setLinkedin(cv?.linkedin||'');setHabilidades(cv?.skills||[]);setSkillsDirty(false);setNueva('')}
  useEffect(()=>{const ctrl=new AbortController();perfilPortal(ctrl.signal).then(p=>{setPerfil(p);cargarCV(p.cv)}).catch(e=>{if(e.name!=='AbortError')setError(e.message)});return()=>ctrl.abort()},[])
  // No reconstruir habilidades que contienen atributos ajenos al contrato de CambiosCV.
  const compatibles=habilidades.every(h=>h && typeof h.name==='string' && Object.keys(h).every(k=>['name','category','level','years_experience'].includes(k)))
  function agregar(){const nombre=nueva.trim();if(!nombre||habilidades.some(h=>h.name.toLowerCase()===nombre.toLowerCase())||habilidades.length>=100)return;setHabilidades(prev=>[...prev,{name:nombre}]);setSkillsDirty(true);setNueva('')}
  async function guardar(e){e.preventDefault();if(ocupado)return;setOcupado(true);setError('');setMensaje('');try{
    const body={}
    if(!perfil.cv || resumen!==(perfil.cv.summary||''))body.summary=resumen.trim()||null
    if(!perfil.cv || linkedin!==(perfil.cv.linkedin||''))body.linkedin=linkedin.trim()||null
    if(skillsDirty||!perfil.cv)body.skills=habilidades
    if(!Object.keys(body).length){setMensaje('No hay cambios pendientes.');return}
    const cv=await api(`/modulos/curriculums/${perfil.personal.id_egresado}`,{method:perfil.cv?'PUT':'POST',body})
    setPerfil(p=>({...p,cv}));cargarCV(cv);setMensaje('Currículum guardado correctamente en MongoDB.')
  }catch(e){setError(e.message)}finally{setOcupado(false)}}
  async function eliminarCV() {
  if (ocupado || !perfil?.cv) return

  const confirmar = window.confirm(
    '¿Estás seguro de eliminar tu currículum? Esta acción no se puede deshacer.'
  )

  if (!confirmar) return

  setOcupado(true)
  setError('')
  setMensaje('')

  try {
    await api(
      `/modulos/curriculums/${perfil.personal.id_egresado}`,
      { method: 'DELETE' }
    )

    setPerfil(prev => ({ ...prev, cv: null }))
    cargarCV(null)

    setMensaje(
      'Currículum eliminado correctamente de MongoDB.'
    )
  } catch (e) {
    setError(e.message)
  } finally {
    setOcupado(false)
  }
}
  const p=perfil?.personal
  return <main className="container py-4"><div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-4"><div><h2 className="fw-bold">Mi perfil</h2><p className="text-muted">Información académica de PostgreSQL y currículum de MongoDB.</p></div><Link to="/egresado/dashboard" className="btn btn-outline-secondary">Volver al inicio</Link></div>
    {error&&<div className="alert alert-danger" role="alert">{error}</div>}{mensaje&&<div className="alert alert-success" role="status">{mensaje}</div>}{!perfil&&!error&&<p>Cargando perfil…</p>}
    {perfil&&<div className="card border-0 shadow-sm"><div className="card-body p-4"><h5 className="fw-bold mb-3">Información personal</h5><p className="text-secondary small">Datos de la cuenta y trayectoria académica (solo consulta).</p><div className="row g-3">
      {[['Nombre completo',`${p.nombres} ${p.apellidos}`],['Correo electrónico',p.correo],['Teléfono',p.telefono||'No registrado']].map(([label,value])=><div className="col-md-6" key={label}><label className="form-label">{label}</label><div className="form-control bg-light">{value}</div></div>)}
      <div className="col-12"><h6>Trayectoria académica</h6>{perfil.carreras.length?<ul className="mb-0">{perfil.carreras.map((c,i)=><li key={i}>{c.carrera} · {c.anio_inicio} – {c.anio_graduacion??'Sin egreso registrado'}</li>)}</ul>:<p className="text-secondary">Sin carreras registradas.</p>}</div></div><hr className="my-4"/>
      <form onSubmit={guardar}><h5 className="fw-bold mb-3">Currículum profesional</h5>{!perfil.cv&&<p className="text-secondary">Aún no tienes currículum. Al guardar se creará tu documento.</p>}
      <fieldset disabled={ocupado}><label htmlFor="resumen" className="form-label">Resumen profesional</label><textarea id="resumen" className="form-control mb-3" rows="4" maxLength={10000} value={resumen} onChange={e=>setResumen(e.target.value)}/><label htmlFor="linkedin" className="form-label">Perfil de LinkedIn (opcional)</label><input id="linkedin" type="text" inputMode="url" className="form-control mb-4" maxLength={255} placeholder="https://www.linkedin.com/in/..." value={linkedin} onChange={e=>setLinkedin(e.target.value)}/>
      <h5>Habilidades</h5>{!habilidades.length&&<p className="text-secondary">Sin habilidades registradas.</p>}{!compatibles&&<p className="text-secondary">Estas habilidades contienen atributos adicionales; se conservan sin modificar.</p>}
      <div className="d-flex flex-wrap gap-2 mb-3">{habilidades.map((h,i)=><span className="badge text-bg-light border p-2" key={i}>{h.name}{h.level?` · ${h.level}`:''}{compatibles&&<button type="button" className="btn btn-sm ms-2 p-0" aria-label={`Quitar ${h.name}`} onClick={()=>{setHabilidades(prev=>prev.filter((_,j)=>j!==i));setSkillsDirty(true)}}>×</button>}</span>)}</div>
      {compatibles&&<div className="input-group mb-4"><input aria-label="Nueva habilidad" className="form-control" maxLength={150} value={nueva} onChange={e=>setNueva(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();agregar()}}} placeholder="Ej. Python"/><button type="button" className="btn btn-outline-primary" onClick={agregar} disabled={!nueva.trim()||habilidades.length>=100||habilidades.some(h=>h.name.toLowerCase()===nueva.trim().toLowerCase())}>Agregar habilidad</button></div>}
      <p className="small text-secondary">La experiencia, educación, certificaciones, idiomas y proyectos existentes se conservan. La carga de archivos PDF aún no está implementada.</p><div className="d-flex flex-wrap gap-2">
  <button className="btn btn-primary" type="submit">
    {ocupado ? 'Procesando…' : 'Guardar currículum'}
  </button>

  {perfil.cv && (
    <button
      type="button"
      className="btn btn-outline-danger"
      onClick={eliminarCV}
      disabled={ocupado}
    >
      Eliminar currículum
    </button>
  )}
</div></fieldset></form>
    </div></div>}
  </main>
}
