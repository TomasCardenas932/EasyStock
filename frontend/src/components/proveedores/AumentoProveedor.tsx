import AumentoCosto from '../AumentoCosto.jsx'
import { aumentarCostoProveedor, type Proveedor } from '../../api/proveedores.js'

type Props = {
  seleccionado: Proveedor
  onClose: () => void
  onExito: (mensaje: string) => void
}

const AumentoProveedor = (props: Props) => (
  <AumentoCosto {...props} etiqueta="Proveedor" aumentar={aumentarCostoProveedor} />
)

export default AumentoProveedor
