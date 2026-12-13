import type { ComponentProps } from 'react'
import { claseBoton, type Tamano, type Variante } from '../clases.js'

type Props = ComponentProps<'button'> & { variante: Variante; tamano?: Tamano }

// Reemplaza a .btn, .btn-primario y .btn-secundario. type queda a cargo de
// cada uso, como en un <button>.
const Boton = ({ variante, tamano, className = '', ...props }: Props) => (
  <button className={`${claseBoton(variante, tamano)} ${className}`} {...props} />
)

export default Boton
