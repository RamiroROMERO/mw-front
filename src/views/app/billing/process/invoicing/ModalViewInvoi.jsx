import { useMemo } from "react";
import { formatDate, formatNumber, IntlMessages, validInt } from "@Helpers/Utils";
import { ModalSearchContent } from "@Components/modalSearch";
import { API_PATH } from "./invoicingRules";

// Buscar factura: el servidor pagina y busca (por cliente, RTN, número fiscal o número) y solo envía las columnas de la lista; la factura completa se pide al elegirla.
const ModalViewInvoi = (props) => {
  const { data, setOpen } = props;
  const { fnSelect, search = '' } = data;

  // IntlMessages es un hook: se piden los textos aquí arriba, no dentro de useMemo ni de las celdas.
  const textDate = IntlMessages("page.invoicing.table.date");
  const textNumber = IntlMessages("page.invoicing.table.number");
  const textInvoice = IntlMessages("page.invoicing.table.invoice");
  const textCustomer = IntlMessages("page.invoicing.table.customer");
  const textState = IntlMessages("page.invoicing.table.state");
  const textValue = IntlMessages("page.invoicing.table.value");
  const textDoc = IntlMessages("page.invoicing.table.doc");
  const stateText = {
    voided: IntlMessages("page.invoicing.state.voided"),
    fiscal: IntlMessages("page.invoicing.state.fiscal"),
    draft: IntlMessages("page.invoicing.state.draft")
  };
  const paymentText = {
    paid: IntlMessages("page.invoicing.paymentStatus.paid"),
    pending: IntlMessages("page.invoicing.paymentStatus.pending")
  };

  const columns = useMemo(() => [
    { text: textDate, dataField: "date", headerStyle: { width: '13%' }, cell: ({ row }) => formatDate(row.original.date) },
    { text: textNumber, dataField: "documentId", headerStyle: { width: '10%' }, classes: 'd-xs-none-table-cell', headerClasses: 'd-xs-none-table-cell' },
    { text: textInvoice, dataField: "fiscalNumber", headerStyle: { width: '18%' }, classes: 'd-md-none-table-cell', headerClasses: 'd-md-none-table-cell' },
    { text: textCustomer, dataField: "customerName", headerStyle: { width: '25%' } },
    {
      text: textState, dataField: "stateKey", headerStyle: { width: '14%' },
      cell: ({ row }) => [stateText[row.original.stateKey], row.original.stateKey === 'fiscal' ? paymentText[row.original.paymentStatus] : ''].filter(Boolean).join(' · ')
    },
    { text: textValue, dataField: "total", headerStyle: { width: '12%', textAlign: 'right' }, style: { textAlign: 'right' }, cell: ({ row }) => formatNumber(row.original.total) },
    { text: textDoc, dataField: "documentCode", headerStyle: { width: '6%' }, classes: 'd-md-none-table-cell', headerClasses: 'd-md-none-table-cell' }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [textDate, textNumber, textInvoice, textCustomer, textState, textValue, textDoc, stateText.voided, stateText.fiscal, stateText.draft, paymentText.paid, paymentText.pending]);

  const config = useMemo(() => ({
    url: API_PATH,
    columns,
    onSelect: fnSelect,
    pageSize: 50,
    extraParams: search ? { search } : undefined,
    mapRow: (item) => ({ ...item, stateKey: validInt(item.isVoided) === 1 ? 'voided' : validInt(item.documentId) > 0 ? 'fiscal' : 'draft' })
  }), [columns, fnSelect, search]);

  return <ModalSearchContent data={config} setOpen={setOpen} />;
};

export default ModalViewInvoi;
