import { useMemo } from 'react';
import { useIntl } from 'react-intl';
import { formatDate, formatNumber } from '@Helpers/Utils';
import ModalSearchContent from './ModalSearchContent';

// Buscador de documentos con paginación y búsqueda en el servidor (300 ms tras dejar de teclear). Se usa como `ModalContent` de <Modal>:
//   data: { url, columns: [{ label, field, width, type: 'date' | 'number' | 'status' | 'yesNo' | 'label' (con `labels: { valor: clave }`), align, hideOnMobile, cell }], onSelect, extraParams, mapRow }
// `label` es la clave de traducción (un solo useIntl aquí: IntlMessages es un hook y no puede ir dentro de una condición ni de un map).
const ModalSearchDocuments = ({ data, setOpen }) => {
  const { url, columns: spec = [], onSelect, extraParams, mapRow, pageSize = 50 } = data;
  const intl = useIntl();

  const columns = useMemo(() => spec.map((col) => {
    const right = col.type === 'number' || col.align === 'right';
    const hidden = col.hideOnMobile ? { classes: 'd-xs-none-table-cell', headerClasses: 'd-xs-none-table-cell' } : {};
    let cell = col.cell;
    if (!cell && col.type === 'date') cell = ({ row }) => (row.original[col.field] ? formatDate(String(row.original[col.field]).slice(0, 10)) : '');
    if (!cell && col.type === 'status') cell = ({ row }) => intl.formatMessage({ id: row.original[col.field] ? 'label.title.active' : 'label.title.inactive' });
    if (!cell && col.type === 'yesNo') cell = ({ row }) => intl.formatMessage({ id: row.original[col.field] ? 'option.yes' : 'option.no' });
    if (!cell && col.type === 'label') cell = ({ row }) => (col.labels?.[row.original[col.field]] ? intl.formatMessage({ id: col.labels[row.original[col.field]] }) : '');
    if (!cell && col.type === 'number') cell = ({ row }) => formatNumber(row.original[col.field]);
    return {
      text: intl.formatMessage({ id: col.label }),
      dataField: col.field,
      headerStyle: { width: col.width, ...(right ? { textAlign: 'right' } : {}) },
      ...(right ? { style: { textAlign: 'right' } } : {}),
      ...(cell ? { cell } : {}),
      ...hidden
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [spec, intl.locale]);

  const config = useMemo(() => ({
    url, columns, onSelect, pageSize, extraParams, mapRow
  }), [url, columns, onSelect, pageSize, extraParams, mapRow]);

  return <ModalSearchContent data={config} setOpen={setOpen} />;
};

export default ModalSearchDocuments;
