import { api } from '../../api'

// Se cargan todas las páginas para que los filtros y los contadores sean reales.
export async function listaPortal(recurso, signal) {
  const filas = []
  const limite = 200
  for (let offset = 0; ; offset += limite) {
    const pagina = await api(`/portal-egresado/${recurso}?limite=${limite}&offset=${offset}`, {signal})
    if (!Array.isArray(pagina)) throw new Error('Respuesta inesperada del servidor')
    filas.push(...pagina)
    if (pagina.length < limite) return filas
  }
}
export const perfilPortal = signal => api('/portal-egresado/perfil', {signal})
export const fechaCorta = valor => valor ? String(valor).slice(0,10) : 'Sin fecha'
export const etiqueta = valor => String(valor || '').replaceAll('_',' ')
export function sueldo(v) {
  const formatear = n => Number(n).toLocaleString('es-MX', {maximumFractionDigits:2})
  const min = v.sueldo_min, max = v.sueldo_max
  if (min == null && max == null) return 'Sueldo no especificado'
  if (min == null) return `Hasta $${formatear(max)} ${v.moneda}`
  if (max == null) return `Desde $${formatear(min)} ${v.moneda}`
  return `$${formatear(min)} – $${formatear(max)} ${v.moneda}`
}
