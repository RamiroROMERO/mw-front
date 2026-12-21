import { useMemo, useState } from 'react';
import { request, notifyError } from '@Helpers/core';
import { useReportPdfPreview } from '@Hooks';
import { buildReportRequest, defaultRange, validateReportRange } from './ticketPurchaseReportRules';

// Modal "Reporte de Boletas de Compra" (SPEC v2-41-sr): pide el rango y muestra el listado en PDF (visor) o lo descarga en Excel. Es un GET de solo
// lectura que el back arma desde lo guardado; GETPdf no notifica por sí mismo, así que el error se avisa aquí. Un rango
// inválido se marca en pantalla y NO llama al back. Si el back rechaza, el modal queda abierto con su mensaje real.
export const useModalTicketPurchaseReport = ({ setOpen }) => {
  const [range, setRange] = useState(() => defaultRange());
  const [sendForm, setSendForm] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const { previewReport, propsToModalViewPdf } = useReportPdfPreview({ setBusy: setDownloading, errorId: 'page.ticketPurchase.msg.reportError' });

  const errors = useMemo(() => validateReportRange(range), [range]);

  const onInputChange = ({ target: { name, value } }) => setRange((prev) => ({ ...prev, [name]: value }));

  const fnDownload = (format) => {
    setSendForm(true);
    if (Object.keys(errors).length > 0) return;

    const { url, params, fileName } = buildReportRequest(range, format);
    // El PDF se muestra en el visor antes de descargarlo (el modal queda abierto); el Excel se descarga directo y cierra el modal.
    if (format === 'pdf') { previewReport(url, params); return; }
    setDownloading(true);
    const stop = () => setDownloading(false);
    request.GETPdf(url, params, fileName, (err) => {
      stop();
      notifyError(err, 'page.ticketPurchase.msg.reportError');
    }, 'GET', () => {
      stop();
      setOpen(false);
    });
  };

  const fnCancel = () => setOpen(false);

  return { range, errors, sendForm, downloading, propsToModalViewPdf, onInputChange, fnDownload, fnCancel };
};
