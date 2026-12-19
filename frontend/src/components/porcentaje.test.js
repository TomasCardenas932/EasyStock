import { test } from 'node:test'
import assert from 'node:assert/strict'
import { precioConPorcentaje } from './porcentaje.ts'

test('El precio es el costo mas el porcentaje, en pesos enteros', () => {
  assert.equal(precioConPorcentaje('1000', '50'), 1500)
  assert.equal(precioConPorcentaje('1000', '0'), 1000)
  assert.equal(precioConPorcentaje('150', '15'), 173)
  assert.equal(precioConPorcentaje(' 3333 ', '7,5'), 3583)
  assert.equal(precioConPorcentaje('35000', '54.286'), 54000)
  assert.equal(precioConPorcentaje('1000', '-10'), 900)
})

test('Sin costo o con un porcentaje no valido no hay precio', () => {
  for (const [costo, porcentaje] of [['', '50'], ['abc', '50'], ['1000', ''], ['1000', '7,'], ['1000', '-']]) {
    assert.equal(precioConPorcentaje(costo, porcentaje), null)
  }
})
