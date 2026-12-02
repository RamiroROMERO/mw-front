import { ModalSearchDocuments } from '@Components/modalSearch';

const SEARCH_COLUMNS = [
  { label: 'page.providers.modal.viewProv.table.dni', field: 'dni', width: '30%' },
  { label: 'page.providers.modal.viewProv.table.name', field: 'name', width: '60%' }
];

// Buscar proveedor: búsqueda incremental (300 ms) por RTN o nombre, paginada en el servidor (GET providers/search).
const ModalViewProv = ({ data, setOpen }) => {
  const { fnSelectItem } = data;
  return <ModalSearchDocuments data={{ url: 'inventory/process/providers/search', columns: SEARCH_COLUMNS, onSelect: fnSelectItem }} setOpen={setOpen} />;
};

export default ModalViewProv;
