import { useEffect, useRef, useState, type ChangeEvent, type SubmitEvent } from 'react'
import { ApiError, type OpcionesRequest } from '../../api/http.js'
import type { DatosProducto, Producto } from '../../api/productos.js'
import { listarProveedores } from '../../api/proveedores.js'
import { listarCategorias } from '../../api/categorias.js'
import Boton from '../Boton.jsx'
import Obligatorio from '../Obligatorio.jsx'
import { ACCIONES, CAMPO, CONTROL, ERROR, ERROR_GENERAL, FORM, GRILLA, SPAN } from '../../clases.js'

type Opcion = { id: number; nombre: string }
type Selector = {
  listar: (buscar: string, options?: OpcionesRequest) => Promise<Opcion[]>
  plural: string
  vacio: string
}
type Campo = {
  name: keyof DatosProducto
  label: string
  placeholder?: string
  numerico?: boolean
  seleccion?: boolean
  opcional?: boolean
  span: number
}
type Valores = Record<string, string>
type Errores = Record<string, string | undefined>

// Selectores del formulario, por campo: de donde sale la lista y que dice la
// opcion vacia.
const SELECTORES: Record<string, Selector> = {
  proveedorId: { listar: listarProveedores, plural: 'proveedores', vacio: 'Sin proveedor' },
  categoriaId: { listar: listarCategorias, plural: 'categorias', vacio: 'Sin categoria' },
}

const CAMPOS: Campo[] = [
  { name: 'codigo', label: 'Codigo', placeholder: 'Ej: FIL-0002', span: 2 },
  { name: 'nombre', label: 'Nombre', placeholder: 'Ej: Filtro de aire Honda Wave 110', span: 4 },
  { name: 'stock', label: 'Stock', placeholder: 'Ej: 12', numerico: true, span: 2 },
  { name: 'costo', label: 'Costo ($)', placeholder: 'Ej: 4500', numerico: true, span: 2 },
  // Opcional: al dar de alta se puede cargar solo el costo y fijar el precio
  // despues (BRD v1.2, regla 2).
  {
    name: 'precioPublico',
    label: 'Precio publico ($)',
    placeholder: 'Ej: 7800',
    numerico: true,
    opcional: true,
    span: 2,
  },
  { name: 'proveedorId', label: 'Proveedor', seleccion: true, opcional: true, span: 2 },
  { name: 'categoriaId', label: 'Categoria', seleccion: true, opcional: true, span: 2 },
  // Opcional: sin umbral el articulo no genera avisos de reposicion (BRD v1.3, AR-8).
  {
    name: 'umbralMinimo',
    label: 'Umbral minimo',
    placeholder: 'Ej: 5',
    numerico: true,
    opcional: true,
    span: 2,
  },
]

const ENTERO_NO_NEGATIVO = /^\d+$/

const valoresIniciales = (producto?: Producto): Valores =>
  Object.fromEntries(
    CAMPOS.map(({ name }) => [name, producto?.[name] == null ? '' : String(producto[name])]),
  )

const validar = (valores: Valores) => {
  const errores: Errores = {}
  for (const campo of CAMPOS) {
    const valor = valores[campo.name].trim()
    if (!valor) {
      if (!campo.opcional) errores[campo.name] = `${campo.label} es obligatorio`
    } else if (campo.numerico && !ENTERO_NO_NEGATIVO.test(valor)) {
      errores[campo.name] = 'Ingresa un numero entero mayor o igual a 0'
    }
  }
  return errores
}

const aDatos = (valores: Valores): DatosProducto => ({
  codigo: valores.codigo.trim(),
  nombre: valores.nombre.trim(),
  stock: Number(valores.stock),
  costo: Number(valores.costo),
  // Vacio viaja como null: Number('') daria 0 y guardaria un precio de $0.
  precioPublico: valores.precioPublico.trim() === '' ? null : Number(valores.precioPublico),
  umbralMinimo: valores.umbralMinimo.trim() === '' ? null : Number(valores.umbralMinimo),
  proveedorId: valores.proveedorId === '' ? null : Number(valores.proveedorId),
  categoriaId: valores.categoriaId === '' ? null : Number(valores.categoriaId),
})

type Props = {
  producto?: Producto
  textoGuardar: string
  onGuardar: (datos: DatosProducto) => Promise<void>
  onCancelar: () => void
}

