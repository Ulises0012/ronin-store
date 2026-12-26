import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Corazon } from './Favorito'
import { Lupa } from './Buscador'
import { usePanel, useFavoritos } from '../store/compras'
import { useCarrito } from '../store/carrito'

function Icono({ d }) {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
    >
      <path d={d} />
    </svg>
  )
}

export function BarraMovil({ cerrarMenu }) {
  const { verCarrito, buscar, panel } = usePanel()
  const total = useFavoritos((s) => s.ids.length)
  const cantidad = useCarrito((s) => s.items.reduce((n, i) => n + i.cantidad, 0))
  const { pathname } = useLocation()
  return (
    <nav className="rn-movil" aria-label="Accesos rápidos">
      <NavLink to="/" end onClick={cerrarMenu}>
        <Icono d="M3 10 12 3l9 7v11h-6v-7H9v7H3Z" />
        Inicio
      </NavLink>
      <button
        aria-haspopup="dialog"
        onClick={() => {
          cerrarMenu()
          buscar()
        }}
      >
        <Lupa />
        Buscar
      </button>
      <NavLink to="/catalogo" onClick={cerrarMenu}>
        <Icono d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" />
        Catálogo
      </NavLink>
      <NavLink to="/favoritos" onClick={cerrarMenu}>
        <Corazon lleno={total > 0} />
        Favoritos{total > 0 && <b>{total}</b>}
      </NavLink>
      <button
        aria-haspopup="dialog"
        aria-current={pathname === '/carrito' ? 'page' : undefined}
        aria-expanded={panel?.tipo === 'carrito'}
        onClick={() => {
          cerrarMenu()
          verCarrito()
        }}
      >
        <Icono d="M2 3h3l3 12h11l3-9H6M8 15l-1 3h12M9 21h.1M18 21h.1" />
        Carrito{cantidad > 0 && <b key={cantidad}>{cantidad}</b>}
      </button>
    </nav>
  )
}

export function VolverArriba() {
  const [visible, mostrar] = useState(false)
  useEffect(() => {
    const revisar = () => mostrar(window.scrollY > 550)
    revisar()
    window.addEventListener('scroll', revisar, { passive: true })
    return () => window.removeEventListener('scroll', revisar)
  }, [])
  if (!visible) return null
  return (
    <button
      className="rn-arriba"
      aria-label="Volver arriba"
      onClick={() => {
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'instant'
            : 'smooth',
        })
        document.querySelector('.ronin header a')?.focus({ preventScroll: true })
      }}
    >
      <Icono d="M5 12l7-7 7 7M12 5v15" />
    </button>
  )
}
