// Prepara lo que empaqueta Electron: verifica las dependencias y compila la
// interfaz con Vite (frontend/dist). Corre antes de npm start y de
// npm run instalador.
const { execSync } = require('child_process');
const path = require('path');

const RAIZ = path.join(__dirname, '..');

// En el instalador el backend va sin sus node_modules y usa los de la raiz:
// cada dependencia del backend tiene que estar en el package.json de la raiz,
// con la misma version.
const verificarDependencias = () => {
  const backend = require(path.join(RAIZ, 'backend', 'package.json')).dependencies;
  const raiz = require(path.join(RAIZ, 'package.json')).dependencies;
  const distintas = Object.entries(backend)
    .filter(([nombre, version]) => raiz[nombre] !== version)
    .map(([nombre, version]) => `${nombre}@${version}`);

  if (distintas.length > 0) {
    throw new Error(`Agregar al package.json de la raiz las dependencias del backend: ${distintas.join(', ')}`);
  }
};

verificarDependencias();

execSync('npm run build', { cwd: path.join(RAIZ, 'frontend'), stdio: 'inherit' });
