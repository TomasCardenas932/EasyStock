// Arma lo que empaqueta Electron: compila la interfaz con Vite y copia a
// desktop/ el backend (solo src/, sin la base ni el secreto de desarrollo) y
// el build. Corre antes de npm start y de npm run instalador; las copias no se
// suben al repositorio (.gitignore).
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..', '..');
const DESKTOP = path.join(__dirname, '..');
const BACKEND_SRC = path.join(RAIZ, 'backend', 'src');
const DATOS_DESARROLLO = path.join(BACKEND_SRC, 'database');

// El backend se carga con los node_modules de desktop/: cada dependencia del
// backend tiene que estar en desktop/package.json, con la misma version.
const verificarDependencias = () => {
  const backend = require(path.join(RAIZ, 'backend', 'package.json')).dependencies;
  const desktop = require(path.join(DESKTOP, 'package.json')).dependencies;
  const distintas = Object.entries(backend)
    .filter(([nombre, version]) => desktop[nombre] !== version)
    .map(([nombre, version]) => `${nombre}@${version}`);

  if (distintas.length > 0) {
    throw new Error(`Agregar a desktop/package.json las dependencias del backend: ${distintas.join(', ')}`);
  }
};

const copiar = (origen, destino, filter) => {
  fs.rmSync(destino, { recursive: true, force: true });
  fs.cpSync(origen, destino, { recursive: true, filter });
};

verificarDependencias();

execSync('npm run build', { cwd: path.join(RAIZ, 'frontend'), stdio: 'inherit' });

copiar(BACKEND_SRC, path.join(DESKTOP, 'backend', 'src'), (archivo) => !archivo.startsWith(DATOS_DESARROLLO));
copiar(path.join(RAIZ, 'frontend', 'dist'), path.join(DESKTOP, 'frontend'));

console.log('Backend e interfaz copiados a desktop/');
