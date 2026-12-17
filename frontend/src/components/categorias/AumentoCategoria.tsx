import AumentoCosto from '../AumentoCosto.jsx'
import { aumentarCostoCategoria, type Categoria } from '../../api/categorias.js'

type Props = {
  seleccionado: Categoria
  onClose: () => void
  onExito: (mensaje: string) => void
}

const AumentoCategoria = (props: Props) => (
  <AumentoCosto {...props} etiqueta="Categoria" aumentar={aumentarCostoCategoria} />
)

export default AumentoCategoria
