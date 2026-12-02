import { useMemo, useState } from "react";
import { ModalBody, Row } from "reactstrap";
import { Colxx } from '@Components/common/CustomBootstrap';
import DateCalendar from '@Components/dateCalendar';
import { SimpleSelect } from '@Components/simpleSelect';
import { formatDate, formatNumber, IntlMessages } from "@Helpers/Utils";
import { ModalSearchContent } from "@Components/modalSearch";
import { INVOICES_PATH, buildInvoiceParams, invoiceState } from "./posCaptureRules";

// Facturas del POS (SPEC v2-80-sr): por páginas en el servidor, por defecto las del día de la sesión (se puede elegir un rango de fechas). El cajero ve solo las suyas y el
// Supervisor de Cajas ve y reimprime las de TODOS los cajeros, con su columna de cajero y un filtro por cajero. Solo lectura: abrir una factura la muestra bloqueada.
const ModalSeekPosInvoices = (props) => {
  const { data, setOpen } = props;
  const { sessionId, fnSelect, isSupervisor = false, cashiers = [], search = '' } = data;

  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [cashierId, setCashierId] = useState('0');

  const stateText = {
    voided: IntlMessages("page.invoicing.state.voided"),
    closed: IntlMessages("page.pointSales.state.closed"),
    issued: IntlMessages("page.invoicing.state.fiscal")
  };
  const textDate = IntlMessages("page.invoicing.table.date");
  const textNumber = IntlMessages("page.invoicing.table.number");
  const textInvoice = IntlMessages("page.invoicing.table.invoice");
  const textCustomer = IntlMessages("page.invoicing.table.customer");
  const textState = IntlMessages("page.invoicing.table.state");
  const textValue = IntlMessages("page.invoicing.table.value");
  const textDoc = IntlMessages("page.invoicing.table.doc");
  const textPayment = IntlMessages("page.pointSales.table.payment");
  const textCashier = IntlMessages("page.pointSales.modal.cashClose.table.cashier");

  const columns = useMemo(() => [
    { text: textDate, dataField: "date", headerStyle: { 'width': '12%' }, cell: ({ row }) => formatDate(row.original.date) },
    { text: textNumber, dataField: "documentId", headerStyle: { 'width': '9%' }, classes: 'd-xs-none-table-cell', headerClasses: 'd-xs-none-table-cell' },
    { text: textInvoice, dataField: "fiscalNumber", headerStyle: { 'width': '16%' }, classes: 'd-md-none-table-cell', headerClasses: 'd-md-none-table-cell' },
    { text: textCustomer, dataField: "customerName", headerStyle: { 'width': '20%' } },
    { text: textPayment, dataField: "paymentNames", headerStyle: { 'width': '13%' }, classes: 'd-md-none-table-cell', headerClasses: 'd-md-none-table-cell' },
    ...(isSupervisor ? [{ text: textCashier, dataField: "cashierName", headerStyle: { 'width': '12%' }, classes: 'd-md-none-table-cell', headerClasses: 'd-md-none-table-cell' }] : []),
    { text: textState, dataField: "state", headerStyle: { 'width': '10%' }, cell: ({ row }) => stateText[invoiceState(row.original)] },
    { text: textValue, dataField: "total", headerStyle: { width: '10%' }, style: { textAlign: 'right' }, cell: ({ row }) => formatNumber(row.original.total) },
    { text: textDoc, dataField: "documentCode", headerStyle: { 'width': '5%' }, classes: 'd-md-none-table-cell', headerClasses: 'd-md-none-table-cell' }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [isSupervisor, textCashier, textDate, textNumber, textInvoice, textCustomer, textPayment, textState, textValue, textDoc, stateText.voided, stateText.closed, stateText.issued]);

  const config = useMemo(() => ({
    url: INVOICES_PATH, columns, onSelect: fnSelect, extraParams: buildInvoiceParams({ sessionId, dateStart, dateEnd, cashierId, canFilterCashier: isSupervisor, search }), pageSize: 50, closeOnSelect: true
  }), [columns, fnSelect, sessionId, dateStart, dateEnd, cashierId, isSupervisor, search]);

  const onFilterChange = ({ target }) => {
    if (target.name === 'dateStart') setDateStart(target.value);
    if (target.name === 'dateEnd') setDateEnd(target.value);
    if (target.name === 'cashierId') setCashierId(target.value);
  };

  return (
    <>
      <ModalBody className="pb-0">
        <Row>
          <Colxx xxs="12" sm="4" md="3"><DateCalendar value={dateStart} name="dateStart" label="input.since" onChange={onFilterChange} /></Colxx>
          <Colxx xxs="12" sm="4" md="3"><DateCalendar value={dateEnd} name="dateEnd" label="input.until" onChange={onFilterChange} /></Colxx>
          {isSupervisor && (
            <Colxx xxs="12" sm="4" md="3">
              <SimpleSelect name="cashierId" label="page.pointSales.modal.cashClose.table.cashier" value={cashierId} onChange={onFilterChange} options={cashiers.map((item) => ({ id: item.value, name: item.label }))} />
            </Colxx>
          )}
        </Row>
      </ModalBody>
      <ModalSearchContent data={config} setOpen={setOpen} />
    </>
  );
};

export default ModalSeekPosInvoices;
