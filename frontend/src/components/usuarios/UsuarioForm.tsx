import { useEffect, useRef, useState, type ChangeEvent, type SubmitEvent } from 'react'
import { ApiError } from '../../api/http.js'
import { listarRoles, type Rol } from '../../api/roles.js'
import type { DatosUsuario, Usuario } from '../../api/usuarios.js'
import Boton from '../Boton.jsx'
import Obligatorio from '../Obligatorio.jsx'
import { ACCIONES, AYUDA, CAMPO, CONTROL, ERROR, ERROR_GENERAL, FORM, GRILLA, SPAN } from '../../clases.js'

// Mismo formato que valida el backend: codigo de area de 2 digitos, un
// espacio y 8 digitos de numero.
const FORMATO_TELEFONO = /^\d{2} \d{8}$/

// Algo, una arroba y un dominio con punto. El backend hace la validacion
// completa.
const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const AYUDA_EMAIL = 'Es con el que inicia sesion; no puede ser el de otro usuario.'

// Mismas reglas que valida el backend.
const LARGO_CONTRASENA = 6
const AYUDA_CONTRASENA = `Al menos ${LARGO_CONTRASENA} caracteres, sin espacios.`

const valoresIniciales = (usuario?: Usuario) => ({
  nombre: usuario?.nombre ?? '',
  apellido: usuario?.apellido ?? '',
  email: usuario?.email ?? '',
  telefono: usuario?.telefono ?? '',
  rolId: usuario?.rolId == null ? '' : String(usuario.rolId),
  contrasena: '',
})

type Valores = ReturnType<typeof valoresIniciales>
type Errores = Record<string, string | undefined>

// En la modificacion la contrasena es opcional: vacia, se conserva.
const validar = (valores: Valores, { contrasenaOpcional }: { contrasenaOpcional: boolean }) => {
  const errores: Errores = {}
  if (!valores.nombre.trim()) errores.nombre = 'El nombre es obligatorio'
  if (!valores.apellido.trim()) errores.apellido = 'El apellido es obligatorio'
  if (!valores.email.trim()) errores.email = 'El email es obligatorio'
  else if (!FORMATO_EMAIL.test(valores.email.trim())) errores.email = 'El email no es valido'
  if (!FORMATO_TELEFONO.test(valores.telefono.trim())) {
    errores.telefono = 'El telefono debe tener el formato "11 12345678"'
  }
  if (!valores.contrasena) {
    if (!contrasenaOpcional) errores.contrasena = 'La contrasena es obligatoria'
  } else if (valores.contrasena.length < LARGO_CONTRASENA) {
    errores.contrasena = `La contrasena debe tener al menos ${LARGO_CONTRASENA} caracteres`
  } else if (/\s/.test(valores.contrasena)) {
    errores.contrasena = 'La contrasena no puede tener espacios'
  }
  return errores
}

// La contrasena va solo si se escribio una, y el rol solo si se puede cambiar.
// Sin rol viaja null.
const aDatos = (valores: Valores, { conRol }: { conRol: boolean }): Partial<DatosUsuario> => ({
  nombre: valores.nombre.trim(),
  apellido: valores.apellido.trim(),
  email: valores.email.trim(),
  telefono: valores.telefono.trim(),
  ...(conRol && { rolId: valores.rolId === '' ? null : Number(valores.rolId) }),
  ...(valores.contrasena && { contrasena: valores.contrasena }),
})

type Props = {
  usuario?: Usuario
  rolFijo?: boolean
  textoGuardar: string
  onGuardar: (datos: Partial<DatosUsuario>) => Promise<void>
  onCancelar: () => void
}

