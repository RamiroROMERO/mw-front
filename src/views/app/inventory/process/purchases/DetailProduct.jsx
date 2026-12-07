import { Colxx } from '@Components/common/CustomBootstrap'
import { Button, Row } from 'reactstrap'
import { IntlMessages } from '@Helpers/Utils'
import { useIntl } from 'react-intl';

// El detalle se captura en una modal (ModalPurchaseLine): este botón abre el buscador de productos y, al elegir uno, se abre la modal con
// cantidad, precio, descuento, impuesto, lote y vencimiento. Así la pantalla principal queda solo con el encabezado, la tabla y los totales.
// SPEC v2-29-sr: en una compra procesada no se agregan ni cambian líneas (el back lo rechaza).
const DetailProduct = ({ storeId, fnViewProducts, sendFormDeta, formValidationDeta, isProcessed = false }) => {
  const intl = useIntl();
  const { productCodeValid } = formValidationDeta || {};
  return (
    <Row className="mt-3">
      <Colxx xxs="12">
        <Button color="primary" disabled={isProcessed} onClick={() => fnViewProducts(storeId)}>
          <i className="bi bi-plus-lg" /> {IntlMessages('button.addProduct')}
        </Button>
        {sendFormDeta && productCodeValid && (<div className="invalid-feedback d-block">{intl.formatMessage({ id: productCodeValid })}</div>)}
      </Colxx>
    </Row>
  )
}

export default DetailProduct
