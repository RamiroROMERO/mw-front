import { useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { formatNumber } from '@Helpers/Utils';
import { showDate } from '@Helpers/companyDate';
import { useForm, useReportPdfPreview } from '@Hooks';
import * as rules from './restaurantReportRules';

// Reportes de restaurante (SPEC ERP-CRM-22, entrega 5): una lectura `GET restaurant/reports/restaurantReports/:type` y la descarga del mismo reporte en PDF (visor) o Excel.
// Un filtro inválido se marca y NO llama al back; `GET`/`GETPdf` no notifican por sí mismos.
export const useRestaurantReports = ({ setLoading }) => {
  const intl = useIntl();
  const [report, setReport] = useState(() => rules.normalizeReport());
  const [searched, setSearched] = useState(false);
  const [errors, setErrors] = useState({});
  const [sendForm, setSendForm] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const { formState, onInputChange } = useForm({ type: 'byProduct', dateStart: '', dateEnd: '' });

  const check = () => {
    setSendForm(true);
    const found = rules.validateReport(formState);
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const fnSearch = () => {
    if (!check()) return;
    const { url, params } = rules.buildRequest(formState);
    setLoading(true);
    request.GET(buildUrl(url, params), (resp) => {
      setReport(rules.normalizeReport(resp.data));
      setSearched(true);
      setLoading(false);
    }, (err) => {
      setLoading(false);
      notifyError(err, 'page.restaurantReports.msg.error');
    });
  };

  // El PDF se muestra en el visor antes de imprimirlo o descargarlo; el Excel se descarga directo.
  const { previewReport, propsToModalViewPdf } = useReportPdfPreview({ setBusy: setDownloading, errorId: 'page.restaurantReports.msg.error' });
  const fnDownload = (format) => {
    if (!check()) return;
    const { url, params } = rules.buildRequest(formState, format);
    if (format === 'pdf') { previewReport(url, params); return; }
    const title = intl.formatMessage({ id: rules.typeTitleId(formState.type) });
    setDownloading(true);
    request.GETPdf(url, params, rules.fileName(title, format), (err) => {
      setDownloading(false);
      notifyError(err, 'page.restaurantReports.msg.error');
    }, 'GET', () => setDownloading(false));
  };

  const columns = useMemo(() => (rules.typeOf(formState.type)?.columns || []).map((c) => {
    const column = { text: intl.formatMessage({ id: c.label }), dataField: c.field };
    if (c.isNumber) { column.style = { textAlign: 'right' }; column.cell = ({ row }) => formatNumber(row.original[c.field], '', 2); }
    if (rules.isDateField(c.field)) column.cell = ({ row }) => showDate(row.original[c.field]);
    return column;
  }), [formState.type, intl]);

  const table = { title: '', columns, data: report.rows };
  const onTypeChange = (e) => { onInputChange(e); setReport(rules.normalizeReport()); setSearched(false); };

  return { formState, errors, sendForm, downloading, report, searched, table, onInputChange, onTypeChange, fnSearch, fnDownload, propsToModalViewPdf };
};