// Formulario compartido por el alta y la modificacion de productos.
const ProductoForm = ({ producto, textoGuardar, onGuardar, onCancelar }: Props) => {
  const [valores, setValores] = useState(() => valoresIniciales(producto))
  const [errores, setErrores] = useState<Errores>({})
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [guardando, setGuardando] = useState(false)
  // Por campo de seleccion: sin lista mientras se carga, y el selector queda
  // deshabilitado hasta tenerla.
  const [opciones, setOpciones] = useState<Record<string, Opcion[]>>({})
  const [erroresOpciones, setErroresOpciones] = useState<Record<string, string>>({})
  const formRef = useRef<HTMLFormElement>(null)

  // Enfoca el primer campo tambien cuando el formulario aparece en un segundo paso.
  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus()
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    const cargarOpciones = async (name: string, { listar, plural }: Selector) => {
      try {
        const lista = await listar('', { signal: controller.signal })
        setOpciones((prev) => ({ ...prev, [name]: lista }))
      } catch (err) {
        if ((err as Error).name === 'AbortError') return
        // Son opcionales: el resto del formulario sigue usable.
        setOpciones((prev) => ({ ...prev, [name]: [] }))
        setErroresOpciones((prev) => ({ ...prev, [name]: `No se pudo cargar la lista de ${plural}.` }))
      }
    }

    Object.entries(SELECTORES).forEach(([name, selector]) => cargarOpciones(name, selector))
    return () => controller.abort()
  }, [])

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target
    setValores((prev) => ({ ...prev, [name]: value }))
    setErrores((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorGeneral(null)

    const erroresLocales = validar(valores)
    setErrores(erroresLocales)
    if (Object.keys(erroresLocales).length > 0) return

    setGuardando(true)
    try {
      await onGuardar(aDatos(valores))
    } catch (err) {
      const deCampo: Errores = {}
      if (err instanceof ApiError) {
        for (const { campo, mensaje } of err.detalles) {
          if (campo !== null && campo in valores) deCampo[campo] ??= mensaje
        }
      }
      setErrores(deCampo)
      if (Object.keys(deCampo).length === 0) setErrorGeneral((err as Error).message)
      setGuardando(false)
    }
  }

  const renderCampo = (campo: Campo, id: string, error: string | undefined) => {
    const comunes = {
      id,
      className: CONTROL,
      name: campo.name,
      value: valores[campo.name],
      onChange: handleChange,
      required: !campo.opcional,
      'aria-invalid': error ? true : undefined,
      'aria-describedby': error ? `${id}-error` : undefined,
    }

    if (campo.seleccion) {
      const { plural, vacio } = SELECTORES[campo.name]
      const lista = opciones[campo.name]
      return (
        <select {...comunes} disabled={guardando || !lista}>
          <option value="">{lista ? vacio : `Cargando ${plural}...`}</option>
          {(lista ?? []).map((opcion) => (
            <option key={opcion.id} value={String(opcion.id)}>
              {opcion.nombre}
            </option>
          ))}
        </select>
      )
    }

    return (
      <input
        {...comunes}
        type="text"
        inputMode={campo.numerico ? 'numeric' : undefined}
        autoComplete="off"
        placeholder={campo.placeholder}
        disabled={guardando}
        data-autofocus={campo.name === CAMPOS[0].name ? '' : undefined}
      />
    )
  }

  return (
    <form ref={formRef} className={FORM} onSubmit={handleSubmit} noValidate>
      <div className={GRILLA}>
        {CAMPOS.map((campo) => {
          const id = `producto-${campo.name}`
          const error = errores[campo.name]
          const aviso = erroresOpciones[campo.name]
          return (
            <div key={campo.name} className={`${CAMPO} ${SPAN[campo.span]}`}>
              <label htmlFor={id}>
                {campo.label}
                {!campo.opcional && <Obligatorio />}
              </label>
              {renderCampo(campo, id, error)}
              {(error || aviso) && (
                <span id={`${id}-error`} className={ERROR}>
                  {error ?? aviso}
                </span>
              )}
            </div>
          )
        })}
      </div>

      {errorGeneral && (
        <p className={ERROR_GENERAL} role="alert">
          {errorGeneral}
        </p>
      )}

      <div className={ACCIONES}>
        <Boton type="button" variante="secundario" onClick={onCancelar} disabled={guardando}>
          Cancelar
        </Boton>
        <Boton type="submit" variante="primario" disabled={guardando}>
          {guardando ? 'Guardando...' : textoGuardar}
        </Boton>
      </div>
    </form>
  )
}

export default ProductoForm
