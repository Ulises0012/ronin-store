import { normalizar } from './format.js'

const clave = 'ronin-busquedas'
export function buscar(productos, categorias, subs, consulta) {
  const palabras = normalizar(consulta).split(/\s+/).filter(Boolean)
  if (!palabras.length) return productos
  const nombres = new Map(categorias.map((c) => [c.id, c.nombre]))
  const secciones = new Map(subs.map((s) => [s.id, s.nombre]))
  const principales = [],
    otros = []
  for (const p of productos) {
    const nombre = normalizar(p.nombre)
    const ficha = normalizar(
      [
        p.nombre,
        nombres.get(p.categoria),
        secciones.get(p.subcategoria),
        p.descripcion,
        ...(p.etiquetas || []),
      ].join(' '),
    )
    if (palabras.every((x) => nombre.includes(x))) principales.push(p)
    else if (palabras.every((x) => ficha.includes(x))) otros.push(p)
  }
  return principales.concat(otros)
}
export function recientes() {
  try {
    const lista = JSON.parse(localStorage.getItem(clave))
    return Array.isArray(lista)
      ? lista.filter((x) => typeof x === 'string' && x.length <= 80).slice(0, 5)
      : []
  } catch {
    return []
  }
}
export function recordar(texto) {
  const termino = texto.trim().replace(/\s+/g, ' ').slice(0, 80)
  if (!termino) return
  const lista = [termino, ...recientes().filter((q) => normalizar(q) !== normalizar(termino))]
  try {
    localStorage.setItem(clave, JSON.stringify(lista.slice(0, 5)))
  } catch {
    return
  }
}
export function borrarRecientes() {
  try {
    localStorage.removeItem(clave)
  } catch {
    return
  }
}
