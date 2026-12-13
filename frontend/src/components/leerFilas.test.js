// Pruebas de leerFilas (npm test): node corre el .ts directamente, sin
// compilar. Si una columna se ubica mal, el backend igual recibe numeros
// validos y guarda la lista entera con los datos cambiados de lugar.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { leerFilas } from './leerFilas.ts'

// Las de la carga de articulos nuevos (productos/ImportarProductos.tsx).
const COLUMNAS = [
  { titulo: 'codigo', campo: 'codigo', obligatoria: true, texto: true },
  { titulo: 'nombre', campo: 'nombre', obligatoria: true, texto: true },
  { titulo: 'costo', campo: 'costo', obligatoria: true },
  { titulo: 'precio al publico', campo: 'precioPublico' },
]

test('Columnas en otro orden, con mayusculas, tildes y espacios de mas', () => {
  const leido = leerFilas(
    [
      [' Precio al   Público', 'CÓDIGO', 'Costo', 'Nombre'],
      [1500, ' FIL-0001 ', 1000, 'Filtro de aceite'],
    ],
    COLUMNAS,
  )

  assert.deepEqual(leido, {
    productos: [{ codigo: 'FIL-0001', nombre: 'Filtro de aceite', costo: 1000, precioPublico: 1500 }],
    filas: [2],
  })
})

test('Las filas vacias se saltean y cada articulo conserva su fila del Excel', () => {
  const leido = leerFilas(
    [
      ['codigo', 'nombre', 'costo', 'precio al publico'],
      ['A-1', 'Uno', 10, 15],
      [null, '', '  ', null],
      ['A-2', 'Dos', 20, 25],
    ],
    COLUMNAS,
  )

  assert.deepEqual(leido.productos.map(({ codigo }) => codigo), ['A-1', 'A-2'])
  assert.deepEqual(leido.filas, [2, 4])
})

test('Celda vacia: la obligatoria viaja sin valor y la opcional como null', () => {
  const leido = leerFilas(
    [
      ['codigo', 'nombre', 'costo', 'precio al publico'],
      ['A-1', 'Uno', '', ' '],
    ],
    COLUMNAS,
  )

  assert.deepEqual(leido.productos, [
    { codigo: 'A-1', nombre: 'Uno', costo: undefined, precioPublico: null },
  ])
})

test('Sin la columna opcional, el valor viaja como null', () => {
  const leido = leerFilas([['codigo', 'nombre', 'costo'], [7, 'Siete', 70]], COLUMNAS)

  assert.deepEqual(leido.productos, [{ codigo: '7', nombre: 'Siete', costo: 70, precioPublico: null }])
})

test('Falta una columna obligatoria', () => {
  const leido = leerFilas([['codigo', 'precio al publico'], ['A-1', 15]], COLUMNAS)

  assert.deepEqual(leido, { errores: ['Falta en la primera fila la columna "nombre", "costo".'] })
})

test('Sin articulos debajo del encabezado', () => {
  const leido = leerFilas([['codigo', 'nombre', 'costo'], [null, null, null]], COLUMNAS)

  assert.deepEqual(leido, { errores: ['El archivo no tiene articulos debajo de la primera fila.'] })
})
