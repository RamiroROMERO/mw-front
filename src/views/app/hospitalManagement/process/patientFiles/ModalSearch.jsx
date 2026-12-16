import { request, buildUrl } from '@Helpers/core'
import { ModalSearchDocuments } from '@Components/modalSearch'

// Columnas del buscador de expedientes (el servidor pagina y busca por código, DNI o nombre).
const SEARCH_COLUMNS = [
  { label: 'input.codePhysic', field: 'code', width: '15%' },
  { label: 'table.column.dni', field: 'dni', width: '25%' },
  { label: 'table.column.name', field: 'name', width: '45%' },
  { label: 'table.column.dateIn', field: 'dateIn', width: '15%', type: 'date' }
];

const ModalSearch = ({ data, setOpen }) => {
  const { setLoading, onBulkForm, setListCities, fnGetEvents } = data;

  const fnViewFile = (row) => {
    setLoading(true);
    request.GET(buildUrl('admin/locateMunic', { codeDepto: row.estateCode }), (resp) => {
      const munic = resp.data.map((item) => {
        return {
          value: item.code,
          code: item.code,
          label: item.name,
          codeDepto: item.codeDepto
        }
      });
      setListCities(munic);
      onBulkForm({ ...row, noDocument: false });
      setOpen(false);
      setLoading(false);
    }, () => {

      setLoading(false);
    });

    fnGetEvents(row.id);
  }

  return <ModalSearchDocuments data={{ url: 'hospital/process/expedients', columns: SEARCH_COLUMNS, onSelect: fnViewFile }} setOpen={setOpen} />;
}

export default ModalSearch
