import { useState } from 'react';
import { request, notifyError } from '@Helpers/core';
import ViewPdf from '@Components/ViewPDF/ViewPdf';

/**
 * Vista previa del PDF de un reporte (regla de impresiones del proyecto): el back arma el PDF en memoria y lo envía en línea; aquí se pide por GET como blob, se muestra en
 * el visor `ViewPdf` y se libera al cerrar. Desde el visor el usuario imprime o descarga. El Excel NO pasa por aquí: es descarga directa (`request.GETPdf`).
 *
 *   const { previewReport, propsToModalViewPdf } = useReportPdfPreview({ setBusy: setDownloading, errorId: 'page.x.msg.reportError' });
 *   previewReport(url, params);
 *   <Modal {...propsToModalViewPdf} />
 */
export const useReportPdfPreview = ({ setBusy, errorId = 'msg.print.error', title = 'modal.viewDocument.report' } = {}) => {
  const [open, setOpenState] = useState(false);
  const [pdfPath, setPdfPath] = useState('');

  const busy = (value) => { if (typeof setBusy === 'function') setBusy(value); };

  // `method` es GET por defecto; un reporte de solo lectura que pide su consulta por POST (cuerpo) lo indica.
  const previewReport = (url, params, method = 'GET') => {
    busy(true);
    request.GETPdfUrl(url, params, (objectUrl) => {
      setPdfPath(objectUrl);
      setOpenState(true);
      busy(false);
    }, (err) => {
      busy(false);
      notifyError(err, errorId);
    }, method);
  };

  const setOpen = (value) => {
    setOpenState(value);
    if (!value && pdfPath) {
      URL.revokeObjectURL(pdfPath);
      setPdfPath('');
    }
  };

  const propsToModalViewPdf = { ModalContent: ViewPdf, title, valueTitle: '', open, setOpen, maxWidth: 'xl', fullscreen: true, data: { documentPath: pdfPath } };

  return { previewReport, propsToModalViewPdf };
};
