import { Colxx } from '@Components/common/CustomBootstrap';
import { Button, ModalBody, ModalFooter, Row } from 'reactstrap';
import { SimpleTable } from '@Components/SimpleTable/SimpleTable';
import './viewEntryTable.css';
import { formatAccountCode } from '@Helpers/accountFormat';
import { useIntl } from 'react-intl';

// Drill-down de solo lectura del Libro Diario ("Ver Partida" — doble-click en el legacy).
const ModalViewEntry = ({ data, setOpen }) => {
  const intl = useIntl();
  const { entry, formatNumber, formatDate, accountFormat = '' } = data;

  if (!entry) return null;
  const { header, lines } = entry;

  const columns = [
    { title: 'page.diaryBook.table.accountNumber', field: 'accountNumber', width: 15, cell: (line) => formatAccountCode(line.accountNumber, accountFormat) },
    { title: 'page.diaryBook.table.accountName', field: 'accountName', width: 35 },
    { title: 'table.column.description', field: 'description', width: 25 },
    { title: 'page.diaryBook.table.debit', field: 'debit', width: 12.5, align: 'right', className: 'entry-number', cell: (line) => formatNumber(line.debit) },
    { title: 'page.diaryBook.table.credit', field: 'credit', width: 12.5, align: 'right', className: 'entry-number', cell: (line) => formatNumber(line.credit) }
  ];
  const footer = (
    <tfoot>
      <tr>
        <td colSpan={3} className="text-end">{intl.formatMessage({ id: 'table.column.total' })}</td>
        <td className="text-end entry-number">{formatNumber(header.totalDebit)}</td>
        <td className="text-end entry-number">{formatNumber(header.totalCredit)}</td>
      </tr>
    </tfoot>
  );

  return (
    <>
      <ModalBody>
        <Row className="mb-3">
          <Colxx xxs="6" sm="3">
            <strong>{intl.formatMessage({ id: "page.diaryBook.table.numberPDA" })}:</strong> {header.numberPDA}
          </Colxx>
          <Colxx xxs="6" sm="3">
            <strong>{intl.formatMessage({ id: "table.column.date" })}:</strong> {formatDate(header.date)}
          </Colxx>
          <Colxx xxs="12" sm="6">
            <strong>{intl.formatMessage({ id: "table.column.description" })}:</strong> {header.description}
          </Colxx>
        </Row>
        <Row>
          <Colxx xxs="12">
            <SimpleTable columns={columns} data={lines} size="sm" borderless wrap={false} className="entry-lines-table" rowIdPrefix="entry-line" footer={footer} />
          </Colxx>
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button color="danger" onClick={() => { setOpen(false) }}>
          <i className="bi bi-box-arrow-right" /> {intl.formatMessage({ id: 'button.exit' })}
        </Button>
      </ModalFooter>
    </>
  )
}

export default ModalViewEntry
