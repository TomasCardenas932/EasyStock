import { useState } from 'react'
import NombreForm from '../NombreForm.jsx'
import type { Cliente, DatosCliente } from '../../api/clientes.js'
import { CAMPO, CONTROL, SPAN } from '../../clases.js'

// Ademas del nombre: el codigo, obligatorio, y los datos de contacto.
const CAMPOS = [
  { name: 'codigo', label: 'Codigo', placeholder: 'Ej: CLI-0001', span: 6, obligatorio: true },
  { name: 'telefono', label: 'Numero de telefono', placeholder: 'Ej: 351 4567890', span: 3 },
  { name: 'direccion', label: 'Direccion', placeholder: 'Ej: Av. Colon 1450, Cordoba', span: 3 },
] as const

type Props = {
  cliente?: Cliente
  textoGuardar: string
  onGuardar: (datos: DatosCliente) => Promise<void>
  onCancelar: () => void
}

// Formulario compartido por el alta y la modificacion de clientes.
const ClienteForm = ({ cliente, onGuardar, ...props }: Props) => {
  // Provisorio: la cuenta corriente todavia no existe en el backend, asi que
  // estos dos valores no se guardan.
  const [conCuenta, setConCuenta] = useState(false)
  const [montoMaximo, setMontoMaximo] = useState('')

  const cuentaCorriente = (
    <>
      <label
        className={`flex h-[42px] cursor-pointer items-center gap-2 self-end text-sm font-semibold text-fg ${SPAN[2]}`}
      >
        <input
          type="checkbox"
          className="size-[18px] cursor-pointer accent-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          checked={conCuenta}
          onChange={(e) => setConCuenta(e.target.checked)}
        />
        Cuenta corriente
      </label>

      <div className={`${CAMPO} ${SPAN[4]}`}>
        <label htmlFor="cliente-monto-maximo">Monto maximo ($)</label>
        <input
          className={`${CONTROL} disabled:cursor-not-allowed disabled:opacity-55`}
          id="cliente-monto-maximo"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="Ej: 100000"
          value={montoMaximo}
          onChange={(e) => setMontoMaximo(e.target.value)}
          disabled={!conCuenta}
        />
      </div>
    </>
  )

  return (
    <NombreForm
      {...props}
      registro={cliente}
      etiqueta="Nombre completo"
      placeholder="Ej: Maria Fernandez"
      extras={CAMPOS}
      segundaPestana={{ texto: 'Cuenta corriente', contenido: cuentaCorriente }}
      // El codigo es obligatorio: el formulario no guarda sin el.
      onGuardar={(datos) => onGuardar(datos as DatosCliente)}
    />
  )
}

export default ClienteForm
