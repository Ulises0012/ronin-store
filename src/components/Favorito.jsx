import { useFavoritos, useAviso } from '../store/compras'

export function Corazon({ lleno = false }) {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      fill={lleno ? 'currentColor' : 'none'}
    >
      <path d="M12 21S2 14.5 2 8.4A5.4 5.4 0 0 1 12 5.5a5.4 5.4 0 0 1 10 2.9C22 14.5 12 21 12 21Z" />
    </svg>
  )
}

export default function Favorito({ producto }) {
  const guardado = useFavoritos((s) => s.ids.includes(producto.id))
  const alternar = useFavoritos((s) => s.alternar)
  const titulo = guardado ? 'Quitar de favoritos' : 'Guardar en favoritos'
  return (
    <button
      type="button"
      aria-pressed={guardado}
      aria-label={titulo + ' · ' + producto.nombre}
      className="rc-favorito"
      title={titulo}
      onClick={() => {
        alternar(producto.id)
        useAviso.getState().mostrar(guardado?'Quitado de favoritos':'Guardado en favoritos')
      }}
    >
      <Corazon lleno={guardado} />
    </button>
  )
}
