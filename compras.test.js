import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { createServer } from 'vite'

const datos = new Map()
globalThis.window = {
  localStorage: {
    getItem: (k) => datos.get(k) ?? null,
    setItem: (k, v) => datos.set(k, v),
  },
}
const { usePanel, useFavoritos, subtotal } = await import('./src/store/compras.js')
const { useCarrito } = await import('./src/store/carrito.js')
const taza = {
  id: 'taza',
  nombre: 'Taza',
  precio: 4.99,
  imagenes: ['a.webp', 'b.webp'],
  personalizable: true,
}

test('favoritos persistentes, sin duplicados', async () => {
  useFavoritos.getState().alternar(taza.id)
  const nuevo = await import('./src/store/compras.js?recarga')
  assert.deepEqual(nuevo.useFavoritos.getState().ids, ['taza'])
  useFavoritos.getState().alternar(taza.id)
  assert.deepEqual(useFavoritos.getState().ids, [])
})

test('vista rápida, cantidades, ideas independientes y subtotal', () => {
  const { verProducto, comprar, cerrar } = usePanel.getState()
  verProducto(taza)
  assert.equal(usePanel.getState().panel.tipo, 'vista')
  comprar(taza, ' Azul ')
  comprar(taza, 'Azul')
  comprar(taza, 'Verde')
  assert.equal(usePanel.getState().panel.tipo, 'carrito')
  const { items, cambiarCantidad, quitar } = useCarrito.getState()
  assert.equal(items.length, 2)
  assert.equal(items[0].cantidad, 2)
  assert.equal(subtotal(items), 14.97)
  cambiarCantidad(items[0].key, -1)
  quitar(items[1].key)
  cerrar()
  assert.equal(usePanel.getState().panel, null)
  assert.equal(subtotal(useCarrito.getState().items), 4.99)
  useCarrito.getState().vaciar()
})

test('límite de cantidad al agregar desde tarjetas', () => {
  for (let i = 0; i < 51; i++) usePanel.getState().comprar(taza)
  assert.equal(useCarrito.getState().items[0].cantidad, 50)
  assert.match(usePanel.getState().panel.aviso, /50/)
  useCarrito.getState().vaciar()
})

test('renderiza tarjetas, favoritos, vista previa y carrito sin consultar la API', async () => {
  const vite = await createServer({
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: 'custom',
  })
  try {
    const load = (p) => vite.ssrLoadModule('/src/' + p)
    const { useTienda } = await load('store/tienda.js')
    const { usePanel: panel, useFavoritos: fav } = await load('store/compras.js')
    const { default: Panel } = await load('components/PanelCompras.jsx')
    const { default: Favoritos } = await load('pages/Favoritos.jsx')
    const { default: Carrito } = await load('pages/Carrito.jsx')

    const { useCarrito: carrito } = await load('store/carrito.js')
    // En el renderizado del servidor Zustand utiliza la instantánea inicial.
    const html = (C) => {
      for (const store of [useTienda, panel, fav, carrito])
        Object.assign(store.getInitialState(), store.getState())
      return renderToStaticMarkup(createElement(MemoryRouter, null, createElement(C)))
    }
    useTienda.setState({ productos: [taza], estado: 'listo' })
    fav.getState().alternar(taza.id)
    assert.match(html(Favoritos), /Vista rápida de Taza/)
    const { BarraMovil } = await load('components/Accesos.jsx')
    const accesos = html(BarraMovil)
    for (const etiqueta of ['Inicio', 'Buscar', 'Catálogo', 'Favoritos', 'Carrito'])
      assert.ok(accesos.includes(etiqueta))
    panel.getState().buscar()
    const buscador = html(Panel)
    assert.match(buscador, /Buscar en Ronin/)
    assert.match(buscador, /producto\/taza/)
    assert.ok(buscador.includes('4.99'))
    panel.getState().verProducto(taza)
    assert.match(html(Panel), /Cuéntanos tu idea/)
    panel.getState().comprar(taza, 'Azul')
    assert.match(html(Panel), /Continuar con el pedido/)
    globalThis.sessionStorage = { getItem: () => JSON.stringify({ codigo: 'anterior' }) }
    assert.match(html(Carrito), /Azul/)
  } finally {
    await vite.close()
  }
})
