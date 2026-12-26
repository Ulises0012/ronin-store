import Buscador from './Buscador'
import Aviso from './Aviso'
import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useCarrito } from '../store/carrito'
import { useTienda } from '../store/tienda'
import { subtotal, usePanel } from '../store/compras'
import { formatPrecio } from '../utils/format'
import Favorito from './Favorito'
import './compras.css'

function Vista({ producto, cerrar }) {
  const [foto, cambiar] = useState(0)
  const [idea, escribir] = useState('')
  const comprar = usePanel((s) => s.comprar)
  const fotos = producto.imagenes ?? []
  return (
    <div className="rc-vista">
      {fotos.length > 0 && (
        <div>
          <img
            key={fotos[foto]}
            src={fotos[foto]}
            alt={producto.nombre}
            className="aspect-square w-full rounded-3xl object-cover"
          />
          {fotos.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto p-1">
              {fotos.map((url, i) => (
                <button
                  key={url}
                  aria-label={'Ver foto ' + (i + 1)}
                  aria-pressed={foto === i}
                  className="size-14 shrink-0 overflow-hidden rounded-xl aria-pressed:ring-2 aria-pressed:ring-brand"
                  onClick={() => cambiar(i)}
                >
                  <img src={url} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-2xl font-bold">{producto.nombre}</h3>
          <Favorito producto={producto} />
        </div>
        <b className="text-xl text-brand">{formatPrecio(producto.precio)}</b>
        <p>{producto.descripcion}</p>
        {producto.personalizable && (
          <label className="font-bold">
            Cuéntanos tu idea
            <textarea
              className="mt-2 block w-full rounded-2xl border border-lavender bg-card p-3 font-normal"
              value={idea}
              maxLength={500}
              rows={3}
              placeholder="Nombre, color, talla o diseño"
              onChange={(e) => escribir(e.target.value)}
            />
          </label>
        )}
        <button className="rc-principal" onClick={() => comprar(producto, idea)}>
          Agregar al carrito
        </button>
        <Link
          className="text-center font-bold text-brand"
          onClick={cerrar}
          to={'/producto/' + producto.id}
        >
          Ver ficha completa ↗
        </Link>
      </div>
    </div>
  )
}

function hayPedido() {
  try {
    return Boolean(sessionStorage.getItem('ronin-ultimo-pedido'))
  } catch {
    return false
  }
}

function Bolsa({ aviso, cerrar }) {
  const { items, quitar, cambiarCantidad } = useCarrito()
  const productos = useTienda((s) => s.productos)
  const { pathname } = useLocation()
  if (!items.length)
    return (
      <div className="m-auto p-8 text-center">
        <h3 className="mb-3 font-display text-2xl font-bold">Tu carrito está vacío</h3>
        <Link className="rc-principal" to="/catalogo" onClick={cerrar}>
          Explorar catálogo
        </Link>
        {hayPedido() && (
          <Link className="mt-4 block text-brand" to="/carrito" onClick={cerrar}>
            Ver último pedido
          </Link>
        )}
      </div>
    )
  return (
    <>
      <div className="rc-lineas">
        {aviso && <p role="alert">{aviso}</p>}

        {items.map((i) => {
          const url = productos.find((p) => p.id === i.id)?.imagenes?.[0]
          return (
            <article key={i.key} className="rc-linea">
              <Link
                to={'/producto/' + i.id}
                onClick={cerrar}
                aria-label={i.nombre}
                className="grid aspect-square place-items-center overflow-hidden rounded-2xl bg-lavender"
              >
                {url ? <img src={url} alt="" className="size-full object-cover" /> : i.nombre[0]}
              </Link>
              <div>
                <div className="flex justify-between gap-2">
                  <strong>{i.nombre}</strong>
                  <b>{formatPrecio(i.precio * i.cantidad)}</b>
                </div>
                {i.idea && <p className="mt-1 text-sm">{i.idea}</p>}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="rc-unidades">
                    <button
                      disabled={i.cantidad <= 1}
                      aria-label={'Restar una unidad de ' + i.nombre}
                      onClick={() => cambiarCantidad(i.key, -1)}
                    >
                      −
                    </button>
                    <span>{i.cantidad}</span>
                    <button
                      disabled={i.cantidad >= 50}
                      aria-label={'Sumar una unidad de ' + i.nombre}
                      onClick={() => cambiarCantidad(i.key, 1)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    className="text-sm font-bold text-brand underline"
                    onClick={() => quitar(i.key)}
                  >
                    Quitar
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
      <div className="rc-total">
        <strong aria-live="polite" className="flex justify-between text-xl">
          Subtotal <span>{formatPrecio(subtotal(items))}</span>
        </strong>
        <p className="mb-4 mt-1 text-sm">El envío se calcula al elegir la entrega.</p>
        <Link className="rc-principal" to="/carrito" onClick={cerrar}>
          {pathname === '/carrito' ? 'Volver al pedido' : 'Continuar con el pedido →'}
        </Link>
        <button className="mt-3 w-full py-1 font-bold text-brand" onClick={cerrar}>
          Seguir viendo
        </button>
      </div>
    </>
  )
}

export default function PanelCompras() {
  const { panel, cerrar } = usePanel()
  const ref = useRef(null)
  const { key } = useLocation()
  const abierto = Boolean(panel)
  useLayoutEffect(() => {
    if (!abierto) return
    const el = ref.current
    el.showModal()
    const anterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = anterior
    }
  }, [abierto])
  useLayoutEffect(() => {
    cerrar()
  }, [key, cerrar])
  useLayoutEffect(() => {
    if (panel)
      ref.current
        .querySelector(panel.tipo === 'buscar' ? 'input[type=search]' : '.rc-cerrar')
        ?.focus()
  }, [panel])
  if (!panel) return <Aviso />
  const buscando = panel.tipo === 'buscar'
  const bolsa = panel.tipo === 'carrito'
  return (
    <dialog
      ref={ref}
      aria-labelledby="rc-titulo"
      className={'rc-panel ' + (bolsa ? 'rc-bolsa' : 'rc-modal')}
      onCancel={cerrar}
      onClick={(e) => {
        if (e.target === e.currentTarget) cerrar()
      }}
    >
      <div className="rc-contenido">
        <div className="rc-cabecera">
          <h2 id="rc-titulo" className="font-display text-2xl font-bold">
            {buscando ? 'Buscar en Ronin' : bolsa ? 'Tu carrito' : 'Vista rápida'}
          </h2>
          <button className="rc-cerrar" aria-label="Cerrar" onClick={cerrar}>
            ×
          </button>
        </div>
        <Aviso />
        {buscando ? (
          <Buscador cerrar={cerrar} />
        ) : bolsa ? (
          <Bolsa aviso={panel.aviso} cerrar={cerrar} />
        ) : (
          <Vista producto={panel.producto} cerrar={cerrar} />
        )}
      </div>
    </dialog>
  )
}
