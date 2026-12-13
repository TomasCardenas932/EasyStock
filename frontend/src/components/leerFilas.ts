import type { FilaExcel } from '../api/productos.js'

// Lectura de las filas de un Excel para CargaExcel.tsx. Va aparte, sin React,
// para probarla con node --test (leerFilas.test.js).

// texto: el valor viaja como texto, por ejemplo el codigo.
export type Columna = { titulo: string; campo: string; obligatoria?: boolean; texto?: boolean }

// Lo que sale de leer el archivo: los errores, o la lista para el backend con
// la fila del Excel de cada articulo.
export type Leido =
  | { errores: string[]; productos?: undefined; filas?: undefined }
  | { errores?: undefined; productos: FilaExcel[]; filas: number[] }

const normalizar = (texto: unknown) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()

const vacia = (celda: unknown) => celda == null || String(celda).trim() === ''

// Arma la lista que recibe el backend y, en paralelo, la fila del Excel de
// cada articulo para ubicar los errores. Las columnas se buscan en la primera
// fila sin importar mayusculas, tildes ni el orden. Las filas vacias se
// saltean. El backend valida los valores; aca solo se ordenan las columnas.
export const leerFilas = ([encabezado = [], ...datos]: unknown[][], columnas: Columna[]): Leido => {
  const titulos = encabezado.map(normalizar)
  const indices: Record<string, number> = Object.fromEntries(
    columnas.map(({ titulo, campo }) => [campo, titulos.indexOf(titulo)]),
  )
  const faltantes = columnas.filter(({ campo, obligatoria }) => obligatoria && indices[campo] < 0)
  if (faltantes.length > 0) {
    const nombres = faltantes.map(({ titulo }) => `"${titulo}"`).join(', ')
    return { errores: [`Falta en la primera fila la columna ${nombres}.`] }
  }

  const productos: FilaExcel[] = []
  const filas: number[] = []
  datos.forEach((fila, posicion) => {
    const celda = (campo: string) => (indices[campo] < 0 ? null : fila[indices[campo]])
    if (columnas.every(({ campo }) => vacia(celda(campo)))) return

    // Vacia viaja sin valor (obligatoria) o como null (opcional): el backend
    // responde "es obligatorio" en vez de "debe ser un numero".
    productos.push(
      Object.fromEntries(
        columnas.map(({ campo, obligatoria, texto }) => {
          const valor = celda(campo)
          if (vacia(valor)) return [campo, obligatoria ? undefined : null]
          return [campo, texto ? String(valor).trim() : valor]
        }),
      ),
    )
    filas.push(posicion + 2)
  })

  if (productos.length === 0) {
    return { errores: ['El archivo no tiene articulos debajo de la primera fila.'] }
  }
  return { productos, filas }
}
