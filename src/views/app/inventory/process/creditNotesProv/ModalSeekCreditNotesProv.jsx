import { ModalSearchDocuments } from '@Components/modalSearch';

const TYPE_LABELS = {
  1: 'page.creditNotesProv.radio.discount',
  2: 'page.creditNotesProv.radio.cancellation',
  3: 'page.creditNotesProv.radio.devolution',
  4: 'page.creditNotesProv.radio.others'
};

const SEARCH_COLUMNS = [
  { label: 'table.column.date', field: 'date', width: '12%', type: 'date' },
  { label: 'page.creditNotesProv.input.internalNumber', field: 'documentId', width: '10%' },
  { label: 'page.creditNotesProv.input.numberCAI', field: 'numberCAI', width: '18%' },
  { label: 'table.column.provider', field: 'providerName', width: '25%' },
  { label: 'page.creditNotesProv.title.type', field: 'typeId', width: '10%', type: 'label', labels: TYPE_LABELS },
  { label: 'page.creditNotesProv.check.isMixed', field: 'isMixed', width: '10%', type: 'yesNo' },
  { label: 'table.column.value', field: 'valueLps', width: '15%', type: 'number' }
];

const mapRow = (item) => ({ ...item, providerName: item.providerData ? item.providerData.name : '' });

// Buscar nota de crédito: el servidor pagina y busca (N° fiscal, N° interno, descripción o proveedor); la nota completa se pide al elegirla.
const ModalSeekCreditNotesProv = ({ setOpen, data }) => {
  const { fnView } = data;
  return <ModalSearchDocuments data={{ url: 'inventory/process/creditNotes', columns: SEARCH_COLUMNS, onSelect: fnView, mapRow }} setOpen={setOpen} />;
};

export default ModalSeekCreditNotesProv;
