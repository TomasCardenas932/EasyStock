import CargaExcel from '../CargaExcel.jsx'
import { registrarPedido } from '../../api/movimientos.js'
import type { FilaExcel } from '../../api/productos.js'

const COLUMNAS = [
  { titulo: 'codigo', campo: 'codigo', obligatoria: true, texto: true },
  { titulo: 'cantidad', campo: 'cantidad', obligatoria: true },
  { titulo: 'costo', campo: 'costo', obligatoria: true },
]

type Props = { onClose: () => void; onExito: (mensaje: string) => void }

// Pedido recibido: a cada articulo le suma la cantidad al stock y le pone el
// costo nuevo. Queda en Movimientos como entradas (y modificaciones del costo).
// Se abre desde el menu "Importar Excel" de Articulos.
const PedidoExcel = ({ onClose, onExito }: Props) => {
  const enviar = async (productos: FilaExcel[], archivo: string) => {
    const { actualizados } = await registrarPedido(productos)
    return actualizados === 1
      ? `Pedido de ${archivo} cargado: 1 articulo actualizado`
      : `Pedido de ${archivo} cargado: ${actualizados} articulos actualizados`
  }

  return (
    <CargaExcel
      titulo="Ingreso de pedido desde Excel"
      descripcion="La primera fila del archivo tiene que tener las columnas codigo, cantidad y costo. La cantidad se suma al stock de cada articulo y el costo reemplaza al anterior. Los importes van sin el signo $."
      columnas={COLUMNAS}
      textoBoton="Ingresar pedido"
      enviar={enviar}
      onClose={onClose}
      onExito={onExito}
    />
  )
}

export default PedidoExcel
