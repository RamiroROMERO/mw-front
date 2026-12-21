import { useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { formatNumber } from '@Helpers/Utils';
import DateHelper from '@Helpers/DateHelper';
import { useForm, useReportPdfPreview } from '@Hooks';
import { request, notifyError } from '@Helpers/core';
import { TYPES, validateRange, buildRequest, toTotal } from './honorariosRules';

// SPEC v2-149-sr: tres reportes (honorarios en facturas, recibos de honorarios y total por médico), todos por GET. El PDF y el Excel los arma el back con las mismas filas.
const columnsFor = {
  lines: (t) => [
    { text: t('table.column.date'), dataField: 'date', type: 'date' },
    { text: t('page.honorariosReport.table.documentNumber'), dataField: 'documentNumber' },
    { text: t('page.honorariosReport.table.event'), dataField: 'eventId' },
    { text: t('page.honorariosReport.table.patientName'), dataField: 'patientName' },
    { text: t('page.honorariosReport.table.insurance'), dataField: 'insuranceName' },
    { text: t('table.column.provider'), dataField: 'providerName' },
    { text: t('page.honorariosReport.table.productName'), dataField: 'productName' },
    { text: t('page.honorariosReport.table.qty'), dataField: 'qty', type: 'number' },
    { text: t('page.honorariosReport.table.price'), dataField: 'price', type: 'number' },
    { text: t('table.column.total'), dataField: 'total', type: 'number' },
    { text: t('page.honorariosReport.table.hospitalValue'), dataField: 'hospitalValue', type: 'number' }
  ],
  receipts: (t) => [
    { text: t('table.column.date'), dataField: 'date', type: 'date' },
    { text: t('page.honorariosReport.table.receipt'), dataField: 'id' },
    { text: t('page.honorariosReport.table.documentNumber'), dataField: 'documentNumber' },
    { text: t('page.honorariosReport.table.event'), dataField: 'eventId' },
    { text: t('page.honorariosReport.table.patientName'), dataField: 'patientName' },
    { text: t('page.honorariosReport.table.insurance'), dataField: 'insuranceName' },
    { text: t('table.column.provider'), dataField: 'providerName' },
    { text: t('table.column.description'), dataField: 'description' },
    { text: t('page.honorariosReport.table.value'), dataField: 'value', type: 'number' },
    { text: t('page.honorariosReport.table.retention'), dataField: 'retention', type: 'number' },
    { text: t('table.column.total'), dataField: 'total', type: 'number' }
  ],
  summary: (t) => [
    { text: t('table.column.provider'), dataField: 'providerName' },
    { text: t('page.honorariosReport.table.linesTotal'), dataField: 'linesTotal', type: 'number' },
    { text: t('page.honorariosReport.table.receiptsTotal'), dataField: 'receiptsTotal', type: 'number' },
    { text: t('table.column.total'), dataField: 'total', type: 'number' }
  ]
};

export const useHonorariosReport = ({ setLoading }) => {
  // Un solo useIntl arriba: IntlMessages es un hook y no puede llamarse dentro de useMemo ni de las columnas.
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const [allData, setAllData] = useState([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');

  const { formState, onInputChange } = useForm({
    type: 'lines',
    dateStart: DateHelper.format(DateHelper.startOf(DateHelper.now(), 'month')),
    dateEnd: DateHelper.format(DateHelper.endOf(DateHelper.now(), 'month')),
    search: ''
  });

  const { type, dateStart, dateEnd, search } = formState;
  const typeOptions = TYPES.map((id) => ({ id, label: `page.honorariosReport.type.${id}` }));

  const visible = useMemo(() => {
    const text = String(search || '').trim().toUpperCase();
    if (!text) return allData;
    return allData.filter((item) => Object.values(item).join(' ').toUpperCase().includes(text));
  }, [allData, search]);

  const table = useMemo(() => ({
    title: t('page.honorariosReport.table.title'),
    columns: columnsFor[type](t),
    data: visible
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [type, visible, intl]);

  const fnSearchReport = (nextType = type) => {
    const invalid = validateRange({ dateStart, dateEnd });
    setError(invalid);
    if (invalid) return;
    const { url, params } = buildRequest({ type: nextType, dateStart, dateEnd });
    setLoading(true);
    request.GET(`${url}?${new URLSearchParams(params).toString()}`, (resp) => {
      setAllData(resp.data?.rows || []);
      setTotal(toTotal(resp.data));
      setLoading(false);
    }, () => {
      setLoading(false);
    });
  };

  const { previewReport, propsToModalViewPdf } = useReportPdfPreview({ setBusy: setLoading, errorId: 'page.honorariosReport.msg.exportError' });

  // Muestra el MISMO reporte en PDF (visor) o lo descarga en Excel; el back lo arma en memoria con los filtros elegidos.
  const fnDownload = (format) => {
    const invalid = validateRange({ dateStart, dateEnd });
    setError(invalid);
    if (invalid) return;
    const { url, params } = buildRequest({ type, dateStart, dateEnd }, format);
    // El PDF se muestra en el visor antes de imprimirlo o descargarlo; el Excel se descarga directo.
    if (format === 'pdf') { previewReport(url, params); return; }
    setLoading(true);
    request.GETPdf(url, params, `${type}.${format}`, (err) => {
      setLoading(false);
      notifyError(err, 'page.honorariosReport.msg.exportError');
    }, 'GET', () => setLoading(false));
  };

  const onTypeChange = (event) => {
    onInputChange(event);
    setAllData([]);
    setTotal(0);
    fnSearchReport(event.target.value);
  };

  useEffect(() => {
    fnSearchReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const propsToHeaderReport = {
    type, typeOptions, dateStart, dateEnd, search, error, onInputChange, onTypeChange,
    fnSearchReport: () => fnSearchReport(), fnExportExcel: () => fnDownload('xlsx'), fnPrint: () => fnDownload('pdf')
  };

  const propsToTotals = { total: formatNumber(total) };

  return { table, propsToHeaderReport, propsToTotals, propsToModalViewPdf };
};
