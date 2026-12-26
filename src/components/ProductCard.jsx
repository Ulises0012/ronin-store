import { Link } from 'react-router-dom'
import { useTienda } from '../store/tienda'
import { usePanel } from '../store/compras'
import { colorClase } from '../utils/colores'
import { formatPrecio } from '../utils/format'
import Favorito from './Favorito'
import Etiquetas from './Etiquetas'

export default function ProductCard({ producto }) {
  const cat = useTienda((s) => s.categorias.find((c) => c.id === producto.categoria))
  const { comprar, verProducto } = usePanel()
  const [foto, segunda] = producto.imagenes ?? []
  const url = '/producto/' + producto.id
  return (
    <article className="ronin-ficha flex flex-col">
      <div className="rc-fotos relative">
        <Link
          to={url}
          aria-label={producto.nombre}
          className={'grid aspect-square place-items-center ' + colorClase(cat?.color)}
        >
          {foto ? <img src={foto} alt="" loading="lazy" /> : <strong>{cat?.nombre}</strong>}
          {foto && segunda && (
            <img
              className="rc-segunda"
              src={segunda}
              loading="lazy"
              alt=""
              onError={(e) => {
                e.currentTarget.hidden = true
              }}
            />
          )}
        </Link>
        <Etiquetas
          lista={producto.etiquetas}
          className="pointer-events-none absolute left-2 right-14 top-2"
        />
        <Favorito producto={producto} />
      </div>
      <span className="ronin-ref">{cat?.nombre}</span>
      <h3 className="font-display text-xl font-semibold">
        <Link to={url}>{producto.nombre}</Link>
      </h3>
      <p className="mt-auto pt-2 text-lg font-bold text-brand">{formatPrecio(producto.precio)}</p>
      <footer className="rc-acciones">
        <button
          type="button"
          aria-label={'Vista rápida de ' + producto.nombre}
          title="Vista rápida"
          onClick={() => verProducto(producto)}
          aria-haspopup="dialog"
        >
          <svg
            aria-hidden="true"
            width="21"
            height="21"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.8"
            fill="none"
          >
            <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </button>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => (producto.personalizable ? verProducto(producto) : comprar(producto))}
        >
          {producto.personalizable ? 'Personalizar' : '+ Agregar'}
        </button>
      </footer>
    </article>
  )
}
