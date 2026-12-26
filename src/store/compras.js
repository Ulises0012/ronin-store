import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useCarrito } from './carrito.js'

export const useFavoritos = create(
  persist(
    (set) => ({
      ids: [],
      alternar: (id) =>
        set(({ ids }) => ({
          ids: ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids],
        })),
    }),
    { name: 'ronin-favoritos' },
  ),
)

export const usePanel = create((set) => ({
  panel: null,
  buscar: () => set({ panel: { tipo: 'buscar' } }),
  cerrar: () => set({ panel: null }),
  verCarrito: () => set({ panel: { tipo: 'carrito' } }),
  verProducto: (producto) => set({ panel: { tipo: 'vista', producto } }),
  comprar: (producto, idea = '', cantidad = 1) => {
    const { items, agregar } = useCarrito.getState()
    const linea = items.find((i) => i.id === producto.id && i.idea === idea.trim())
    if (
      !Number.isInteger(cantidad) ||
      cantidad < 1 ||
      cantidad + (linea?.cantidad ?? 0) > 50 ||
      (!linea && items.length >= 30)
    ) {
      set({
        panel: {
          tipo: 'carrito',
          aviso:
            linea || cantidad > 50
              ? 'Máximo de 50 unidades por artículo.'
              : 'Máximo de 30 artículos distintos por pedido.',
        },
      })
      return
    }
    agregar(producto, idea, cantidad)
    useAviso.getState().mostrar('Agregaste ' + cantidad + ' × ' + producto.nombre)
    set({ panel: { tipo: 'carrito' } })
  },
}))

export const useAviso = create((set) => ({
  mensaje: null,
  mostrar: (texto) => set({ mensaje: { texto } }),
  limpiar: () => set({ mensaje: null }),
}))

export function subtotal(items) {
  return items.reduce((total, i) => total + Math.round(i.precio * 100) * i.cantidad, 0) / 100
}
