import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTienda } from '../store/tienda'
import { formatPrecio } from '../utils/format'
import { buscar, recientes, recordar, borrarRecientes } from '../utils/busqueda'
import Estado from './Estado'

export function Lupa() {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="10.5" cy="10.5" r="7.5" />
      <path d="m16 16 5 5" />
    </svg>
  )
}

export default function Buscador({ cerrar }) {
  const [texto, escribir] = useState('')
  const [historial, actualizar] = useState(recientes)
  const { productos, categorias, subcategorias, estado, error, cargar } = useTienda()
  const navegar = useNavigate()
  const q = texto.trim()
  const lista = buscar(productos, categorias, subcategorias, q)
  function enviar(e) {
    e.preventDefault()
    if (lista.length) recordar(q)
    cerrar()
    navegar('/catalogo' + (q && lista.length ? '?q=' + encodeURIComponent(q) : ''))
    window.scrollTo(0, 0)
  }
  return (
    <form className="rn-buscar" onSubmit={enviar} role="search">
      <label className="rn-campo">
        <Lupa />
        <input
          type="search"
          maxLength={80}
          aria-label="Buscar productos o categorías"
          placeholder="Busca un producto o categoría"
          autoComplete="off"
          value={texto}
          onChange={(e) => escribir(e.target.value)}
        />
      </label>
      <div className="rn-resultados">
        {!q && historial.length > 0 && (
          <>
            <div className="flex justify-between">
              <b>Recientes</b>
              <button
                type="button"
                className="text-brand underline"
                onClick={() => {
                  borrarRecientes()
                  actualizar([])
                }}
              >
                Borrar historial
              </button>
            </div>
            <div className="rn-chips">
              {historial.map((t) => (
                <button type="button" key={t} onClick={() => escribir(t)}>
                  {t}
                </button>
              ))}
            </div>
          </>
        )}
        {estado !== 'listo' ? (
          <Estado estado={estado} error={error} onReintentar={cargar} />
        ) : (
          <>
            {(!q || !lista.length) && categorias.length > 0 && (
              <>
                <b>Explora por categoría</b>
                <div className="rn-chips">
                  {categorias.slice(0, 6).map((c) => (
                    <Link
                      key={c.id}
                      onClick={cerrar}
                      to={'/catalogo?categoria=' + encodeURIComponent(c.id)}
                    >
                      {c.nombre}
                    </Link>
                  ))}
                </div>
              </>
            )}
            <p role="status" className="mb-2 font-bold">
              {q
                ? lista.length
                  ? lista.length + (lista.length === 1 ? ' resultado' : ' resultados')
                  : 'Sin coincidencias. Prueba con otra palabra.'
                : 'Sugerencias'}
            </p>
            {lista.slice(0, q ? 8 : 3).map((p) => (
              <Link
                key={p.id}
                className="rn-resultado"
                to={'/producto/' + p.id}
                onClick={() => {
                  recordar(q)
                  cerrar()
                }}
              >
                {p.imagenes?.[0] ? (
                  <img src={p.imagenes[0]} alt="" />
                ) : (
                  <span aria-hidden="true">{p.nombre[0]}</span>
                )}
                <div>
                  <strong>{p.nombre}</strong>
                  <small className="block">
                    {categorias.find((c) => c.id === p.categoria)?.nombre}
                  </small>
                </div>
                <b className="text-brand">{formatPrecio(p.precio)}</b>
              </Link>
            ))}
          </>
        )}
      </div>
      <button className="rc-principal">
        {q && lista.length ? 'Ver todos los resultados' : 'Explorar catálogo'}
      </button>
    </form>
  )
}
