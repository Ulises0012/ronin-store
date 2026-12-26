import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

const datos = new Map()
globalThis.window = {
  localStorage: { getItem: (k) => datos.get(k) ?? null, setItem: (k, v) => datos.set(k, v) },
  location: { origin: 'https://ronin-store.roninkore.workers.dev' },
}
const { useVistos, rangoPrecios, desplazamiento } = await import('./src/store/explorar.js')

test('filtros inclusivos, sin tope y rango inválido', () => {
  assert.equal(rangoPrecios('', '0').incluye({ precio: 0 }), true)
  assert.equal(rangoPrecios('4.99', '4.99').incluye({ precio: 4.99 }), true)
  assert.equal(rangoPrecios('5', '').incluye({ precio: 4.99 }), false)
  assert.equal(rangoPrecios('9', '8').valido, false)
  assert.equal(rangoPrecios('-1', '').valido, false)
})

test('gestos horizontales en ambos sentidos sin interceptar desplazamiento vertical', () => {
  const inicio = { clientX: 100, clientY: 100 }
  assert.equal(desplazamiento(inicio, { clientX: 18, clientY: 99 }), 1)
  assert.equal(desplazamiento(inicio, { clientX: 180, clientY: 99 }), -1)
  assert.equal(desplazamiento(inicio, { clientX: 38, clientY: 200 }), 0)
  assert.equal(desplazamiento(inicio, { clientX: 103, clientY: 98 }), 0)
})

test('historial de ocho fichas, sin duplicados y borrable', () => {
  const { visitar, limpiar } = useVistos.getState()
  for (let i = 0; i < 10; i++) visitar(String(i))
  visitar('5')
  assert.deepEqual(useVistos.getState().ids, ['5', '9', '8', '7', '6', '4', '3', '2'])
  limpiar()
  assert.deepEqual(useVistos.getState().ids, [])
})

test('catálogo, ficha, carrito y envío con API simulada', async (t) => {
  const vite = await createServer({
    server: { middlewareMode: true, watch: null, hmr: false },
    optimizeDeps: { noDiscovery: true },
    appType: 'custom',
  })
  t.after(() => vite.close())
  const load = (p) => vite.ssrLoadModule('/src/' + p)
  const { useTienda } = await load('store/tienda.js')
  const { useCarrito } = await load('store/carrito.js')
  const { usePanel } = await load('store/compras.js')
  const { calcularPedido, enviarPedido } = await load('utils/pedido.js')
  const { default: Catalogo } = await load('pages/Catalogo.jsx')
  const { default: Producto } = await load('pages/Producto.jsx')
  const { default: Carrito } = await load('pages/Carrito.jsx')
  const taza = {
    id: 'taza',
    nombre: 'Taza azul',
    descripcion: 'Cerámica',
    precio: 4.99,
    imagenes: ['foto.webp', 'reverso.webp'],
    personalizable: true,
  }
  useTienda.setState({
    estado: 'listo',
    productos: [taza, { ...taza, id: 'otra', nombre: 'Otra taza', precio: 10 }],
  })
  function vista(url, path, C) {
    for (const s of [useTienda, useCarrito]) Object.assign(s.getInitialState(), s.getState())
    return renderToStaticMarkup(
      h(
        MemoryRouter,
        { initialEntries: [url] },
        h(Routes, null, h(Route, { path, element: h(C) })),
      ),
    )
  }
  const catalogo = vista('/catalogo?min=4&max=6', '/catalogo', Catalogo)
  assert.match(catalogo, /Taza azul/)
  assert.doesNotMatch(catalogo, /Otra taza/)
  const ficha = vista('/producto/taza', '/producto/:id', Producto)
  assert.match(ficha, /Ampliar fotografía/)
  assert.match(ficha, /Compartir por WhatsApp/)
  assert.match(ficha, /Aumentar cantidad/)
  usePanel.getState().comprar(taza, 'Ronin', 3)
  usePanel.getState().comprar(taza, 'Ronin', 2)
  usePanel.getState().comprar(taza, 'Ronin', 46)
  const items = useCarrito.getState().items
  assert.equal(items[0].cantidad, 5)
  const carrito = vista('/carrito', '/carrito', Carrito)
  assert.match(carrito, /foto.webp/)
  assert.match(carrito, /Resumen del pedido/)
  assert.match(carrito, /24.95/)
  assert.match(carrito, /form="rn-entrega"/)
  assert.equal(calcularPedido(items, null).envio, null)
  assert.equal(calcularPedido(items, { costo: 3.5, gratisDesde: 25 }).total, 28.45)
  assert.equal(calcularPedido(items, { costo: 3.5, gratisDesde: 24.95 }).envio, 0)
  t.mock.method(globalThis, 'fetch', async (url, opciones) => {
    assert.ok(url.endsWith('/api/pedidos'))
    assert.equal(opciones.method, 'POST')
    const solicitud = JSON.parse(opciones.body)
    assert.equal(solicitud.zonaId, 2)
    assert.deepEqual(solicitud.items, [{ id: 'taza', cantidad: 5, idea: 'Ronin' }])
    return Response.json({ codigo: 'PRUEBA' })
  })
  const respuesta = await enviarPedido(
    { cliente: 'Prueba', telefono: '70000000', zonaId: '2', notas: '', correo: '' },
    true,
    items,
  )
  assert.equal(respuesta.codigo, 'PRUEBA')
})
