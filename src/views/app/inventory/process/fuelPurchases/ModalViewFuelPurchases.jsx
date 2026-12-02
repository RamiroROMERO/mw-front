import { request } from '@Helpers/core';
import { ModalSearchDocuments } from '@Components/modalSearch';
import { formFromPurchase } from './fuelPurchaseRules';

const SEARCH_COLUMNS = [
  { label: 'table.column.no', field: 'orderNumber', width: '10%' },
  { label: 'table.column.date', field: 'date', width: '15%', type: 'date' },
  { label: 'table.column.noInvoice', field: 'invoiceNumber', width: '15%' },
  { label: 'page.fuelPurchases.modal.viewFuelPurchases.table.driver', field: 'driver', width: '45%' },
  { label: 'table.column.total', field: 'total', width: '15%', type: 'number' }
];

const mapRow = (item) => ({ ...item, driver: item.driverData?.name ?? '' });

// Buscar orden: el servidor pagina y busca (N° de orden, factura o motorista); la orden completa se pide al elegirla.
const ModalViewFuelPurchases = ({ setOpen, data }) => {
  const { listDocuments, onBulkForm, setLoading } = data;

  const fnSelect = (item) => {
    setLoading(true);
    request.GET(`inventory/process/purchaseGas/${item.id}`, (resp) => {
      onBulkForm(formFromPurchase(resp.data, listDocuments));
      setOpen(false);
      setLoading(false);
    }, () => setLoading(false));
  };

  return <ModalSearchDocuments data={{ url: 'inventory/process/purchaseGas', columns: SEARCH_COLUMNS, onSelect: fnSelect, mapRow }} setOpen={setOpen} />;
};

export default ModalViewFuelPurchases;
