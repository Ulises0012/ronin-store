import { BarraMovil } from './Accesos'
import { Lupa } from './Buscador'
import { Corazon } from './Favorito'
import { useFavoritos, usePanel } from '../store/compras'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useCarrito } from '../store/carrito'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'

const links = [
  { to: '/catalogo', label: 'Catálogo' },
  { to: '/personalizar', label: 'Personalizar' },
  { to: '/preguntas', label: 'Preguntas' },
  { to: '/contacto', label: 'Contacto' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const total = useFavoritos((s) => s.ids.length)
  const buscar = usePanel((s) => s.buscar)
  const verCarrito = usePanel((s) => s.verCarrito)
  const cantidad = useCarrito((s) => s.items.reduce((suma, i) => suma + i.cantidad, 0))

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-white/10 bg-night text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link onClick={() => setOpen(false)} to="/" aria-label="Ir al inicio">
            <Logo />
          </Link>

          <nav className="hidden gap-8 font-bold lg:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className="hover:text-pop">
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              className="rn-lupa"
              aria-label="Buscar productos"
              aria-haspopup="dialog"
              onClick={() => {
                setOpen(false)
                buscar()
              }}
            >
              <Lupa />
            </button>
            <ThemeToggle />
            <NavLink
              to="/favoritos"
              className="rc-guardados"
              aria-label={'Favoritos, ' + total}
              title="Mis favoritos"
              onClick={() => setOpen(false)}
            >
              <Corazon lleno={total > 0} />
              {total > 0 && <span>{total}</span>}
            </NavLink>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => {
                setOpen(false)
                verCarrito()
              }}
              aria-label={`Carrito, ${cantidad} artículos`}
              className="ronin-carrito flex min-h-11 items-center gap-2 rounded-full bg-aqua px-4 font-bold text-night"
            >
              <svg
                aria-hidden="true"
                width="23"
                height="23"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2 3h3l3 12h11l3-9H6M8 15l-1 3h12" />
                <circle cx="9" cy="21" r="1.35" fill="currentColor" stroke="none" />
                <circle cx="18" cy="21" r="1.35" fill="currentColor" stroke="none" />
              </svg>
              <span className="hidden sm:inline">Carrito</span>
              <span aria-live="polite">
                <span className="ronin-cuenta" key={cantidad}>
                  {cantidad}
                </span>
              </span>
            </button>
            <button
              className="min-h-11 rounded-full bg-white/15 px-5 font-bold lg:hidden"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
            >
              Menú
            </button>
          </div>
        </div>

        {open && (
          <nav className="flex flex-col gap-4 px-4 pb-4 font-bold lg:hidden">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)}>
                {l.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>
      <BarraMovil cerrarMenu={() => setOpen(false)} />
    </>
  )
}
