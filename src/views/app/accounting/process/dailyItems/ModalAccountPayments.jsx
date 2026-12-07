import { Button, ModalBody, ModalFooter, Row } from 'reactstrap';
import { SimpleTable } from '@Components/SimpleTable/SimpleTable';
import { Colxx } from '@Components/common/CustomBootstrap';
import { IntlMessages, formatDate, formatNumber } from '@Helpers/Utils';
import { useIntl } from 'react-intl';

// Botones "CxC"/"CxP" de cont_pdas.sc2 — grilla "Cuentas por Cobrar/Pagar Asignadas a
// este Documento" (cont_pdacxc.sc2 / cont_pdacxp.sc2). Lista los pagos que ESTA partida
// ya aplicó contra facturas existentes; "Agregar" abre el picker (ModalAccountPaymentsAdd).
const ModalAccountPayments = ({ data, setOpen }) => {
  const intl = useIntl();
  const { payments, entityLabel, fnOpenAdd, fnRemovePayment } = data;

  const columns = [
    { title: 'page.dailyItems.input.document', field: 'documentCode' },
    { header: entityLabel, field: 'entity', cell: (row) => row.customerName || row.providerName },
    { title: 'page.dailyItems.input.originalValue', field: 'originalValue', align: 'right', cell: (row) => formatNumber(row.originalValue) },
    { title: 'page.dailyItems.input.appliedValue', field: 'appliedValue', align: 'right', cell: (row) => formatNumber(row.appliedValue) },
    { title: 'page.dailyItems.input.date', field: 'date', cell: (row) => formatDate(row.date) },
    {
      title: 'page.invoicing.options', field: 'options', align: 'right',
      cell: (row) => (
        <Button type="button" className="btn-circle-table" color="danger" title={intl.formatMessage({ id: 'button.delete' })} onClick={() => fnRemovePayment(row.paymentId)}>
          <i className="bi bi-trash" />
        </Button>
      )
    }
  ];

  return (
    <>
      <ModalBody>
        <Row>
          <Colxx xxs="12" className="mb-2">
            <Button color="secondary" onClick={fnOpenAdd}>
              <i className="bi bi-plus-lg" /> {IntlMessages('page.dailyItems.button.addLine')}
            </Button>
          </Colxx>
          <Colxx xxs="12" style={{ maxHeight: 350, overflowY: 'auto' }}>
            <SimpleTable columns={columns} data={payments} size="sm" wrap={false} rowIdPrefix="payment" />
          </Colxx>
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button color="danger" onClick={() => setOpen(false)}>
          <i className="bi bi-box-arrow-right" /> {IntlMessages('button.exit')}
        </Button>
      </ModalFooter>
    </>
  );
}

export default ModalAccountPayments;
