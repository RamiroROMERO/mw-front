import { useMemo, useState } from 'react';
import { request, notifyError, buildUrl } from '@Helpers/core';
import { useReportPdfPreview } from '@Hooks';
import { buildStockReportRequest, buildStockReportViewParams, defaultReportForm, needsStore, validateStockReport } from './stockReportRules';

// Modal "Reportes de Existencias" (SPEC v2-44-sr): pide el tipo de reporte, el almacén (no en el general), la fecha y el filtro de valores y
// descarga el documento en PDF o Excel. Es un GET de solo lectura que el back arma desde lo guardado; GETPdf no notifica por sí mismo, así
// que el error se avisa aquí. Un filtro incompleto se marca en pantalla y NO llama al back. Si el back rechaza, el modal queda abierto
// con su mensaje real.
export const useModalStock = ({ setOpen }) => {
  const [form, setForm] = useState(() => defaultReportForm());
  const [sendForm, setSendForm] = useState(false);
  const [downloading, setDownloading] = useState(false);
  // Tabla del reporte en pantalla ({ title, columns, rows, totals }); cambiar el filtro la quita porque ya no corresponde.
  const [report, setReport] = useState(null);

  const errors = useMemo(() => validateStockReport(form), [form]);
  // El PDF se ve en pantalla antes de descargarlo (regla de impresiones del proyecto); el Excel se descarga directo.
  const { previewReport, propsToModalViewPdf } = useReportPdfPreview({ setBusy: setDownloading, errorId: 'page.stock.msg.reportsError' });

  const onInputChange = ({ target: { name, value } }) => { setReport(null); setForm((prev) => ({ ...prev, [name]: value })); };
  const onStoreChange = ({ target: { value } }) => { setReport(null); setForm((prev) => ({ ...prev, storeId: Number(value) || 0 })); };

  // Ver el reporte en una tabla: un solo GET (formato json) con los mismos parámetros que el PDF y el Excel. Un filtro incompleto no llama al back.
  const fnView = () => {
    setSendForm(true);
    if (Object.keys(errors).length > 0) return;
    setDownloading(true);
    const { url, params } = buildStockReportViewParams(form);
    request.GET(buildUrl(url, params), (resp) => {
      setReport(resp?.data || null);
      setDownloading(false);
    }, (err) => {
      setDownloading(false);
      notifyError(err, 'page.stock.msg.reportsError');
    });
  };

  const fnDownload = (format) => {
    setSendForm(true);
    if (Object.keys(errors).length > 0) return;

    setDownloading(true);
    const stop = () => setDownloading(false);
    const { url, params, fileName } = buildStockReportRequest(form, format);
    if (format === 'pdf') { previewReport(url, params); return; }
    request.GETPdf(url, params, fileName, (err) => {
      stop();
      notifyError(err, 'page.stock.msg.reportsError');
    }, 'GET', () => {
      stop();
      setOpen(false);
    });
  };

  return { form, errors, sendForm, downloading, report, fnView, askStore: needsStore(form.typeId), propsToModalViewPdf, onInputChange, onStoreChange, fnDownload };
};
