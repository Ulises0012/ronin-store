import { Link } from 'react-router-dom'
import { useTienda } from '../store/tienda'
import { useVistos } from '../store/explorar'
import { formatPrecio } from '../utils/format'

export default function Recientes({ actual }) {
  const { ids, limpiar } = useVistos()
  const productos = useTienda((s) => s.productos)
  const vistos = ids
    .filter((id) => id !== actual)
    .map((id) => productos.find((p) => p.id === id))
    .filter(Boolean)
  if (!vistos.length) return null
  return (
    <section className="rn-recientes">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-bold">Vistos recientemente</h2>
        <button onClick={limpiar} className="text-sm font-bold text-brand underline">
          Borrar historial
        </button>
      </div>
      <div>
        {vistos.map((p) => (
          <Link key={p.id} to={'/producto/' + p.id}>
            {p.imagenes?.[0] ? (
              <img src={p.imagenes[0]} alt="" loading="lazy" decoding="async" />
            ) : (
              <span>{p.nombre[0]}</span>
            )}
            <div>
              <strong>{p.nombre}</strong>
              <b className="text-brand">{formatPrecio(p.precio)}</b>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