// Formulario compartido por el alta y la modificacion de usuarios. rolFijo:
// el usuario es el de la sesion, que no puede cambiarse el rol.
const UsuarioForm = ({ usuario, rolFijo = false, textoGuardar, onGuardar, onCancelar }: Props) => {
  const [valores, setValores] = useState(() => valoresIniciales(usuario))
  const [errores, setErrores] = useState<Errores>({})
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [guardando, setGuardando] = useState(false)
  // null mientras se cargan: el selector queda deshabilitado hasta tener lista.
  const [roles, setRoles] = useState<Rol[] | null>(null)
  const [errorRoles, setErrorRoles] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const contrasenaOpcional = Boolean(usuario)

  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus()
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    const cargarRoles = async () => {
      try {
        setRoles(await listarRoles({ signal: controller.signal }))
      } catch (err) {
        if ((err as Error).name === 'AbortError') return
        setRoles([])
        setErrorRoles('No se pudo cargar la lista de roles.')
      }
    }

    cargarRoles()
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

    const erroresLocales = validar(valores, { contrasenaOpcional })
    setErrores(erroresLocales)
    if (Object.keys(erroresLocales).length > 0) return

    setGuardando(true)
    try {
      await onGuardar(aDatos(valores, { conRol: !rolFijo }))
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

  // Atributos comunes de cada campo, con su nota (error o ayuda) debajo.
  const campo = (name: keyof Valores, ayuda?: string | null) => {
    return {
      id: `usuario-${name}`,
      className: CONTROL,
      name,
      value: valores[name],
      onChange: handleChange,
      'aria-invalid': errores[name] ? true : undefined,
      'aria-describedby': errores[name] || ayuda ? `usuario-${name}-nota` : undefined,
    }
  }

  const nota = (name: keyof Valores, ayuda?: string | null) => {
    const texto = errores[name] ?? ayuda
    if (!texto) return null
    return (
      <span id={`usuario-${name}-nota`} className={errores[name] ? ERROR : AYUDA}>
        {texto}
      </span>
    )
  }

  const cargandoRoles = roles === null
  const ayudaRol = rolFijo ? 'No podes cambiar tu propio rol.' : errorRoles
  const ayudaContrasena = contrasenaOpcional
    ? `Dejala vacia para no cambiarla. ${AYUDA_CONTRASENA}`
    : AYUDA_CONTRASENA

  return (
    <form ref={formRef} className={FORM} onSubmit={handleSubmit} noValidate>
      <div className={GRILLA}>
        <div className={`${CAMPO} ${SPAN[2]}`}>
          <label htmlFor="usuario-nombre">
            Nombre<Obligatorio />
          </label>
          <input
            {...campo('nombre')}
            required
            type="text"
            autoComplete="off"
            placeholder="Ej: Martina"
            disabled={guardando}
            data-autofocus
          />
          {nota('nombre')}
        </div>

        <div className={`${CAMPO} ${SPAN[2]}`}>
          <label htmlFor="usuario-apellido">
            Apellido<Obligatorio />
          </label>
          <input
            {...campo('apellido')}
            required
            type="text"
            autoComplete="off"
            placeholder="Ej: Gomez"
            disabled={guardando}
          />
          {nota('apellido')}
        </div>

        <div className={`${CAMPO} ${SPAN[2]}`}>
          <label htmlFor="usuario-telefono">
            Telefono<Obligatorio />
          </label>
          <input
            {...campo('telefono')}
            required
            type="text"
            inputMode="tel"
            autoComplete="off"
            placeholder="Ej: 11 12345678"
            disabled={guardando}
          />
          {nota('telefono')}
        </div>

        <div className={`${CAMPO} ${SPAN[6]}`}>
          <label htmlFor="usuario-email">
            Email<Obligatorio />
          </label>
          <input
            {...campo('email', AYUDA_EMAIL)}
            required
            type="email"
            autoComplete="off"
            placeholder="Ej: martina.gomez@gmail.com"
            disabled={guardando}
          />
          {nota('email', AYUDA_EMAIL)}
        </div>

        <div className={`${CAMPO} ${SPAN[2]}`}>
          <label htmlFor="usuario-rolId">Rol</label>
          <select {...campo('rolId', ayudaRol)} disabled={guardando || cargandoRoles || rolFijo}>
            <option value="">{cargandoRoles ? 'Cargando roles...' : 'Sin rol'}</option>
            {(roles ?? []).map((rol) => (
              <option key={rol.id} value={String(rol.id)}>
                {rol.nombre}
              </option>
            ))}
          </select>
          {nota('rolId', ayudaRol)}
        </div>

        <div className={`${CAMPO} ${SPAN[4]}`}>
          <label htmlFor="usuario-contrasena">
            {contrasenaOpcional ? 'Nueva contrasena' : 'Contrasena'}
            {!contrasenaOpcional && <Obligatorio />}
          </label>
          <input
            {...campo('contrasena', ayudaContrasena)}
            required={!contrasenaOpcional}
            type="password"
            autoComplete="new-password"
            disabled={guardando}
          />
          {nota('contrasena', ayudaContrasena)}
        </div>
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

export default UsuarioForm
