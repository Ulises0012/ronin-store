import { api } from './api.js'
import { subtotal } from '../store/compras.js'

export function calcularPedido(items, punto) {
  const base = subtotal(items)
  const gratis = punto?.gratisDesde != null && base >= punto.gratisDesde
  const envio = punto ? (gratis ? 0 : punto.costo) : null
  return { subtotal: base, envio, total: Math.round((base + (envio ?? 0)) * 100) / 100 }
}

export function enviarPedido(form, usaPunto, items) {
  const body = {
    cliente: form.cliente,
    telefono: form.telefono,
    correo: form.correo,
    notas: form.notas,
    zonaId: usaPunto ? Number(form.zonaId) : null,
    items: items.map(({ id, cantidad, idea }) => ({ id, cantidad, idea })),
  }
  return api('/pedidos', { method: 'POST', body })
}
