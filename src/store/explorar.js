import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useVistos = create(
  persist(
    (set) => ({
      ids: [],
      visitar: (id) =>
        set((s) =>
          s.ids[0] === id ? s : { ids: [id, ...s.ids.filter((x) => x !== id)].slice(0, 8) },
        ),
      limpiar: () => set({ ids: [] }),
    }),
    { name: 'ronin-vistos' },
  ),
)

export function rangoPrecios(min, max) {
  const desde = min === '' ? 0 : Number(min)
  const hasta = max === '' ? Infinity : Number(max)
  const valido =
    Number.isFinite(desde) && desde >= 0 && (max === '' || Number.isFinite(hasta)) && hasta >= desde
  return { valido, incluye: (p) => valido && p.precio >= desde && p.precio <= hasta }
}

export function desplazamiento(inicio, fin) {
  if (!inicio || !fin) return 0
  const dx = inicio.clientX - fin.clientX
  const dy = inicio.clientY - fin.clientY
  return Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4 ? Math.sign(dx) : 0
}
