import { useEffect, useId, useRef, useState, type ChangeEvent, type SubmitEvent } from 'react'
import Modal from '../Modal.jsx'
import { listarProductos, type Producto } from '../../api/productos.js'
import { registrarEntrada } from '../../api/movimientos.js'
import { ApiError } from '../../api/http.js'
import { cantidadSugerida, estadoStock } from '../../pages/reposicion.js'
import Boton from '../Boton.jsx'
import Obligatorio from '../Obligatorio.jsx'
import { ACCIONES, AYUDA, CAMPO, CONTROL, DESCRIPCION, ERROR, ERROR_GENERAL, EXITO, FORM, GRILLA, SPAN } from '../../clases.js'

type NombreCampo = 'articulo' | 'cantidad' | 'referencia'
type Errores = Partial<Record<NombreCampo, string>>

// Campos del backend que corresponden a cada campo del formulario.
const CAMPOS_API: Record<string, NombreCampo> = {
  productoId: 'articulo',
  cantidad: 'cantidad',
  referencia: 'referencia',
}

// El proveedor distingue articulos con el mismo codigo.
const etiqueta = (producto: Producto) =>
  `${producto.codigo} - ${producto.nombre}` +
  (producto.proveedor ? ` (${producto.proveedor.nombre})` : '')

// Toma el articulo elegido de la lista o, si se escribio solo el codigo, el
// unico articulo que lo tiene.
const buscarArticulo = (productos: Producto[], texto: string) => {
  const buscado = texto.trim()
  const porEtiqueta = productos.find((producto) => etiqueta(producto) === buscado)
  if (porEtiqueta) return porEtiqueta
  const porCodigo = productos.filter(
    (producto) => producto.codigo.toLowerCase() === buscado.toLowerCase(),
  )
  return porCodigo.length === 1 ? porCodigo[0] : null
}

// Con el stock en el umbral o por debajo, sugiere cuanto reponer.
const ayudaArticulo = (producto: Producto) => {
  const { umbralMinimo } = producto
  if (umbralMinimo == null) return 'Sin umbral minimo asignado.'
  const sugerida = cantidadSugerida(producto)
  return estadoStock(producto) && (sugerida ?? 0) > 0
    ? `Umbral minimo ${umbralMinimo}. Cantidad sugerida para reponer: ${sugerida}.`
    : `Umbral minimo ${umbralMinimo}.`
}

const unidades = (cantidad: number) => (cantidad === 1 ? '1 unidad' : `${cantidad} unidades`)

const AYUDA_REFERENCIA =
  '"Registrar y cargar otro" conserva la referencia para seguir con el resto de la factura.'

type Props = { onClose: () => void; onRegistrada: (mensaje: string) => void }

