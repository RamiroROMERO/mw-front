import { Colxx } from '@Components/common/CustomBootstrap'
import { Button, Row } from 'reactstrap'
import { IntlMessages } from '@Helpers/Utils'

// El detalle se captura en una modal (ModalEditItem, la misma que edita una línea): este botón abre el buscador de productos y, al elegir uno, se abre la modal con
// unidad, cantidad, precio, descuento, impuesto, lote y vencimiento. Así la pantalla principal queda con el encabezado, la tabla y los totales.
const DetailProduct = ({ fnViewProducts }) => (
  <Row className="mt-3">
    <Colxx xxs="12">
      <Button color="primary" onClick={() => fnViewProducts()}>
        <i className="bi bi-plus-lg" /> {IntlMessages('button.addProduct')}
      </Button>
    </Colxx>
  </Row>
)

export default DetailProduct
