import { Row } from 'reactstrap';
import { SimpleTable } from '@Components/SimpleTable/SimpleTable';
import { Colxx } from '@Components/common/CustomBootstrap';
import { formatNumber, formatDate } from '@Helpers/Utils';

export const ModalSearchConciliation = ({ data }) => {
  const { dataList, fnSelectConciliation } = data;

  const columns = [
    { title: 'table.column.date', field: 'date', cell: (row) => (row.date ? formatDate(String(row.date).slice(0, 10)) : '') },
    { title: 'page.bankConciliation.input.periodName', field: 'period', cell: (row) => `${(row.month || '').toUpperCase()}-${row.year}` },
    { title: 'select.bankCode', field: 'bankName' },
    { title: 'page.bankConciliation.input.valueBank', field: 'valueBank', align: 'right', cell: (row) => formatNumber(row.valueBank) },
    { title: 'page.bankConciliation.input.valueBook', field: 'valueBook', align: 'right', cell: (row) => formatNumber(row.valueBook) }
  ];

  return (
    <Row>
      <Colxx xxs="12">
        <SimpleTable columns={columns} data={dataList} size="sm" wrap={false} rowIdPrefix="conciliation" onRowClick={fnSelectConciliation} />
      </Colxx>
    </Row>
  );
}
