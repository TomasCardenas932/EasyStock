// El precio al publico no se guarda: es el costo mas un porcentaje. El
// formulario de articulos hace la misma cuenta para mostrarlo mientras se
// escribe (frontend/src/components/porcentaje.ts).

// Precio en pesos enteros. Multiplica antes de dividir: con un porcentaje
// entero la cuenta es exacta y un ,5 redondea siempre para arriba.
const precioDe = (costo, porcentaje) =>
  porcentaje == null ? null : Math.round((costo * (100 + porcentaje)) / 100);

// La cuenta inversa, para los precios que llegan en pesos (la carga desde Excel
// y los que ya estaban en la base): el porcentaje con menos decimales, desde
// dos, que da exactamente ese precio. null si no hay precio o si el costo es 0,
// que no tiene un porcentaje posible.
const porcentajeDe = (costo, precio) => {
  if (precio == null || costo === 0) return null;
  const exacto = ((precio - costo) * 100) / costo;
  for (let decimales = 2; decimales < 10; decimales++) {
    const porcentaje = Number(exacto.toFixed(decimales));
    if (precioDe(costo, porcentaje) === precio) return porcentaje;
  }
  return exacto;
};

module.exports = { precioDe, porcentajeDe };
