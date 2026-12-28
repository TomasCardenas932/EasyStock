import AltaProducto from '../components/productos/AltaProducto.jsx'
import ModificarProducto from '../components/productos/ModificarProducto.jsx'
import BajaProducto from '../components/productos/BajaProducto.jsx'
import ImportarProductos from '../components/productos/ImportarProductos.jsx'
import PedidoExcel from '../components/productos/PedidoExcel.jsx'
import AltaProveedor from '../components/proveedores/AltaProveedor.jsx'
import ModificarProveedor from '../components/proveedores/ModificarProveedor.jsx'
import BajaProveedor from '../components/proveedores/BajaProveedor.jsx'
import AumentoProveedor from '../components/proveedores/AumentoProveedor.jsx'
import AltaCategoria from '../components/categorias/AltaCategoria.jsx'
import ModificarCategoria from '../components/categorias/ModificarCategoria.jsx'
import BajaCategoria from '../components/categorias/BajaCategoria.jsx'
import AumentoCategoria from '../components/categorias/AumentoCategoria.jsx'
import { listarProductos, type Producto } from '../api/productos.js'
import { listarProveedores, type Proveedor } from '../api/proveedores.js'
import { listarCategorias, type Categoria } from '../api/categorias.js'

// Opciones de formatoPesos, para los montos que anima NumberFlow.
export const PESOS = { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 } as const
export const formatoPesos = new Intl.NumberFormat('es-AR', PESOS)

// El precio publico es opcional: sin precio se muestra un guion.
export const formatoPrecio = (precio: number | null) => (precio == null ? '-' : formatoPesos.format(precio))

export const formatoFecha = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

// Cada entidad describe como listarla, que columnas muestra y que modales abren
// los botones de ABM. filtros (opcional): por que campos se puede filtrar el
// listado, cada uno con la lista de su desplegable. femenino (opcional): los
// textos de la pagina concuerdan con una entidad femenina (las categorias).
// menuExcel (opcional): las opciones del menu "Importar Excel", cada una con el
// modal que abre. acciones (opcional): las opciones del menu de tres puntos de
// cada fila; cada una elige la fila y abre su modal. La pagina es la misma para
// todas: alcanza con agregar una entrada mas para sumar otra tabla.
const ENTIDADES = [
  {
    clave: 'productos',
    etiqueta: 'Articulos',
    titulo: 'Articulos',
    singular: 'articulo',
    plural: 'articulos',
    listar: listarProductos,
    buscador: {
      etiqueta: 'Buscar articulos',
      placeholder: 'Buscar por codigo o nombre',
    },
    filtros: [
      {
        campo: 'categoriaId',
        etiqueta: 'Categoria',
        plural: 'categorias',
        femenino: true,
        elegir: 'Elegi una categoria',
        listar: listarCategorias,
      },
      {
        campo: 'proveedorId',
        etiqueta: 'Proveedor',
        plural: 'proveedores',
        elegir: 'Elegi un proveedor',
        listar: listarProveedores,
      },
    ],
    columnas: [
      { titulo: 'Codigo', clase: 'mono', valor: (a: Producto) => a.codigo },
      { titulo: 'Nombre', valor: (a: Producto) => a.nombre },
      { titulo: 'Stock', clase: 'num', valor: (a: Producto) => a.stock },
      { titulo: 'Costo', clase: 'num', valor: (a: Producto) => formatoPesos.format(a.costo) },
      {
        titulo: 'Precio publico',
        clase: 'num',
        valor: (a: Producto) => formatoPrecio(a.precioPublico),
      },
      { titulo: 'Proveedor', valor: (a: Producto) => a.proveedor?.nombre ?? '-' },
      { titulo: 'Categoria', valor: (a: Producto) => a.categoria?.nombre ?? '-' },
    ],
    modales: {
      alta: AltaProducto,
      modificar: ModificarProducto,
      baja: BajaProducto,
      importar: ImportarProductos,
      pedido: PedidoExcel,
    },
    menuExcel: [
      { texto: 'Cargar articulos nuevos', modal: 'importar' },
      { texto: 'Ingresar pedido', modal: 'pedido' },
    ],
  },
  {
    clave: 'proveedores',
    etiqueta: 'Proveedores',
    titulo: 'Proveedores',
    singular: 'proveedor',
    plural: 'proveedores',
    listar: listarProveedores,
    buscador: {
      etiqueta: 'Buscar proveedores',
      placeholder: 'Buscar por nombre',
    },
    columnas: [
      { titulo: 'Nombre', valor: (p: Proveedor) => p.nombre },
      { titulo: 'Contacto', valor: (p: Proveedor) => p.contacto ?? '-' },
      { titulo: 'Direccion', valor: (p: Proveedor) => p.direccion ?? '-' },
      { titulo: 'Pagina web', valor: (p: Proveedor) => p.paginaWeb ?? '-' },
      { titulo: 'Email', valor: (p: Proveedor) => p.email ?? '-' },
      { titulo: 'Articulos', clase: 'num', valor: (p: Proveedor) => p.cantidadArticulos },
    ],
    modales: {
      alta: AltaProveedor,
      modificar: ModificarProveedor,
      baja: BajaProveedor,
      aumento: AumentoProveedor,
    },
    acciones: [{ texto: 'Aumentar costo', modal: 'aumento' }],
  },
  {
    clave: 'categorias',
    etiqueta: 'Categorias',
    titulo: 'Categorias',
    singular: 'categoria',
    plural: 'categorias',
    femenino: true,
    listar: listarCategorias,
    buscador: {
      etiqueta: 'Buscar categorias',
      placeholder: 'Buscar por nombre',
    },
    columnas: [
      { titulo: 'Nombre', valor: (c: Categoria) => c.nombre },
      { titulo: 'Articulos', clase: 'num', valor: (c: Categoria) => c.cantidadArticulos },
    ],
    modales: {
      alta: AltaCategoria,
      modificar: ModificarCategoria,
      baja: BajaCategoria,
      aumento: AumentoCategoria,
    },
    acciones: [{ texto: 'Aumentar costo', modal: 'aumento' }],
  },
]

export default ENTIDADES
