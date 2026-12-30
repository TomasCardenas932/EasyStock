// Clases de Tailwind que se repiten en varias pantallas y formularios. Cada
// grupo reemplaza a una clase de los .css que habia antes (entre parentesis).

// Formularios de alta, modificacion y baja (abm-form y compania).
export const FORM = 'flex flex-col gap-5'
export const GRILLA = 'grid grid-cols-6 gap-4'
export const CAMPO = 'flex min-w-0 flex-col gap-1.5 [&>label]:text-sm [&>label]:font-semibold [&>label]:text-fg'
// Columnas que ocupa un campo en GRILLA. En pantallas angostas, todas.
export const SPAN: Record<number, string> = {
  2: 'col-span-2 max-sm:col-span-full',
  3: 'col-span-3 max-sm:col-span-full',
  4: 'col-span-4 max-sm:col-span-full',
  6: 'col-span-6 max-sm:col-span-full',
}
// input y select dentro de un CAMPO
export const CONTROL =
  'h-[42px] w-full rounded border border-line-strong bg-surface px-3 py-2.5 text-[15px] text-fg placeholder:text-placeholder focus-visible:border-focus focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus disabled:bg-surface-muted disabled:text-muted aria-invalid:border-2 aria-invalid:border-danger aria-invalid:px-[11px] aria-invalid:py-[9px]'
// Valor calculado dentro de un CAMPO, del mismo tamano que un CONTROL.
export const CALCULADO =
  'flex h-[42px] items-center rounded border border-line bg-surface-muted px-3 text-[15px] text-fg tabular-nums'
export const DESCRIPCION = 'text-soft'
export const AYUDA = 'text-[13px] text-muted'
export const ERROR = "text-[13px] font-semibold text-danger before:content-['!_']"
export const ERROR_GENERAL = 'border-l-4 border-danger bg-danger-soft px-3.5 py-3 text-sm font-semibold text-fg'
export const EXITO = 'border-l-4 border-accent-indicator bg-accent-soft px-3.5 py-3 text-sm font-semibold text-fg'
export const ADVERTENCIA = 'border-l-4 border-danger bg-danger-soft px-3.5 py-3 text-sm text-fg'
// Botones al pie del formulario: en pantallas angostas se reparten el ancho.
export const ACCIONES = 'flex flex-wrap justify-end gap-3 max-sm:*:flex-1'
// Datos del registro antes de confirmar (abm-resumen): un <dl>.
export const RESUMEN =
  'm-0 grid grid-cols-[max-content_1fr] gap-x-5 gap-y-2 rounded-md border border-line bg-surface-alt p-4 [&_dt]:text-sm [&_dt]:text-muted [&_dd]:m-0 [&_dd]:font-semibold [&_dd]:text-fg [&_dd]:wrap-anywhere'

// Tablas (tabla, tabla-contenedor, num, mono).
export const CONTENEDOR = 'overflow-x-auto rounded-md border border-line bg-surface'
export const TABLA = 'w-full border-collapse text-sm'
const TH_BASE = 'bg-accent-strong px-4 py-3 text-[13px] font-semibold tracking-[0.3px] whitespace-nowrap text-on-accent'
export const TH = `${TH_BASE} text-left`
export const TH_NUM = `${TH_BASE} text-right`
// Celdas del cuerpo: linea arriba desde la segunda fila y fondo con el mouse
// encima. FILA sola, para las celdas con otro padding o que bajan de linea.
export const FILA = 'in-[tr+tr]:border-t in-[tr+tr]:border-line in-[tr:hover]:bg-accent-faint'
export const TD = `px-4 py-3 whitespace-nowrap ${FILA}`
export const NUM = 'text-right tabular-nums'
// Fila elegida: fondo marcado y barra a la izquierda, como el item activo de
// la sidebar.
export const ELEGIDA =
  'in-aria-selected:bg-accent-soft in-aria-selected:font-semibold in-aria-selected:text-accent-text first:in-aria-selected:shadow-[inset_3px_0_0_var(--accent-indicator)]'
// Barra gris que late en los esqueletos de carga. Quieta si el sistema pide
// menos movimiento.
export const BARRA = 'rounded bg-line motion-safe:animate-pulse'
export const MONO = 'font-mono text-soft'

