import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../../api'
import { listaPortal, fechaCorta, etiqueta, sueldo } from '../portal'

export default function OportunidadesPage() {
  const [vacantes,setVacantes] = useState(null)
  const [error,setError] = useState('')
  const [mensaje,setMensaje] = useState('')
  const [busqueda,setBusqueda] = useState('')
  const [modalidad,setModalidad] = useState('')
  const [categoria,setCategoria] = useState('')
  const [seleccionada,setSeleccionada] = useState(null)
  const [carta,setCarta] = useState('')
  const [ocupado,setOcupado] = useState(false)
  useEffect(()=>{
    const ctrl = new AbortController()
    listaPortal('vacantes',ctrl.signal).then(setVacantes).catch(e=>{if(e.name!=='AbortError')setError(e.message)})
    return ()=>ctrl.abort()
  },[])
  const categorias = [...new Set((vacantes || []).map(v=>v.categoria))].sort()
  const normal = s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  const visibles = (vacantes||[]).filter(v=>normal(`${v.titulo} ${v.empresa} ${v.ciudad}`).includes(normal(busqueda)) && (!modalidad||v.modalidad===modalidad) && (!categoria||v.categoria===categoria))
  async function postular(e) {
    e.preventDefault()
    if(ocupado || !seleccionada || seleccionada.ya_postulado) return
    setOcupado(true);setError('');setMensaje('')
    const id=seleccionada.id_vacante
    try {
      await api('/modulos/postulaciones',{method:'POST',body:{id_vacante:id,carta_presentacion:carta.trim()||null}})
      setVacantes(prev=>prev.map(v=>v.id_vacante===id?{...v,ya_postulado:true}:v))
      setSeleccionada(null);setCarta('');setMensaje('Tu postulación se registró correctamente en PostgreSQL.')
    } catch(e) {setError(e.message)} finally {setOcupado(false)}
  }
  return <div className="min-vh-100" style={{background:'#F7F3EB'}}>
    <nav className="navbar px-4 py-3" style={{background:'#20364F'}}><div className="container-fluid"><Link to="/egresado/dashboard" className="navbar-brand text-white fw-semibold">← ALUMNI</Link><span className="text-white">Oportunidades laborales</span></div></nav>
    <main className="container py-5">
      <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-4"><div><h3>Encuentra tu próxima oportunidad</h3><p className="text-secondary">Vacantes publicadas y vigentes de PostgreSQL.</p></div><Link className="btn btn-outline-primary" to="/egresado/postulaciones">Mis postulaciones</Link></div>
      {error&&!seleccionada&&<div role="alert" className="alert alert-danger">{error}</div>}
      {mensaje&&<div role="status" className="alert alert-success">{mensaje}</div>}
      <div className="card shadow-sm mb-4"><div className="card-body p-4 row g-3">
        <div className="col-md-4"><label className="form-label" htmlFor="buscar">Buscar oportunidades</label><input id="buscar" className="form-control" placeholder="Puesto, empresa o ubicación..." value={busqueda} onChange={e=>setBusqueda(e.target.value)}/></div>
        <div className="col-md-4"><label htmlFor="modalidad" className="form-label">Modalidad</label><select id="modalidad" className="form-select" value={modalidad} onChange={e=>setModalidad(e.target.value)}><option value="">Todas las modalidades</option><option value="presencial">Presencial</option><option value="hibrido">Híbrido</option><option value="remoto">Remoto</option></select></div>
        <div className="col-md-4"><label htmlFor="categoria" className="form-label">Categoría</label><select id="categoria" className="form-select" value={categoria} onChange={e=>setCategoria(e.target.value)}><option value="">Todas las categorías</option>{categorias.map(c=><option key={c}>{c}</option>)}</select></div>
      </div></div>
      <div className="d-flex justify-content-between mb-3"><h5>Vacantes disponibles</h5><span className="text-secondary">{vacantes===null?'':`${visibles.length} resultados`}</span></div>
      {vacantes===null&&!error&&<p>Cargando vacantes…</p>}
      {vacantes!==null&&!visibles.length&&<div className="card p-5 text-center">No encontramos vacantes con estos filtros.</div>}
      <div className="row g-4">{visibles.map(v=><div className="col-12 col-lg-6" key={v.id_vacante}><div className="card shadow-sm h-100"><div className="card-body p-4 d-flex flex-column">
        <div className="d-flex justify-content-between gap-2 mb-3"><span className="badge text-bg-light border">{v.categoria}</span><span className={`badge ${v.ya_postulado?'text-bg-secondary':'text-bg-success'}`}>{v.ya_postulado?'Ya postulada':'Activa'}</span></div>
        <h5>{v.titulo}</h5><p className="text-secondary"><i className="bi bi-building me-2"/>{v.empresa}</p><div className="d-flex flex-wrap gap-3 small text-secondary mb-3"><span><i className="bi bi-geo-alt me-1"/>{v.ciudad}</span><span>{etiqueta(v.modalidad)}</span><span>{etiqueta(v.tipo_contrato)}</span></div>
        <p className="text-secondary">{v.descripcion?.length>260?v.descripcion.slice(0,260)+'…':v.descripcion}</p><div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-auto"><strong>{sueldo(v)}</strong><button className="btn btn-outline-primary btn-sm" onClick={()=>{setSeleccionada(v);setCarta('');setError('')}}>Ver detalles</button></div>
      </div></div></div>)}</div>
      {seleccionada&&<div className="modal d-block" role="dialog" aria-modal="true" aria-label="Detalles de vacante" style={{background:'rgba(0,0,0,.5)'}}><div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg"><div className="modal-content"><div className="modal-header"><h5 className="modal-title">{seleccionada.titulo}</h5><button aria-label="Cerrar" type="button" className="btn-close" disabled={ocupado} onClick={()=>setSeleccionada(null)}/></div><div className="modal-body">
        <p className="fw-semibold">{seleccionada.empresa} · {seleccionada.ciudad}</p><p>{etiqueta(seleccionada.modalidad)} · {etiqueta(seleccionada.tipo_contrato)} · {sueldo(seleccionada)}</p><p>Cierre: {fechaCorta(seleccionada.fecha_cierre)}</p><p style={{whiteSpace:'pre-wrap'}}>{seleccionada.descripcion}</p>
        {error&&<div role="alert" className="alert alert-danger">{error}</div>}
        {seleccionada.ya_postulado?<p className="alert alert-info">Ya existe una postulación tuya para esta vacante.</p>:<form onSubmit={postular}><label htmlFor="carta" className="form-label">Carta de presentación (opcional)</label><textarea id="carta" className="form-control mb-3" rows="3" maxLength={10000} value={carta} onChange={e=>setCarta(e.target.value)}/><button className="btn btn-primary" disabled={ocupado}>{ocupado?'Enviando…':'Postularme'}</button></form>}
      </div><div className="modal-footer"><button className="btn btn-secondary" disabled={ocupado} onClick={()=>setSeleccionada(null)}>Cerrar</button></div></div></div></div>}
    </main></div>
}
