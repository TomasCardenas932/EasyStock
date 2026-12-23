import NombreForm from '../NombreForm.jsx'
import type { Cliente, DatosCliente } from '../../api/clientes.js'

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
const ClienteForm = ({ cliente, onGuardar, ...props }: Props) => (
  <NombreForm
    {...props}
    registro={cliente}
    etiqueta="Nombre completo"
    placeholder="Ej: Maria Fernandez"
    extras={CAMPOS}
    // El codigo es obligatorio: el formulario no guarda sin el.
    onGuardar={(datos) => onGuardar(datos as DatosCliente)}
  />
)

export default ClienteForm