// Pantallas con listado (catalogo-*). PANTALLA ocupa justo el alto visible
// (sin el topbar ni el padding de la pagina): LISTADO toma lo que sobra y
// scrollea dentro de su caja, asi botones y buscador quedan siempre a la vista.
// En pantallas angostas la sidebar va arriba y el alto fijo no cierra: la
// pagina vuelve a crecer y solo el listado tiene tope.
export const PANTALLA = 'flex h-[calc(100vh-var(--topbar-height)-64px)] flex-col max-md:h-auto'
export const LISTADO = `${CONTENEDOR} min-h-0 overflow-y-auto max-md:max-h-[calc((100vh-var(--topbar-height))*0.75)]`
export const ENCABEZADO = 'mb-4 flex flex-wrap items-end justify-between gap-4'
export const BOTONES = 'flex flex-wrap gap-2'
export const AVISO = 'mb-4 rounded-md bg-accent px-4 py-3 text-sm font-semibold text-on-accent empty:hidden'
export const ESTADO = 'rounded-md border border-line bg-surface p-4'
export const ESTADO_ERROR = 'rounded-md border border-danger bg-danger-soft p-4 font-medium text-danger'
// Titulo de una columna o de un grupo de opciones.
export const TITULO = 'mb-2 block p-0 text-sm font-semibold text-fg'
export const BUSCADOR = 'mb-4 flex flex-wrap gap-2'
// Chrome dibuja su propia cruz de borrado: se oculta para no duplicar "Limpiar".
export const BUSCADOR_INPUT =
  'flex-1 rounded border border-line-strong bg-surface px-3 py-2.5 text-[15px] text-fg placeholder:text-placeholder focus-visible:border-focus focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus [&::-webkit-search-cancel-button]:hidden'
export const FILTRO =
  'rounded border border-line-strong bg-surface px-3 py-2.5 text-[15px] text-fg focus-visible:border-focus focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus disabled:text-muted'
export const LIMPIAR =
  'cursor-pointer rounded border border-transparent px-3 text-sm text-soft underline hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'

// Botones: Boton los usa, y tambien un boton que no puede ser Boton (el de
// MenuDesplegable lleva ref y cambia de aspecto segun las props).
const VARIANTES = {
  primario:
    'border-accent bg-accent text-on-accent enabled:hover:border-accent-hover enabled:hover:bg-accent-hover',
  secundario:
    'border-line-strong bg-surface text-fg enabled:hover:border-line-hover enabled:hover:bg-surface-muted',
}
// Cada tamano trae su padding, letra y separacion: si se sumaran por className
// no habria forma de saber cual gana.
const TAMANOS = {
  chico: 'gap-2 px-3 py-[5px] text-[13px]',
  normal: 'gap-2 px-4 py-2.25 text-sm',
  grande: 'gap-2.5 px-[22px] py-3 text-[15px]',
  ancho: 'h-12 w-full gap-2 px-4 text-base',
}
export type Variante = keyof typeof VARIANTES
export type Tamano = keyof typeof TAMANOS
export const claseBoton = (variante: Variante, tamano: Tamano = 'normal') =>
  `inline-flex cursor-pointer items-center justify-center rounded border font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-55 ${VARIANTES[variante]} ${TAMANOS[tamano]}`

// Conmutador entre vistas: las tablas del Catalogo y las pestanas de los
// formularios de articulos y de clientes. La opcion elegida lleva aria-pressed.
export const CONMUTADOR = 'inline-flex gap-1 self-start rounded-md border border-line bg-surface-muted p-1'
export const OPCION_CONMUTADOR =
  'cursor-pointer rounded border border-transparent px-[18px] py-2 text-sm font-semibold text-muted hover:not-aria-pressed:bg-surface hover:not-aria-pressed:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus aria-pressed:cursor-default aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent'

// Opcion de un grupo de radios en forma de tarjeta: el <label> y, adentro, su
// <input> y el nombre.
export const TARJETA =
  'group flex cursor-pointer items-center gap-3 rounded-md border border-line bg-surface p-4 hover:border-line-hover has-checked:border-accent-indicator has-checked:bg-accent-faint has-checked:ring-1 has-checked:ring-accent-indicator has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus'
export const RADIO = 'size-[18px] flex-none cursor-pointer accent-accent outline-none'
export const NOMBRE_TARJETA = 'font-semibold text-fg group-has-checked:text-accent-text'

// Menus desplegables: el del usuario en el Topbar y MenuDesplegable.
export const LISTA_MENU = 'z-20 m-0 min-w-[220px] list-none rounded-md border border-line bg-surface py-1.5 shadow-menu'
export const OPCION_MENU =
  'block w-full cursor-pointer px-4 py-2.5 text-left text-sm font-semibold text-fg no-underline hover:bg-accent-faint focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus'
