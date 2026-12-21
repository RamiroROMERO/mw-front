import { useEffect, useMemo, useState } from 'react';
import { request, notifyError, buildUrl } from '@Helpers/core';
import { useForm, useReportPdfPreview } from '@Hooks';
import { buildKardexRequest, buildKardexViewRequest, defaultReportForm, needsStore, validateKardexReport } from './kardexReportRules';

// Reporte de Kardex (SPEC v2-60-sr): los 4 reportes de existencias con PDF y Excel. Un filtro incompleto se marca y NO llama al back.
export const useKardexReport = () => {
  const [listStores, setListStores] = useState([]);
  const [sendForm, setSendForm] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const { previewReport, propsToModalViewPdf } = useReportPdfPreview({ setBusy: setDownloading, errorId: 'page.stock.msg.reportsError' });
  // Tabla del reporte en pantalla; cambiar el filtro la quita porque ya no corresponde.
  const [report, setReport] = useState(null);
  const { formState, onInputChange: onFormChange } = useForm(defaultReportForm());
  const onInputChange = (event) => { setReport(null); onFormChange(event); };
  const errors = useMemo(() => validateKardexReport(formState), [formState]);

  useEffect(() => {
    request.GET('inventory/settings/stores/getSL?type=1', (resp) => setListStores(resp.data.map((item) => ({ label: item.name, value: item.id }))));
  }, []);

  // Ver el reporte en una tabla: un solo GET (formato json) con los mismos parámetros que el PDF y el Excel.
  const fnView = () => {
    setSendForm(true);
    if (Object.keys(errors).length > 0) return;
    setDownloading(true);
    const { url, params } = buildKardexViewRequest(formState);
    request.GET(buildUrl(url, params), (resp) => {
      setReport(resp?.data || null);
      setDownloading(false);
    }, (err) => { setDownloading(false); notifyError(err, 'page.stock.msg.reportsError'); });
  };

  const fnDownload = (format) => {
    setSendForm(true);
    if (Object.keys(errors).length > 0) return;
    const { url, params, fileName } = buildKardexRequest(formState, format);
    // El PDF se muestra en el visor antes de imprimirlo o descargarlo; el Excel se descarga directo.
    if (format === 'pdf') { previewReport(url, params); return; }
    setDownloading(true);
    request.GETPdf(url, params, fileName, (err) => { setDownloading(false); notifyError(err, 'page.stock.msg.reportsError'); }, 'GET', () => setDownloading(false));
  };

  return { formState, onInputChange, errors, sendForm, downloading, listStores, report, fnView, askStore: needsStore(formState.typeId), propsToModalViewPdf, fnDownload };
};
