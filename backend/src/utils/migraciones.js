// Aplica las migraciones y los seeders que faltan, como npm run db:migrate y
// npm run db:seed (sequelize-cli). Lo usa la version de escritorio al
// arrancar, donde no hay consola para correr los comandos. Anota lo aplicado
// en las mismas tablas que sequelize-cli (SequelizeMeta y SequelizeData): una
// base preparada con los comandos de npm sigue sirviendo, y al reves.
const fs = require('fs');
const path = require('path');
const { sequelize, Sequelize } = require('../models');

const SRC = path.join(__dirname, '..');

// Tabla con el nombre de archivo de cada migracion o seeder ya aplicado.
const registro = (tabla) =>
  sequelize.define(
    tabla,
    { name: { type: Sequelize.STRING, allowNull: false, unique: true, primaryKey: true } },
    { tableName: tabla, timestamps: false }
  );

// Copia la base al lado del archivo original, con la fecha en el nombre para
// no pisar las anteriores. VACUUM INTO arma una copia consistente aunque la
// base este abierta.
const copiarBase = () => {
  const fecha = new Date().toISOString().replace(/[:.]/g, '-');
  return sequelize.query('VACUUM INTO ?', {
    replacements: [`${sequelize.options.storage}.${fecha}.bak`],
  });
};

// Corre en orden el up de los archivos que todavia no figuran en la tabla y
// devuelve los que corrio. Cada uno se anota apenas termina: si uno falla, los
// anteriores no se vuelven a correr la proxima vez. copiaAntes: copia la base
// antes de correrlos, si ya tenia alguno aplicado (una base nueva no tiene
// datos que perder).
const aplicar = async (carpeta, tabla, archivos, { copiaAntes = false } = {}) => {
  const Registro = registro(tabla);
  await Registro.sync();

  const aplicados = new Set((await Registro.findAll()).map((fila) => fila.name));
  const pendientes = archivos.filter((archivo) => !aplicados.has(archivo));

  if (copiaAntes && pendientes.length > 0 && aplicados.size > 0) await copiarBase();

  for (const archivo of pendientes) {
    await require(path.join(SRC, carpeta, archivo)).up(sequelize.getQueryInterface(), Sequelize);
    await Registro.create({ name: archivo });
  }
  return pendientes;
};

// Todas las migraciones, en el orden de sus nombres (empiezan con la fecha).
// Varias rearman tablas: antes se copia la base, asi una migracion que sale
// mal no se lleva los datos del comercio.
const migrar = () => {
  const archivos = fs
    .readdirSync(path.join(SRC, 'migrations'))
    .filter((archivo) => archivo.endsWith('.js'))
    .sort();
  return aplicar('migrations', 'SequelizeMeta', archivos, { copiaAntes: true });
};

// Solo los seeders indicados: los de datos de ejemplo no van en todas las
// bases.
const sembrar = (archivos) => aplicar('seeders', 'SequelizeData', archivos);

module.exports = { migrar, sembrar };
