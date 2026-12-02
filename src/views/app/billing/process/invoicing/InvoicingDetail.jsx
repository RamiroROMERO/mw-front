import { Row, Button } from 'reactstrap';
import { IntlMessages } from "@Helpers/Utils";
import { Colxx } from '@Components/common/CustomBootstrap';

// Agregar producto (como el Punto de venta): un botón abre el buscador de productos y, al elegir uno, el modal de línea pide cantidad, precio y descuento.
const InvoicingDetail = ({ fnViewProducts, isInvoiceSaved }) => {
  // Documento ya guardado: ya no se puede agregar ni modificar ítems del detalle
  // (igual que el legacy: Textbox_hw48 != 0 bloquea la edición completa de la venta).
  if (isInvoiceSaved) return null;

  return (
    <Row className="mb-3">
      <Colxx xxs="12" align="right">
        <Button color="primary" onClick={fnViewProducts}>
          <i className="bi bi-plus" /> {IntlMessages("button.addProduct")}
        </Button>
      </Colxx>
    </Row>
  );
};

export default InvoicingDetail;
