import { ModalSearchDocuments } from '@Components/modalSearch';

// Columnas del buscador de Traslados, Requisiciones, Reintegros y Ajustes (comparten la tabla inv_requis).
const SEARCH_COLUMNS = [
  { label: 'table.column.documentId', field: 'documentId', width: '10%' },
  { label: 'table.column.date', field: 'date', width: '15%', type: 'date' },
  { label: 'table.column.store', field: 'store', width: '30%' },
  { label: 'table.column.destination', field: 'destination', width: '30%' },
  { label: 'page.transfersToStores.table.column.noPhysical', field: 'noPhysical', width: '15%' }
];

const REINT_PROVIDER = 1;

// El nombre del almacén y del destino (o del proveedor en un reintegro a proveedor) salen de la fila; la cabecera completa y el detalle se piden al elegirla.
const mapRow = (item) => ({
  ...item,
  store: item.invStore ? item.invStore.name : '',
  destination: item.providerData && Number(item.reintType) === REINT_PROVIDER ? item.providerData.name : (item.invAssign ? item.invAssign.name : ''),
  noPhysical: item.physicalNumber
});

// data: { url, onSelect(row) }. La búsqueda es paginada en el servidor.
const ModalViewTransfers = ({ setOpen, data }) => {
  const { url, onSelect } = data;
  const select = (row) => { setOpen(false); onSelect(row.id); };
  return <ModalSearchDocuments data={{ url, columns: SEARCH_COLUMNS, onSelect: select, mapRow }} setOpen={setOpen} />;
};

export default ModalViewTransfers;
