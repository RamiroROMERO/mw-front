import { Card, CardBody, Row } from 'reactstrap';
import { SimpleTable } from '@Components/SimpleTable/SimpleTable';
import { Colxx } from '@Components/common/CustomBootstrap';
import ReactTable from '@Components/reactTable';
import { formatNumber } from '@Helpers/Utils';
import HeaderReport from './HeaderReport';
import { usePayments } from './usePayments';
import { useIntl } from 'react-intl';

const appliedColumns = [
  { title: 'table.column.nInvoice', field: 'documentCode' },
  { title: 'table.column.beneficiary', field: 'providerName' },
  { title: 'table.column.value', field: 'value', align: 'right', cell: (doc) => formatNumber(doc.value) }
];

const Payments = ({ setLoading }) => {
  const intl = useIntl();
  const { table, propsToHeaderReport, selectedRow, appliedDocuments } = usePayments({ setLoading });

  return (
    <>
      <Row>
        <Colxx xxs="12" className="mb-3">
          <Card>
            <CardBody>
              <HeaderReport {...propsToHeaderReport} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Row>
        <Colxx xxs="12" className="mb-3">
          <ReactTable {...table} />
        </Colxx>
      </Row>
      {selectedRow && (
        <Row>
          <Colxx xxs="12">
            <Card>
              <CardBody>
                <strong>{intl.formatMessage({ id: 'page.checkRequest.title.detailRequest' })}:</strong> {selectedRow.providerName} — {formatNumber(selectedRow.value)}
                <SimpleTable columns={appliedColumns} data={appliedDocuments} size="sm" wrap={false} className="mt-2" rowIdPrefix="applied" />
              </CardBody>
            </Card>
          </Colxx>
        </Row>
      )}
    </>
  );
}
export default Payments;
