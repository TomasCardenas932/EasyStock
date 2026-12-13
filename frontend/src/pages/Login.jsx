import { useRef, useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import Topbar from '../components/Topbar.jsx'
import { useSesion } from '../sesion/SesionContext.js'
import Boton from '../components/Boton.jsx'
import { CAMPO, CONTROL, ERROR, ERROR_GENERAL, FORM } from '../clases.js'

const VACIO = { email: '', contrasena: '' }

function validar({ email, contrasena }) {
  const errores = {}
  if (!email.trim()) errores.email = 'Ingresa tu email'
  if (!contrasena) errores.contrasena = 'Ingresa tu contrasena'
  return errores
}

// SC000 - Inicio de sesion (FRD, reglas 14 y 15).
function Login() {
  const { usuario, iniciar } = useSesion()
  const location = useLocation()
  const [valores, setValores] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState(null)
  const [mostrarContrasena, setMostrarContrasena] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const contrasenaRef = useRef(null)

  // Con la sesion iniciada se va a la pantalla que se habia pedido, o al
  // Dashboard (FRD, CA-10).
  if (usuario) return <Navigate to={location.state?.desde ?? '/dashboard'} replace />

  function handleChange(event) {
    const { name, value } = event.target
    setValores((prev) => ({ ...prev, [name]: value }))
    setErrores((prev) => ({ ...prev, [name]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorGeneral(null)

    const erroresLocales = validar(valores)
    setErrores(erroresLocales)
    if (Object.keys(erroresLocales).length > 0) return

    setEnviando(true)
    try {
      await iniciar(valores.email.trim(), valores.contrasena)
    } catch (err) {
      // SC000.1: se avisa sin decir cual de los dos datos fallo y se borra la
      // contrasena para volver a escribirla.
      setErrorGeneral(err.message)
      setValores((prev) => ({ ...prev, contrasena: '' }))
      setEnviando(false)
      contrasenaRef.current?.focus()
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <Topbar />

      <main className="flex flex-1 items-start justify-center px-4 pt-[72px] pb-8 max-sm:pt-8">
        <section
          className="w-full max-w-[560px] overflow-hidden rounded-lg border border-line bg-surface shadow-tarjeta"
          aria-labelledby="login-titulo"
        >
          <header className="bg-accent-strong px-10 py-8 max-sm:px-5">
            <h1 id="login-titulo" className="mb-1.5 text-[26px] text-on-accent">
              Iniciar sesion
            </h1>
            <p className="text-[17px] text-mint-200">
              Ingresa con tu email y contrasena para ver el estado del inventario.
            </p>
          </header>

          <form className={`${FORM} px-10 pt-9 pb-10 max-sm:px-5`} onSubmit={handleSubmit} noValidate>
            {errorGeneral && (
              <p className={ERROR_GENERAL} role="alert">
                {errorGeneral}
              </p>
            )}

            <div className={CAMPO}>
              <label htmlFor="login-email">Email</label>
              <input
                className={CONTROL}
                id="login-email"
                name="email"
                type="email"
                autoComplete="username"
                autoFocus
                value={valores.email}
                onChange={handleChange}
                aria-invalid={errores.email ? true : undefined}
                aria-describedby={errores.email ? 'login-email-error' : undefined}
              />
              {errores.email && (
                <span id="login-email-error" className={ERROR}>
                  {errores.email}
                </span>
              )}
            </div>

            <div className={CAMPO}>
              <label htmlFor="login-contrasena">Contrasena</label>
              <div className="relative">
                <input
                  className={`${CONTROL} pr-[88px] aria-invalid:pr-[87px]`}
                  ref={contrasenaRef}
                  id="login-contrasena"
                  name="contrasena"
                  type={mostrarContrasena ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={valores.contrasena}
                  onChange={handleChange}
                  aria-invalid={errores.contrasena ? true : undefined}
                  aria-describedby={errores.contrasena ? 'login-contrasena-error' : undefined}
                />
                <button
                  type="button"
                  className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded px-2 py-1 text-sm text-soft underline hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus"
                  aria-controls="login-contrasena"
                  aria-pressed={mostrarContrasena}
                  onClick={() => setMostrarContrasena((actual) => !actual)}
                >
                  {mostrarContrasena ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
              {errores.contrasena && (
                <span id="login-contrasena-error" className={ERROR}>
                  {errores.contrasena}
                </span>
              )}
            </div>

            <Boton type="submit" variante="primario" tamano="ancho" disabled={enviando}>
              {enviando ? 'Ingresando...' : 'Ingresar'}
            </Boton>
          </form>

          <footer className="border-t border-line bg-surface-alt px-10 py-[18px] text-sm text-muted max-sm:px-5">
            Si olvidaste tu contrasena, pedile al gerente que la restablezca.
          </footer>
        </section>
      </main>
    </div>
  )
}

export default Login
