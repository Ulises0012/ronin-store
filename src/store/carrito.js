import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useCarrito = create(
  persist(
    (set) => ({
      items: [],

      agregar: (producto, idea = '', cantidad = 1) =>
        set((state) => {
          const nota = idea.trim()
          const key = `${producto.id}::${nota}`
          const existe = state.items.find((i) => i.key === key)

          if (
            !Number.isInteger(cantidad) ||
            cantidad < 1 ||
            cantidad + (existe?.cantidad ?? 0) > 50 ||
            (!existe && state.items.length >= 30)
          )
            return state
          if (existe) {
            return {
              items: state.items.map((i) =>
                i.key === key ? { ...i, cantidad: i.cantidad + cantidad } : i,
              ),
            }
          }

          return {
            items: [
              ...state.items,
              {
                key,
                id: producto.id,
                nombre: producto.nombre,
                precio: producto.precio,
                idea: nota,
                cantidad,
              },
            ],
          }
        }),

      cambiarCantidad: (key, delta) =>
        set((state) => ({
          items: state.items
            .map((i) => (i.key === key ? { ...i, cantidad: Math.min(50, i.cantidad + delta) } : i))
            .filter((i) => i.cantidad > 0),
        })),

      quitar: (key) => set((state) => ({ items: state.items.filter((i) => i.key !== key) })),

      vaciar: () => set({ items: [] }),
    }),
    { name: 'ronin-core-carrito' },
  ),
)
