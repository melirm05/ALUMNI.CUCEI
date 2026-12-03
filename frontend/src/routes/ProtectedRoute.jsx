import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { api, token, homeForRole, logout } from '../api'
export default function ProtectedRoute({role, children}) {
  const location = useLocation()
  const [state,setState] = useState({user:null,error:null})
  useEffect(()=>{
    const ctrl = new AbortController()
    if(token()) api('/auth/me',{signal:ctrl.signal}).then(user=>setState({user,error:null})).catch(e=>{if(e.name!=='AbortError')setState({user:null,error:e.message})})
    return ()=>ctrl.abort()
  },[])
  if(!token()) return <Navigate to="/login" replace />
  if(state.error) return <main className="container py-5"><div className="alert alert-danger">{state.error}</div><button className="btn btn-primary" onClick={logout}>Volver a iniciar sesión</button></main>
  if(!state.user) return <main className="container py-5">Verificando sesión…</main>
  if(String(state.user.rol).toLowerCase()!==role) return <Navigate to={homeForRole(state.user.rol)||'/login'} replace />
  const live = ['/empresa/dashboard','/empresa/postulaciones','/empresa/vacantes','/empresa/vacantes/nueva','/admin/dashboard','/admin/vacantes','/admin/vacantes/nueva','/egresado/dashboard','/egresado/oportunidades','/egresado/postulaciones','/egresado/perfil'].includes(location.pathname)||location.pathname.startsWith('/admin/vacantes/editar/')||location.pathname.startsWith('/empresa/vacantes/editar/')
  return <>{!live && <div className="alert alert-warning mb-0 rounded-0">Pantalla de prototipo: sus datos y acciones todavía no están conectados a la API.</div>}{children}</>
}
