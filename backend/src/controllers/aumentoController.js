const { sequelize, Producto } = require('../models');

// Aumento del costo de los articulos de una categoria o de un proveedor. clave:
// 'categoria' o 'proveedor', el registro que cargarPorNombre dejo en req. Cada
// articulo sube el porcentaje pedido, redondeado a pesos enteros (sus precios al
// publico suben con el: se calculan sobre el costo), y queda en
// Movimientos como modificacion si su costo cambio. Entran todos o ninguno,
// como en el pedido desde Excel.
const aumentarCostoDe = (clave) => async (req, res) => {
  const { porcentaje } = req.body;
  const actualizados = await sequelize.transaction(async (transaction) => {
    const opciones = { transaction, autor: req.sesion.autor() };
    const productos = await Producto.findAll({
      where: { [`${clave}Id`]: req[clave].id },
      transaction,
    });
    for (const producto of productos) {
      // Multiplica antes de dividir: con un porcentaje entero la cuenta es
      // exacta y un ,5 redondea siempre para arriba.
      const costo = Math.round((producto.costo * (100 + porcentaje)) / 100);
      await producto.update({ costo }, opciones);
    }
    return productos.length;
  });
  res.json({ actualizados });
};

module.exports = { aumentarCostoDe };
