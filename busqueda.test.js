import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buscar, recordar, recientes, borrarRecientes } from './src/utils/busqueda.js'

const productos = [
  {
    nombre: 'Taza',
    categoria: 'otaku',
    subcategoria: 2,
    descripcion: 'Café azul',
    etiquetas: ['Nuevo'],
  },
  { nombre: 'Café', categoria: 'otro' },
]
const encontrar = (q) =>
  buscar(productos, [{ id: 'otaku', nombre: 'Animé' }], [{ id: 2, nombre: 'Regalos' }], q).map(
    (p) => p.nombre,
  )
test('prioriza nombres y reconoce tildes, espacios y mayúsculas', () => {
  assert.deepEqual(encontrar('  CAFE  '), ['Café', 'Taza'])
  assert.deepEqual(encontrar('azul    TAZA'), ['Taza'])
})
test('combina categorías, secciones y etiquetas', () => {
  assert.deepEqual(encontrar('anime regalos nuevo'), ['Taza'])
  assert.deepEqual(encontrar('inexistente'), [])
  assert.equal(encontrar('').length, 2)
})
test('historial local sin duplicados y con borrado', () => {
  const memoria = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k) => memoria.get(k),
      setItem: (k, v) => memoria.set(k, v),
      removeItem: (k) => memoria.delete(k),
    },
  })
  for (const t of ['Café', 'taza', ' cafe ', '   ']) recordar(t)
  assert.deepEqual(recientes(), ['cafe', 'taza'])
  for (const t of ['uno', 'dos', 'tres', 'cuatro']) recordar(t)
  assert.equal(recientes().length, 5)
  borrarRecientes()
  assert.deepEqual(recientes(), [])
})