// FRD, SC004.1: suma unidades al stock de un articulo. "Registrar y cargar
// otro" deja el cuadro abierto y conserva la referencia, para seguir con el
// resto de la factura o el remito.
const EntradaStock = ({ onClose, onRegistrada }: Props) => {
  // null mientras se carga la lista de articulos.
  const [productos, setProductos] = useState<Producto[] | null>(null)
  const [errorProductos, setErrorProductos] = useState<string | null>(null)
  const [texto, setTexto] = useState('')
  const [cantidad, setCantidad] = useState('')
  const [referencia, setReferencia] = useState('')
  const [errores, setErrores] = useState<Errores>({})
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  // Ultima entrada registrada sin cerrar el cuadro: { mensaje }. Un objeto
  // nuevo por entrada, para que el efecto de abajo corra cada vez.
  const [registrada, setRegistrada] = useState<{ mensaje: string } | null>(null)
  const [guardando, setGuardando] = useState(false)
  const articuloRef = useRef<HTMLInputElement>(null)
  const id = useId()

  useEffect(() => {
    const controller = new AbortController()

    const cargarProductos = async () => {
      try {
        setProductos(await listarProductos('', { signal: controller.signal }))
      } catch (err) {
        if ((err as Error).name === 'AbortError') return
        setProductos([])
        setErrorProductos('No se pudo cargar la lista de articulos.')
      }
    }

    cargarProductos()
    return () => controller.abort()
  }, [])

  // Despues de "Registrar y cargar otro" se sigue por el articulo. Corre una
  // vez habilitados los campos: deshabilitados no toman el foco.
  useEffect(() => {
    if (registrada) articuloRef.current?.focus()
  }, [registrada])

  const articulo = productos ? buscarArticulo(productos, texto) : null
  const cantidadValida = /^\d+$/.test(cantidad.trim()) && Number(cantidad) >= 1

  // Texto debajo de cada campo: el error si hay, si no la ayuda.
  const notas = {
    articulo: errores.articulo ?? errorProductos ?? (articulo && ayudaArticulo(articulo)),
    cantidad: errores.cantidad,
    referencia: errores.referencia ?? AYUDA_REFERENCIA,
  }
  const esError = (nombre: NombreCampo) =>
    Boolean(errores[nombre] || (nombre === 'articulo' && errorProductos))

  const cambiar =
    (setter: (valor: string) => void, campo: NombreCampo) => (e: ChangeEvent<HTMLInputElement>) => {
      setter(e.target.value)
      setErrores((prev) => ({ ...prev, [campo]: undefined }))
    }

  const validar = () => {
    const nuevos: Errores = {}
    if (!texto.trim()) nuevos.articulo = 'Elegi el articulo al que se le suma el stock'
    else if (!articulo) nuevos.articulo = 'Elegi un articulo de la lista'
    if (!cantidadValida) nuevos.cantidad = 'Ingresa una cantidad entera mayor a 0'
    return nuevos
  }

  const registrar = async (seguir: boolean) => {
    setErrorGeneral(null)
    setRegistrada(null)

    const locales = validar()
    setErrores(locales)
    // validar ya exige el articulo; !articulo solo lo confirma para los tipos.
    if (Object.keys(locales).length > 0 || !articulo) return

    setGuardando(true)
    try {
      const { movimiento, producto } = await registrarEntrada({
        productoId: articulo.id,
        cantidad: Number(cantidad),
        referencia,
      })
      const mensaje =
        `Entrada registrada: se sumaron ${unidades(movimiento.cantidad)} a ${producto.codigo} ` +
        `(stock ${producto.stock - movimiento.cantidad} → ${producto.stock}).`
      onRegistrada(mensaje)

      if (!seguir) {
        onClose()
        return
      }
      setProductos((actuales) =>
        actuales && actuales.map((actual) =>
          actual.id === producto.id ? { ...actual, stock: producto.stock } : actual,
        ),
      )
      setTexto('')
      setCantidad('')
      setRegistrada({ mensaje })
      setGuardando(false)
    } catch (err) {
      const deCampo: Errores = {}
      if (err instanceof ApiError) {
        for (const { campo, mensaje } of err.detalles) {
          if (campo !== null && CAMPOS_API[campo]) deCampo[CAMPOS_API[campo]] ??= mensaje
        }
      }
      setErrores(deCampo)
      if (Object.keys(deCampo).length === 0) setErrorGeneral((err as Error).message)
      setGuardando(false)
    }
  }

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    registrar(false)
  }

  // Atributos que unen cada campo con su nota.
  const campo = (nombre: NombreCampo) => {
    return {
      id: `${id}-${nombre}`,
      'aria-invalid': errores[nombre] ? true : undefined,
      'aria-describedby': notas[nombre] ? `${id}-${nombre}-nota` : undefined,
    }
  }

  const nota = (nombre: NombreCampo) => {
    if (!notas[nombre]) return null
    return (
      <span id={`${id}-${nombre}-nota`} className={esError(nombre) ? ERROR : AYUDA}>
        {notas[nombre]}
      </span>
    )
  }

  return (
    <Modal titulo="Entrada de stock" onClose={onClose}>
      <form className={FORM} onSubmit={handleSubmit} noValidate>
        <p className={DESCRIPCION}>
          Suma unidades al stock de un articulo, por ejemplo al recibir una factura o un remito.
          Queda registrada en Movimientos.
        </p>

        {registrada && (
          <p className={EXITO} role="status">
            {registrada.mensaje}
          </p>
        )}

        <div className={GRILLA}>
          <div className={`${CAMPO} ${SPAN[6]}`}>
            <label htmlFor={`${id}-articulo`}>
              Articulo<Obligatorio />
            </label>
            <input
              className={CONTROL}
              {...campo('articulo')}
              required
              ref={articuloRef}
              type="text"
              list={`${id}-productos`}
              autoComplete="off"
              placeholder={productos ? 'Codigo o nombre del articulo' : 'Cargando articulos...'}
              value={texto}
              onChange={cambiar(setTexto, 'articulo')}
              disabled={guardando}
              data-autofocus
            />
            <datalist id={`${id}-productos`}>
              {(productos ?? []).map((producto) => (
                <option key={producto.id} value={etiqueta(producto)} />
              ))}
            </datalist>
            {nota('articulo')}
          </div>

          <div className={`${CAMPO} ${SPAN[2]}`}>
            <label htmlFor={`${id}-actual`}>Stock actual</label>
            <input className={CONTROL} id={`${id}-actual`} type="text" value={articulo?.stock ?? ''} disabled />
          </div>

          <div className={`${CAMPO} ${SPAN[2]}`}>
            <label htmlFor={`${id}-cantidad`}>
              Cantidad a sumar<Obligatorio />
            </label>
            <input
              className={CONTROL}
              {...campo('cantidad')}
              required
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={cantidad}
              onChange={cambiar(setCantidad, 'cantidad')}
              disabled={guardando}
            />
            {nota('cantidad')}
          </div>

          <div className={`${CAMPO} ${SPAN[2]}`}>
            <label htmlFor={`${id}-resultante`}>Stock resultante</label>
            <input
              className={CONTROL}
              id={`${id}-resultante`}
              type="text"
              value={articulo && cantidadValida ? articulo.stock + Number(cantidad) : ''}
              disabled
            />
          </div>

          <div className={`${CAMPO} ${SPAN[6]}`}>
            <label htmlFor={`${id}-referencia`}>Referencia</label>
            <input
              className={CONTROL}
              {...campo('referencia')}
              type="text"
              autoComplete="off"
              maxLength={100}
              placeholder="Factura o remito, ej: Fact. A 0003-00004512"
              value={referencia}
              onChange={cambiar(setReferencia, 'referencia')}
              disabled={guardando}
            />
            {nota('referencia')}
          </div>
        </div>

        {errorGeneral && (
          <p className={ERROR_GENERAL} role="alert">
            {errorGeneral}
          </p>
        )}

        <div className={ACCIONES}>
          <Boton type="button" variante="secundario" onClick={onClose} disabled={guardando}>
            Cancelar
          </Boton>
          <Boton
            type="button"
            variante="secundario"
            onClick={() => registrar(true)}
            disabled={guardando}
          >
            Registrar y cargar otro
          </Boton>
          <Boton type="submit" variante="primario" disabled={guardando}>
            {guardando ? 'Registrando...' : 'Registrar entrada'}
          </Boton>
        </div>
      </form>
    </Modal>
  )
}

export default EntradaStock
