import { ModalSearchDocuments } from '@Components/modalSearch';

const SEARCH_COLUMNS = [
  { label: 'table.column.date', field: 'date', width: '15%', type: 'date' },
  { label: 'table.column.provider', field: 'provider', width: '45%' },
  { label: 'table.column.numCai', field: 'numberCAI', width: '20%' },
  { label: 'button.count', field: 'accounted', width: '20%', type: 'yesNo', align: 'center' }
];

const mapRow = (item) => ({ ...item, provider: item.providerData?.name || '', accounted: Number(item.pdaNumber) > 0 });

// Buscar boleta: el servidor pagina y busca (N° fiscal, N° interno o proveedor); la boleta completa se pide al elegirla.
const ModalViewTickets = ({ setOpen, data }) => {
  const { fnViewTicket } = data;
  const select = (item) => { setOpen(false); fnViewTicket(item); };
  return <ModalSearchDocuments data={{ url: 'inventory/process/ticketPurchase', columns: SEARCH_COLUMNS, onSelect: select, mapRow }} setOpen={setOpen} />;
};

export default ModalViewTickets;
