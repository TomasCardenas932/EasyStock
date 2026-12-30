'use strict';

// Formas de pago de una venta, como se guardan en la base. Los nombres que ve
// el usuario estan en frontend/src/components/ventas/tipos.ts.
const FORMAS_PAGO = {
  EFECTIVO: 'efectivo',
  TRANSFERENCIA: 'transferencia',
  DEBITO: 'debito',
  CREDITO: 'credito',
  // Solo para los clientes registrados: el Mostrador no tiene cuenta.
  CUENTA_CORRIENTE: 'cuenta_corriente',
};

module.exports = FORMAS_PAGO;
