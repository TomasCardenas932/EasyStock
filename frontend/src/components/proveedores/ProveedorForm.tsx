import NombreForm from '../NombreForm.jsx'
import type { DatosProveedor, Proveedor } from '../../api/proveedores.js'

// Datos de contacto, opcionales, debajo del nombre.
const CONTACTO = [
  { name: 'contacto', label: 'Contacto', placeholder: 'Ej: Laura Diaz, 351 4567890', span: 3 },
  { name: 'email', label: 'Email', placeholder: 'Ej: ventas@motosur.com.ar', type: 'email', span: 3 },
  { name: 'direccion', label: 'Direccion', placeholder: 'Ej: Av. Colon 1450, Cordoba', span: 3 },
  { name: 'paginaWeb', label: 'Pagina web', placeholder: 'Ej: www.motosur.com.ar', type: 'url', span: 3 },
] as const

type Props = {
  proveedor?: Proveedor
  textoGuardar: string
  onGuardar: (datos: DatosProveedor) => Promise<void>
  onCancelar: () => void
}

// Formulario compartido por el alta y la modificacion de proveedores.
const ProveedorForm = ({ proveedor, ...props }: Props) => (
  <NombreForm
    {...props}
    registro={proveedor}
    placeholder="Ej: Distribuidora Moto Sur"
    extras={CONTACTO}
  />
)

export default ProveedorForm
