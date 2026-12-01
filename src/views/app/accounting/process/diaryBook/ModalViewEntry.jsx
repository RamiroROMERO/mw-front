import { Colxx } from '@Components/common/CustomBootstrap';
import { IntlMessages } from '@Helpers/Utils';
import { Button, ModalBody, ModalFooter, Row, Table } from 'reactstrap';
import './viewEntryTable.css';
import { formatAccountCode } from '@Helpers/accountFormat';

// Drill-down de solo lectura del Libro Diario ("Ver Partida" — doble-click en el legacy).
const ModalViewEntry = ({ data, setOpen }) => {
  const { entry, formatNumber, formatDate, accountFormat = '' } = data;

  if (!entry) return null;
  const { header, lines } = entry;

  return (
    <>
      <ModalBody>
        <Row className="mb-3">
          <Colxx xxs="6" sm="3">
            <strong>{IntlMessages("page.diaryBook.table.numberPDA")}:</strong> {header.numberPDA}
          </Colxx>
          <Colxx xxs="6" sm="3">
            <strong>{IntlMessages("table.column.date")}:</strong> {formatDate(header.date)}
          </Colxx>
          <Colxx xxs="12" sm="6">
            <strong>{IntlMessages("table.column.description")}:</strong> {header.description}
          </Colxx>
        </Row>
        <Row>
          <Colxx xxs="12">
            <Table borderless hover size="sm" responsive className="entry-lines-table">
              <thead>
                <tr>
                  <th style={{ width: '15%' }}>{IntlMessages('page.diaryBook.table.accountNumber')}</th>
                  <th style={{ width: '35%' }}>{IntlMessages('page.diaryBook.table.accountName')}</th>
                  <th style={{ width: '25%' }}>{IntlMessages('table.column.description')}</th>
                  <th className="text-end" style={{ width: '12.5%' }}>{IntlMessages('page.diaryBook.table.debit')}</th>
                  <th className="text-end" style={{ width: '12.5%' }}>{IntlMessages('page.diaryBook.table.credit')}</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line, index) => (
                  <tr key={line.id ?? index}>
                    <td>{formatAccountCode(line.accountNumber, accountFormat)}</td>
                    <td>{line.accountName}</td>
                    <td>{line.description}</td>
                    <td className="text-end entry-number">{formatNumber(line.debit)}</td>
                    <td className="text-end entry-number">{formatNumber(line.credit)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={3} className="text-end">{IntlMessages('table.column.total')}</td>
                  <td className="text-end entry-number">{formatNumber(header.totalDebit)}</td>
                  <td className="text-end entry-number">{formatNumber(header.totalCredit)}</td>
                </tr>
              </tfoot>
            </Table>
          </Colxx>
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button color="danger" onClick={() => { setOpen(false) }}>
          <i className="bi bi-box-arrow-right" /> {IntlMessages('button.exit')}
        </Button>
      </ModalFooter>
    </>
  )
}

export default ModalViewEntry
