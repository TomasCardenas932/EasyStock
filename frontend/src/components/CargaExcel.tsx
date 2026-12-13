import { useId, useState, type ChangeEvent, type ReactNode, type SubmitEvent } from 'react'
import { readSheet } from 'read-excel-file/browser'
import Modal from './Modal.jsx'
import { ApiError } from '../api/http.js'
import type { FilaExcel } from '../api/productos.js'
import Boton from './Boton.jsx'
import { ACCIONES, AYUDA, CAMPO, CONTROL, DESCRIPCION, ERROR_GENERAL, EXITO, FORM } from '../clases.js'

// texto: el valor viaja como texto, por ejemplo el codigo.
type Columna = { titulo: string; campo: string; obligatoria?: boolean; texto?: boolean }

// Lo que sale de leer el archivo: los errores, o la lista para el backend con
// la fila del Excel de cada articulo.
type Leido =
  | { errores: string[]; productos?: undefined; filas?: undefined }
  | { errores?: undefined; productos: FilaExcel[]; filas: number[] }

// Errores que se muestran como maximo: el resto se resume en una linea.
const MAX_ERRORES = 20

const normalizar = (texto: unknown) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()

const articulos = (cantidad: number) => (cantidad === 1 ? '1 articulo' : `${cantidad} articulos`)

const vacia = (celda: unknown) => celda == null || String(celda).trim() === ''

// Arma la lista que recibe el backend y, en paralelo, la fila del Excel de
// cada articulo para ubicar los errores. Las columnas se buscan en la primera
// fila sin importar mayusculas, tildes ni el orden. Las filas vacias se
// saltean. El backend valida los valores; aca solo se ordenan las columnas.
const leerFilas = ([encabezado = [], ...datos]: unknown[][], columnas: Columna[]): Leido => {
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

// "productos.3.costo" -> "Fila 5: ..." con la fila del Excel de ese articulo.
const erroresPorFila = (err: ApiError, filas: number[]) => {
  const deFila = err.detalles
    .map(({ campo, mensaje }) => {
      const posicion = /^productos\.(\d+)/.exec(campo ?? '')?.[1]
      return posicion === undefined ? null : `Fila ${filas[Number(posicion)]}: ${mensaje}`
    })
    .filter((linea) => linea !== null)
  return deFila.length > 0 ? deFila : [err.message]
}

const mensajeDeLectura = (err: unknown) => {
  if ((err as { code?: string }).code === 'XLS_FILE_NOT_SUPPORTED') {
    return 'El archivo es de un formato viejo (.xls). Abrilo en Excel, guardalo como "Libro de Excel (.xlsx)" y volve a elegirlo.'
  }
  return 'No se pudo leer el archivo. Verifica que sea un Excel (.xlsx).'
}

type Props = {
  titulo: string
  descripcion: string
  columnas: Columna[]
  textoBoton: string
  enviar: (productos: FilaExcel[], archivo: string) => Promise<string>
  onClose: () => void
  onExito: (mensaje: string) => void
  children?: ReactNode
}

// Cuadro para cargar una lista de articulos desde un .xlsx. enviar(productos,
// nombreDelArchivo) manda la lista y devuelve el mensaje para onExito.
// children: campos que van antes del archivo, como el proveedor; enviar ya los
// conoce. El backend guarda todos o ninguno: con un error se corrige el
// archivo (o esos campos) y se vuelve a cargar.
const CargaExcel = ({
  titulo,
  descripcion,
  columnas,
  textoBoton,
  enviar,
  onClose,
  onExito,
  children,
}: Props) => {
  // null sin archivo.
  const [lectura, setLectura] = useState<(Leido & { nombre: string }) | null>(null)
  // Errores con que el backend rechazo la lista. La lista queda: se puede
  // volver a mandar si se corrigio otro campo.
  const [erroresEnvio, setErroresEnvio] = useState<string[]>([])
  const [leyendo, setLeyendo] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const id = useId()

  const handleArchivo = async (event: ChangeEvent<HTMLInputElement>) => {
    const archivo = event.target.files?.[0]
    setLectura(null)
    setErroresEnvio([])
    if (!archivo) return

    setLeyendo(true)
    try {
      setLectura({ nombre: archivo.name, ...leerFilas(await readSheet(archivo), columnas) })
    } catch (err) {
      setLectura({ nombre: archivo.name, errores: [mensajeDeLectura(err)] })
    } finally {
      setLeyendo(false)
    }
  }

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    // El boton queda deshabilitado hasta tener la lista.
    if (!lectura?.productos) return
    setEnviando(true)
    setErroresEnvio([])
    try {
      onExito(await enviar(lectura.productos, lectura.nombre))
    } catch (err) {
      setErroresEnvio(
        err instanceof ApiError ? erroresPorFila(err, lectura.filas) : [(err as Error).message],
      )
      setEnviando(false)
    }
  }

  const productos = lectura?.productos
  const errores = lectura?.errores ?? erroresEnvio

  return (
    <Modal titulo={titulo} onClose={onClose}>
      <form className={FORM} onSubmit={handleSubmit} noValidate>
        <p className={DESCRIPCION}>{descripcion}</p>

        {children}

        <div className={CAMPO}>
          <label htmlFor={id}>Archivo de Excel (.xlsx)</label>
          <input
            className={CONTROL}
            id={id}
            type="file"
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            onChange={handleArchivo}
            // Sin esto, volver a elegir el mismo archivo ya corregido no dispara onChange.
            onClick={(event) => {
              event.currentTarget.value = ''
            }}
            disabled={leyendo || enviando}
            data-autofocus=""
          />
        </div>

        {leyendo && <p className={AYUDA}>Leyendo el archivo...</p>}

        {productos && errores.length === 0 && (
          <p className={EXITO} role="status">
            {articulos(productos.length)} para cargar.
          </p>
        )}

        {errores.length > 0 && (
          <div className={ERROR_GENERAL} role="alert">
            <p>No se guardo ningun cambio. Corregi lo siguiente y volve a cargarlo:</p>
            <ul className="mt-2 list-disc pl-5 font-normal">
              {errores.slice(0, MAX_ERRORES).map((error, i) => (
                <li key={i}>{error}</li>
              ))}
              {errores.length > MAX_ERRORES && (
                <li>Y {errores.length - MAX_ERRORES} errores mas.</li>
              )}
            </ul>
          </div>
        )}

        <div className={ACCIONES}>
          <Boton type="button" variante="secundario" onClick={onClose} disabled={enviando}>
            Cancelar
          </Boton>
          <Boton type="submit" variante="primario" disabled={!productos || enviando}>
            {enviando ? 'Cargando...' : textoBoton}
          </Boton>
        </div>
      </form>
    </Modal>
  )
}

export default CargaExcel
