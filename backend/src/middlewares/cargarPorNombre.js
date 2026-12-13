const ErrorHttp = require('../Excepciones/ErrorHttp');

// Busca el registro de Modelo con el :nombre de la ruta y lo deja en
// req[clave]. descripcion completa el 404: "No existe <descripcion> con el
// nombre ...".
const cargarPorNombre = (Modelo, clave, descripcion) => async (req, res, next) => {
  const { nombre } = req.params;
  const registro = await Modelo.findOne({ where: { nombre } });

  if (!registro) {
    throw new ErrorHttp(404, `No existe ${descripcion} con el nombre ${nombre}`);
  }

  req[clave] = registro;
  next();
};

module.exports = { cargarPorNombre };
