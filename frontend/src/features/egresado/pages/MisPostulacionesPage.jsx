import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../../api'
import { listaPortal, fechaCorta } from '../portal'

export default function MisPostulacionesPage() {
  const [filas,setFilas]=useState(null)
  const [error,setError]=useState('')
  const [mensaje,setMensaje]=useState('')
  const [ocupado,setOcupado]=useState(null)
  useEffect(()=>{const ctrl=new AbortController();listaPortal('postulaciones',ctrl.signal).then(setFilas).catch(e=>{if(e.name!=='AbortError')setError(e.message)});return()=>ctrl.abort()},[])
  async function retirar(p) {
    if(ocupado!==null || !window.confirm(`¿Retirar tu postulación a ${p.puesto}? El historial se conservará y no podrás volver a postularte a la misma vacante.`))return
    setOcupado(p.id_postulacion);setError('');setMensaje('')
    try {await api(`/modulos/postulaciones/${p.id_postulacion}`,{method:'DELETE'});setMensaje('Postulación retirada. El registro se conserva.');setFilas(await listaPortal('postulaciones'))}
    catch(e){setError(e.message)}finally{setOcupado(null)}
  }
  return <main className="container py-4"><div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-4"><div><h2 className="fw-bold">Mis postulaciones</h2><p className="text-muted">Consulta el estado de tus postulaciones registradas en PostgreSQL.</p><Link to="/egresado/oportunidades" className="btn btn-primary">Buscar vacantes</Link></div><Link to="/egresado/dashboard" className="btn btn-outline-secondary">Volver al inicio</Link></div>
  {error&&<div className="alert alert-danger" role="alert">{error}</div>}{mensaje&&<div className="alert alert-success" role="status">{mensaje}</div>}
  {filas===null&&!error&&<p>Cargando postulaciones…</p>}
  {filas!==null&&<div className="card shadow-sm"><div className="card-body p-4">{!filas.length?<div className="text-center py-5"><h5>Aún no tienes postulaciones</h5><p className="text-muted">Cuando te postules a una vacante aparecerá aquí.</p></div>:<div className="table-responsive"><table className="table align-middle"><thead><tr><th>Vacante</th><th>Empresa</th><th>Fecha</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>{filas.map(p=><tr key={p.id_postulacion}><td>{p.puesto}</td><td>{p.empresa}</td><td>{fechaCorta(p.fecha_postulacion)}</td><td><span className="badge text-bg-secondary">{p.nombre_estado||p.estado}</span></td><td>{!p.es_final&&p.estado!=='retirada'?<button className="btn btn-outline-danger btn-sm" disabled={ocupado!==null} onClick={()=>retirar(p)}>{ocupado===p.id_postulacion?'Retirando…':'Retirar'}</button>:'Sin acciones'}</td></tr>)}</tbody></table></div>}</div></div>}
  </main>
}
