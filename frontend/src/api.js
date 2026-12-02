const KEY = 'alumni_session_v1'
export function token() { return sessionStorage.getItem(KEY) }
export function clearSession() { sessionStorage.removeItem(KEY) }
export async function api(path, {method='GET', body, auth=true, signal}={}) {
  const headers = {'Accept':'application/json'}
  if (body !== undefined) headers['Content-Type']='application/json'
  if (auth && token()) headers.Authorization = `Bearer ${token()}`
  const response = await fetch(`/api/v1${path}`, {method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal})
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    if (response.status === 401 && auth) { clearSession(); window.location.replace('/login') }
    const detail = data?.detail
    throw new Error(typeof detail === 'string' ? detail : Array.isArray(detail) ? detail.map(e=>`${e.loc?.join('.')}: ${e.msg}`).join('; ') : `Error HTTP ${response.status}`)
  }
  return data
}
export async function login(correo, contrasena) {
  const session = await api('/auth/login',{method:'POST',body:{correo,contrasena},auth:false})
  if (!session?.access_token) throw new Error('No se recibió un token de sesión')
  sessionStorage.setItem(KEY, session.access_token)
  return session
}
export async function logout() {
  try { if (token()) await api('/auth/logout',{method:'POST'}) } finally { clearSession(); window.location.replace('/login') }
}
export const homeForRole = role => ({administrador:'/admin/dashboard',egresado:'/egresado/dashboard',reclutador:'/empresa/dashboard'})[String(role).toLowerCase()]
