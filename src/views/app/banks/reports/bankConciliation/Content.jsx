import { Card, CardBody, Row } from 'reactstrap';
import ControlPanel from '@Components/controlPanel';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import Modal from '@Components/modal';
import HeaderForm from './HeaderForm';
import { LinesTable } from './LinesTable';
import TotalsPanel from './TotalsPanel';
import { ModalNewConciliation } from './ModalNewConciliation';
import { ModalSearchDocuments } from '@Components/modalSearch';
import { ModalPrintConciliation } from './ModalPrintConciliation';
import { useBankConciliation } from './useBankConciliation';

const SEARCH_COLUMNS = [
  { label: 'table.column.date', field: 'date', width: '15%', type: 'date' },
  { label: 'page.bankConciliation.input.periodName', field: 'period', width: '25%' },
  { label: 'select.bankCode', field: 'bankName', width: '30%' },
  { label: 'page.bankConciliation.input.valueBank', field: 'valueBank', width: '15%', type: 'number' },
  { label: 'page.bankConciliation.input.valueBook', field: 'valueBook', width: '15%', type: 'number' }
];

const BankConciliation = ({ setLoading }) => {
  const {
    header, onInputChangeHeader, lines, fnToggleConBank, fnToggleConBook, propsToControlPanel,
    propsToModalNew, propsToModalSearch, openModalNew, setOpenModalNew, openModalSearch, setOpenModalSearch,
    propsToTotals, propsToModalPrint, propsToModalViewPdf, openModalPrint, setOpenModalPrint
  } = useBankConciliation({ setLoading });

  const propsToModalNewWrapper = {
    ModalContent: ModalNewConciliation,
    title: 'page.bankConciliation.modal.title.new',
    open: openModalNew,
    setOpen: setOpenModalNew,
    maxWidth: 'md',
    data: propsToModalNew
  }

  const propsToModalSearchWrapper = {
    ModalContent: ModalSearchDocuments,
    title: 'page.bankConciliation.modal.title.search',
    open: openModalSearch,
    setOpen: setOpenModalSearch,
    maxWidth: 'lg',
    data: { url: 'banks/process/conciliations/search', columns: SEARCH_COLUMNS, onSelect: propsToModalSearch.fnSelectConciliation, mapRow: (row) => ({ ...row, period: `${(row.month || '').toUpperCase()}-${row.year}` }) }
  }

  const propsToModalPrintWrapper = {
    ModalContent: ModalPrintConciliation,
    title: 'page.bankConciliation.modal.title.print',
    open: openModalPrint,
    setOpen: setOpenModalPrint,
    maxWidth: 'sm',
    data: propsToModalPrint
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-5" />
              <HeaderForm header={header} onInputChangeHeader={onInputChangeHeader} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Row className="mt-4">
        <Colxx xxs="12" className="mb-3">
          <LinesTable lines={lines} fnToggleConBank={fnToggleConBank} fnToggleConBook={fnToggleConBook} />
        </Colxx>
      </Row>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <TotalsPanel propsToTotals={propsToTotals} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalNewWrapper} />
      <Modal {...propsToModalSearchWrapper} />
      <Modal {...propsToModalPrintWrapper} />
      <Modal {...propsToModalViewPdf} />
    </>
  );
}
export default BankConciliation;
