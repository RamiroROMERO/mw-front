import { Colxx } from '@Components/common/CustomBootstrap'
import { Button, Row } from 'reactstrap'
import { IntlMessages } from '@Helpers/Utils'

// La línea se captura en una modal (ModalTicketLine): este botón la abre vacía. Una línea puede ir o no al inventario; la modal pide lo que
// corresponde en cada caso. Así la pantalla principal queda solo con el encabezado, la tabla y los totales.
const DetailProduct = ({ fnAddLine, processed }) => (
  <Row className="mt-3 mb-3">
    <Colxx xxs="12">
      <Button color="primary" disabled={processed} onClick={fnAddLine}>
        <i className="bi bi-plus-lg" /> {IntlMessages('button.addProduct')}
      </Button>
    </Colxx>
  </Row>
)

export default DetailProduct
