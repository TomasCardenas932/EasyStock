import { useState } from 'react'
import ComprasCliente from '../components/ventas/ComprasCliente.jsx'
import ElegirCliente from '../components/ventas/ElegirCliente.jsx'
import { textoCliente } from '../components/ventas/tipos.js'
import { ENCABEZADO, ESTADO, PANTALLA } from '../clases.js'

// SC007 - Comprobantes: se elige un cliente y se ven sus compras, filtradas por
// periodo. El periodo se conserva al cambiar de cliente.
const Comprobantes = () => {
  const [cliente, setCliente] = useState(null)
  const [periodo, setPeriodo] = useState({ desde: '', hasta: '' })

  return (
    <section className={PANTALLA}>
      <header className={ENCABEZADO}>
        <div>
          <h1>Comprobantes</h1>
          <p role="status">
            {cliente ? `Compras de ${textoCliente(cliente)}` : 'Elegi un cliente para ver sus compras.'}
          </p>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 gap-6 max-md:flex-col">
        <div className="flex min-h-0 min-w-0 flex-[0_0_38%] flex-col max-md:flex-none">
          <ElegirCliente clienteId={cliente?.id ?? null} onElegir={setCliente} />
        </div>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {cliente ? (
            <ComprasCliente
              key={cliente.id}
              clienteId={cliente.id}
              periodo={periodo}
              onPeriodo={setPeriodo}
            />
          ) : (
            <p className={ESTADO}>Todavia no hay un cliente elegido.</p>
          )}
        </div>
      </div>
    </section>
  )
}

export default Comprobantes
