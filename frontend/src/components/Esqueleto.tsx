import { BARRA, CONTENEDOR } from '../clases.js'

// Ancho de cada barra de una fila: imitan columnas de distinto largo.
const ANCHOS = ['w-[14%]', 'w-[34%]', 'w-[20%]', 'ml-auto w-[10%]']

// Lugar de una tabla mientras carga: el encabezado y filas que laten. texto es
// lo que anuncia el lector de pantalla.
const Esqueleto = ({ texto, filas = 8 }: { texto: string; filas?: number }) => (
  <div role="status" className={CONTENEDOR}>
    <span className="sr-only">{texto}</span>
    <div className="h-11 bg-accent-strong" />
    {Array.from({ length: filas }, (_, fila) => (
      <div key={fila} className={`flex gap-6 border-line px-4 py-[15px] ${fila > 0 ? 'border-t' : ''}`}>
        {ANCHOS.map((ancho) => (
          <div key={ancho} className={`h-3.5 ${ancho} ${BARRA}`} />
        ))}
      </div>
    ))}
  </div>
)

export default Esqueleto
