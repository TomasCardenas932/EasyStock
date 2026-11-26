<div align="center">

# EasyStock

**Sistema de gestión de inventario para una casa de repuestos de motos**

[Tablero de Trello](https://trello.com/b/iBgxIsqn/proyecto-integradoreasystock) 

</div>

---

## Descripción

EasyStock centraliza el control de stock de un comercio de repuestos de motos que hoy se
administra de forma manual. El negocio maneja varios miles de referencias filtros, kits de
transmisión, pastillas de freno, lubricantes, cubiertas y repuestos de motor provenientes de
distintos proveedores, cada uno con su propia codificación, lo que genera diferencias entre el
stock registrado y el stock físico.

El sistema unifica el catálogo de artículos, proveedores y precios en una única base de datos,
actualiza las existencias a partir de las ventas y de las entradas de mercadería, y anticipa los
faltantes con un Dashboard que muestra los artículos sin stock, los que hay que reponer según un
umbral mínimo por artículo y los que no tienen precio al público. Cada usuario ingresa con su
email y su contraseña, y su rol define qué pantallas puede usar. La interfaz se puede usar en
modo claro o en modo oscuro.


## Como usar

Para poder usar el sistema se debe entrar a la terminal de windows y en la carpeta de backend y frontend se debe hacer lo siguiente:

1. En tu primera vez usando el programa usar este comando para instalar todos los modulos necesarios: 
    ```
    npm i
    ```

2. Usar los siguientes comandos para tener la base de datos al dia y con articulso de prueva
    ```
    npm run db:migrate && npm run db:seed
    ```

3. Para el correcto funcionamiento se debe ejecutar en dos consolas por separado el siguiente comando en la carpeta de frontend y backend:
    ```
    npm run dev
    ```

4. Abrir http://localhost:5173 e iniciar sesión con el usuario administrador que carga el seeder `backend/src/seeders/20261022140000-admin-inicial.js`: el email es `tomas.cardenas@example.com` y la contraseña la muestra `npm run db:seed` en la consola (o es la de la variable de entorno `ADMIN_CONTRASENA`, si se definió antes de correrlo). Desde el menú del usuario, arriba a la derecha, se administran los usuarios y se cierra la sesión; el switch de al lado alterna entre el modo claro y el oscuro.

    Las sesiones se firman con el secreto de la variable de entorno `SESION_SECRETO`. Sin ella, el backend genera uno al azar la primera vez y lo guarda en `backend/src/database/sesion.secreto`, que no se sube al repositorio. Con `NODE_ENV=production` la variable es obligatoria.

5. La documentación de la API, con las pruebas de cada endpoint, está en Swagger: con el backend corriendo, abrir http://localhost:3001/api-docs (o http://localhost:3001/api/docs). Desde ahí se pueden probar los endpoints con "Try it out", después de iniciar sesión con `POST /sesion`.

6. Para correr esas mismas pruebas de forma automática, en la carpeta de backend (usan una base temporal en memoria, no tocan la de desarrollo):
    ```
    npm test
    ```

## Versión de escritorio

EasyStock también se instala como un programa de Windows, para usarlo en una sola PC sin abrir consolas ni el navegador. La raíz del repositorio lo arma con Electron (`main.js` y `package.json`): la ventana muestra la misma interfaz de React y el backend de Express corre dentro del programa, escuchando solo en esa PC (`127.0.0.1:47321`).

1. Instalar los módulos de `backend` y `frontend` (paso 1 de arriba) y después, en la raíz del repositorio:
    ```
    npm i
    ```

2. Para generar el instalador, en la raíz:
    ```
    npm run instalador
    ```
    Compila la interfaz y deja `instalador/EasyStock-Setup-1.0.0.exe`, con el código de `backend/src` y el build de `frontend/dist`. Ese archivo es lo único que hace falta para instalarlo en otra PC (no necesita Node.js). Como no está firmado, Windows puede mostrar el aviso "Windows protegió su PC": se sigue con "Más información" y "Ejecutar de todas formas".

3. Para probar el programa sin generar el instalador, en la raíz:
    ```
    npm start
    ```

4. La primera vez que se abre, el programa crea la base y el usuario administrador (`tomas.cardenas@example.com`) y muestra su contraseña una sola vez, con un botón para copiarla. Se cambia desde la pantalla de Usuarios. Los proveedores y artículos de ejemplo no se cargan: el catálogo arranca vacío.

    La base y el secreto de las sesiones quedan en `%APPDATA%\EasyStock`, fuera de la carpeta de instalación: se conservan al actualizar o desinstalar el programa. Las migraciones nuevas se aplican solas al abrirlo. Para empezar de cero (se pierden todos los datos), cerrar el programa y borrar esa carpeta.

Si se agrega una dependencia al backend, también hay que agregarla en el `package.json` de la raíz, con la misma versión: `npm run instalador` avisa si falta alguna.

## Autor

**Tomás Cárdenas**  Análisis, diseño y desarrollo del proyecto.

---

<div align="center">
<sub>Proyecto Integrador · Release Noviembre 2026</sub>
</div>
