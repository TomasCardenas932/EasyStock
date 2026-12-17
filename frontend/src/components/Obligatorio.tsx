// Marca de campo obligatorio, a la derecha de su etiqueta. Los lectores de
// pantalla la saltean: el control lleva required, que ya anuncian.
const Obligatorio = () => (
  <span className="font-normal text-danger" aria-hidden="true"> (*)</span>
)

export default Obligatorio
