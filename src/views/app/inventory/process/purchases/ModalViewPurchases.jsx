import { useMemo } from 'react';
import { formatDate, formatNumber, IntlMessages } from '@Helpers/Utils';
import { ModalSearchContent } from '@Components/modalSearch';

// Buscar compra: el servidor pagina y busca (N° de factura, N° interno o proveedor) y solo envía las columnas de la lista;
// la compra completa, con sus líneas, se pide al elegirla (GET /purchases/:id).
const ModalViewPurchases = ({ setOpen, data }) => {
  const { fnSelect } = data;

  // IntlMessages es un hook: se piden los textos aquí arriba, no dentro de useMemo ni de las celdas.
  const textDocumentId = IntlMessages('page.purchases.modal.viewPurchases.table.documentId');
  const textDate = IntlMessages('page.purchases.modal.viewPurchases.table.date');
  const textInvoice = IntlMessages('page.purchases.modal.viewPurchases.table.numCai');
  const textProvider = IntlMessages('page.purchases.modal.viewPurchases.table.provider');
  const textTotal = IntlMessages('page.purchases.modal.viewPurchases.table.total');

  const columns = useMemo(() => [
    { text: textDocumentId, dataField: 'documentId', headerStyle: { width: '10%' } },
    { text: textDate, dataField: 'date', headerStyle: { width: '15%' }, cell: ({ row }) => formatDate(row.original.date) },
    { text: textInvoice, dataField: 'invoiceNumber', headerStyle: { width: '20%' } },
    { text: textProvider, dataField: 'providerName', headerStyle: { width: '40%' } },
    { text: textTotal, dataField: 'total', headerStyle: { width: '15%', textAlign: 'right' }, style: { textAlign: 'right' }, cell: ({ row }) => formatNumber(row.original.total) }
  ], [textDocumentId, textDate, textInvoice, textProvider, textTotal]);

  const config = useMemo(() => ({
    url: 'inventory/process/purchases',
    columns,
    onSelect: fnSelect,
    pageSize: 50,
    extraParams: { isExpense: 0 }
  }), [columns, fnSelect]);

  return <ModalSearchContent data={config} setOpen={setOpen} />;
};

export default ModalViewPurchases;
