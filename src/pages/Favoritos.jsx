import { Link } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'
import { useTienda } from '../store/tienda'
import { useFavoritos } from '../store/compras'
import ProductCard from '../components/ProductCard'
import Estado from '../components/Estado'

export default function Favoritos() {
  usePageTitle('Favoritos')
  const { productos, estado, error, cargar } = useTienda()
  const ids = useFavoritos((s) => s.ids)
  const alternar = useFavoritos((s) => s.alternar)
  const porId = new Map(productos.map((p) => [p.id, p]))
  const disponibles = ids.map((id) => porId.get(id)).filter(Boolean)
  const ausentes = ids.filter((id) => !porId.has(id))
  if (estado !== 'listo') return <Estado estado={estado} error={error} onReintentar={cargar} />
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-display text-4xl font-bold">Mis favoritos</h1>
      <p className="my-4">
        {ids.length
          ? 'Guardados en este navegador.'
          : 'Toca el corazón de un producto para guardarlo aquí.'}
      </p>
      <Link to="/catalogo" className="font-bold text-brand">
        Ver catálogo →
      </Link>
      {ausentes.length > 0 && (
        <p className="mt-5">
          Hay {ausentes.length} sin disponibilidad.{' '}
          <button className="underline" onClick={() => ausentes.forEach(alternar)}>
            Quitarlos de favoritos
          </button>
        </p>
      )}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
        {disponibles.map((p) => (
          <ProductCard producto={p} key={p.id} />
        ))}
      </div>
    </section>
  )
}
