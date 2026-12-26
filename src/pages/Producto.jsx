import GaleriaProducto from '../components/GaleriaProducto'
import Recientes from '../components/Recientes'
import { useVistos } from '../store/explorar'
import { useCarrito } from '../store/carrito'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTienda } from '../store/tienda'
import { usePanel } from '../store/compras'
import Favorito from '../components/Favorito'
import { colorClase } from '../utils/colores'
import { formatPrecio } from '../utils/format'
import { whatsappLink } from '../utils/whatsapp'
import { usePageTitle } from '../hooks/usePageTitle'
import Etiquetas from '../components/Etiquetas'
import ProductCard from '../components/ProductCard'
import Estado from '../components/Estado'

export default function Producto() {
  const { id } = useParams()
  const [idea, setIdea] = useState('')
  const [cantidad, cambiarCantidad] = useState(1)
  const enCarrito = useCarrito(
    (s) => s.items.find((i) => i.id === id && i.idea === idea.trim())?.cantidad ?? 0,
  )
  const limite = 50 - enCarrito
  const unidades = Math.min(cantidad, Math.max(1, limite))
  const visitar = useVistos((s) => s.visitar)
  const agregar = usePanel((s) => s.comprar)
  const subcategorias = useTienda((s) => s.subcategorias)

  const estado = useTienda((s) => s.estado)
  const error = useTienda((s) => s.error)
  const cargar = useTienda((s) => s.cargar)
  const categorias = useTienda((s) => s.categorias)
  const productos = useTienda((s) => s.productos)

  const producto = productos.find((p) => p.id === id)
  usePageTitle(producto?.nombre)
  useEffect(() => {
    if (producto) visitar(producto.id)
  }, [producto, visitar])
  const sub = subcategorias.find((s) => s.id === producto?.subcategoria)

  if (estado !== 'listo') {
    return <Estado estado={estado} error={error} onReintentar={cargar} />
  }

  if (!producto) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-16 text-center">
        <p className="font-display text-3xl">No encontramos ese producto</p>
        <Link to="/catalogo" className="mt-6 inline-block font-bold text-brand">
          Volver al catálogo
        </Link>
      </section>
    )
  }

  const cat = categorias.find((c) => c.id === producto.categoria)
  const origen = import.meta.env.DEV
    ? 'https://ronin-store.roninkore.workers.dev'
    : window.location.origin
  const enlace = new URL('/producto/' + encodeURIComponent(id), origen).href
  const compartir =
    'https://wa.me/?text=' +
    encodeURIComponent(producto.nombre + ' · ' + formatPrecio(producto.precio) + ' ' + enlace)
  const importe = formatPrecio((Math.round(producto.precio * 100) * unidades) / 100)
  const relacionados = [
    ...productos.filter((p) => p.categoria === producto.categoria && p.id !== producto.id),
    ...productos.filter((p) => p.categoria !== producto.categoria && p.id !== producto.id),
  ].slice(0, 3)

  const mensaje =
    `Hola, me interesa: ${unidades} × ${producto.nombre} (${importe}).` +
    (idea ? ` Mi idea: ${idea}` : '')

  function handleAgregar() {
    agregar(producto, idea, unidades)
    cambiarCantidad(1)
  }

  return (
    <>
      <section className="rn-producto mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-2">
        <GaleriaProducto
          producto={producto}
          alternativa={
            <div
              className={`grid aspect-square place-items-center rounded-3xl font-display text-2xl ${colorClase(cat?.color)}`}
            >
              {cat?.nombre}
            </div>
          }
        />
        <div className="min-w-0 flex flex-col gap-5">
          <Link to="/catalogo" className="font-bold text-brand">
            ← Volver al catálogo
          </Link>
          <Etiquetas lista={producto.etiquetas} />
          {sub && (
            <Link
              to={`/catalogo?categoria=${producto.categoria}&sub=${sub.id}`}
              className="font-bold text-brand"
            >
              Ver más de {sub.nombre} →
            </Link>
          )}
          <div className="flex items-start justify-between gap-2">
            <h1 className="font-display text-4xl font-bold">{producto.nombre}</h1>
            <Favorito producto={producto} />
          </div>
          <p className="text-3xl font-bold text-brand">{formatPrecio(producto.precio)}</p>
          <p className="text-lg">{producto.descripcion}</p>

          {producto.personalizable && (
            <label className="flex flex-col gap-2 font-bold">
              Cuéntanos tu idea (diseño, nombre, colores, talla...)
              <textarea
                maxLength={500}
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                rows={4}
                className="rounded-2xl border-2 border-lavender bg-card p-3 font-normal"
              />
            </label>
          )}

          <div className="rn-compra">
            <div className="rc-unidades" role="group" aria-label="Cantidad">
              <button
                aria-label="Disminuir cantidad"
                disabled={unidades <= 1}
                onClick={() => cambiarCantidad(unidades - 1)}
              >
                −
              </button>
              <span aria-live="polite">{unidades}</span>
              <button
                aria-label="Aumentar cantidad"
                disabled={unidades >= limite}
                onClick={() => cambiarCantidad(unidades + 1)}
              >
                +
              </button>
            </div>
            <button
              className="rc-principal disabled:opacity-60"
              disabled={limite <= 0}
              onClick={handleAgregar}
            >
              {limite <= 0 ? 'Ya tienes 50' : 'Agregar · ' + importe}
            </button>
          </div>

          <a
            href={whatsappLink(mensaje)}
            className="rounded-full border-2 border-lavender px-8 py-4 text-center font-bold"
          >
            Pedir solo este por WhatsApp
          </a>
          <a
            className="text-center font-bold text-brand"
            href={compartir}
            target="_blank"
            rel="noopener noreferrer"
          >
            Compartir por WhatsApp ↗
          </a>
        </div>
      </section>

      <Recientes actual={id} />
      {relacionados.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-8">
          <h2 className="font-display text-3xl font-bold">También te puede gustar</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {relacionados.map((p) => (
              <ProductCard key={p.id} producto={p} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
