import { useId, useState } from 'react'
import { readSheet } from 'read-excel-file/browser'
import Modal from './Modal.jsx'
import { ApiError } from '../api/http.js'
import './abm.css'

// Errores que se muestran como maximo: el resto se resume en una linea.
const MAX_ERRORES = 20

const normalizar = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()

const articulos = (cantidad) => (cantidad === 1 ? '1 articulo' : `${cantidad} articulos`)

const vacia = (celda) => celda == null || String(celda).trim() === ''

// Arma la lista que recibe el backend y, en paralelo, la fila del Excel de
// cada articulo para ubicar los errores. Las columnas se buscan en la primera
// fila sin importar mayusculas, tildes ni el orden. Las filas vacias se
// saltean. El backend valida los valores; aca solo se ordenan las columnas.
function leerFilas([encabezado = [], ...datos], columnas) {
  const titulos = encabezado.map(normalizar)
  const indices = Object.fromEntries(
    columnas.map(({ titulo, campo }) => [campo, titulos.indexOf(titulo)]),
  )
  const faltantes = columnas.filter(({ campo, obligatoria }) => obligatoria && indices[campo] < 0)
  if (faltantes.length > 0) {
    const nombres = faltantes.map(({ titulo }) => `"${titulo}"`).join(', ')
    return { errores: [`Falta en la primera fila la columna ${nombres}.`] }
  }

  const productos = []
  const filas = []
  datos.forEach((fila, posicion) => {
    const celda = (campo) => (indices[campo] < 0 ? null : fila[indices[campo]])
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
function erroresPorFila(err, filas) {
  const deFila = err.detalles
    .map(({ campo, mensaje }) => {
      const posicion = /^productos\.(\d+)/.exec(campo ?? '')?.[1]
      return posicion === undefined ? null : `Fila ${filas[posicion]}: ${mensaje}`
    })
    .filter(Boolean)
  return deFila.length > 0 ? deFila : [err.message]
}

function mensajeDeLectura(err) {
  if (err.code === 'XLS_FILE_NOT_SUPPORTED') {
    return 'El archivo es de un formato viejo (.xls). Abrilo en Excel, guardalo como "Libro de Excel (.xlsx)" y volve a elegirlo.'
  }
  return 'No se pudo leer el archivo. Verifica que sea un Excel (.xlsx).'
}

// Cuadro para cargar una lista de articulos desde un .xlsx. columnas: { titulo,
// campo, obligatoria, texto } (texto: el valor viaja como texto, por ejemplo el
// codigo). enviar(productos, nombreDelArchivo) manda la lista y devuelve el
// mensaje para onExito. children: campos que van antes del archivo, como el
// proveedor; enviar ya los conoce. El backend guarda todos o ninguno: con un
// error se corrige el archivo (o esos campos) y se vuelve a cargar.
function CargaExcel({
  titulo,
  descripcion,
  columnas,
  textoBoton,
  enviar,
  onClose,
  onExito,
  children,
}) {
  // null sin archivo; despues { nombre, productos, filas } o { nombre, errores }.
  const [lectura, setLectura] = useState(null)
  // Errores con que el backend rechazo la lista. La lista queda: se puede
  // volver a mandar si se corrigio otro campo.
  const [erroresEnvio, setErroresEnvio] = useState([])
  const [leyendo, setLeyendo] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const id = useId()

  async function handleArchivo(event) {
    const archivo = event.target.files[0]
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

  async function handleSubmit(event) {
    event.preventDefault()
    setEnviando(true)
    setErroresEnvio([])
    try {
      onExito(await enviar(lectura.productos, lectura.nombre))
    } catch (err) {
      setErroresEnvio(
        err instanceof ApiError ? erroresPorFila(err, lectura.filas) : [err.message],
      )
      setEnviando(false)
    }
  }

  const listo = Boolean(lectura?.productos)
  const errores = lectura?.errores ?? erroresEnvio

  return (
    <Modal titulo={titulo} onClose={onClose}>
      <form className="abm-form" onSubmit={handleSubmit} noValidate>
        <p className="form-descripcion">{descripcion}</p>

        {children}

        <div className="form-campo">
          <label htmlFor={id}>Archivo de Excel (.xlsx)</label>
          <input
            id={id}
            type="file"
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            onChange={handleArchivo}
            // Sin esto, volver a elegir el mismo archivo ya corregido no dispara onChange.
            onClick={(event) => {
              event.target.value = ''
            }}
            disabled={leyendo || enviando}
            data-autofocus=""
          />
        </div>

        {leyendo && <p className="form-ayuda">Leyendo el archivo...</p>}

        {listo && errores.length === 0 && (
          <p className="form-exito" role="status">
            {articulos(lectura.productos.length)} para cargar.
          </p>
        )}

        {errores.length > 0 && (
          <div className="form-error-general" role="alert">
            <p>No se guardo ningun cambio. Corregi lo siguiente y volve a cargarlo:</p>
            <ul className="importar-errores">
              {errores.slice(0, MAX_ERRORES).map((error, i) => (
                <li key={i}>{error}</li>
              ))}
              {errores.length > MAX_ERRORES && (
                <li>Y {errores.length - MAX_ERRORES} errores mas.</li>
              )}
            </ul>
          </div>
        )}

        <div className="form-acciones">
          <button type="button" className="btn btn-secundario" onClick={onClose} disabled={enviando}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primario" disabled={!listo || enviando}>
            {enviando ? 'Cargando...' : textoBoton}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default CargaExcel
