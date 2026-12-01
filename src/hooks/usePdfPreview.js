import { useState } from 'react';
import { request, notifyError } from '@Helpers/core';
import { buildPrintRequest, canPrint } from '@Helpers/printDocument';
import notification from '@Containers/ui/Notifications';
import ViewPdf from '@Components/ViewPDF/ViewPdf';

/**
 * Vista previa de un PDF antes de descargarlo (regla de impresiones del proyecto): pide el documento guardado por GET (el back lo arma en memoria y lo envía en
 * línea), lo muestra en el visor `ViewPdf` y libera el blob al cerrar; desde el visor el usuario imprime o descarga. Sin documento guardado avisa que hay que guardar primero.
 *
 *   const { previewPdf, propsToModalViewPdf } = usePdfPreview({ setLoading, title: 'modal.viewDocument.invoice' });
 *   previewPdf({ path: 'billing/process/invoices', id, suffix: 'proforma', valueTitle: id });
 *   <Modal {...propsToModalViewPdf} />
 */
export const usePdfPreview = ({ setLoading, title = 'modal.viewDocument.title' } = {}) => {
  const [open, setOpenState] = useState(false);
  const [pdfPath, setPdfPath] = useState('');
  const [valueTitle, setValueTitle] = useState('');
  const [modalTitle, setModalTitle] = useState(title);

  const stopLoading = () => { if (typeof setLoading === 'function') setLoading(false); };

  const previewPdf = ({ path, id, suffix, query, valueTitle: shown = '', title: titleOverride }) => {
    if (!canPrint(id)) {
      notification('warning', 'msg.print.saveFirst', 'alert.warning.title');
      return false;
    }
    const { url, params } = buildPrintRequest({ path, id, suffix, query });
    if (typeof setLoading === 'function') setLoading(true);
    request.GETPdfUrl(url, params, (objectUrl) => {
      setPdfPath(objectUrl);
      setValueTitle(shown);
      setModalTitle(titleOverride || title);
      setOpenState(true);
      stopLoading();
    }, (err) => {
      notifyError(err, 'msg.print.error');
      stopLoading();
    }, 'GET');
    return true;
  };

  const setOpen = (value) => {
    setOpenState(value);
    if (!value && pdfPath) {
      URL.revokeObjectURL(pdfPath);
      setPdfPath('');
    }
  };

  const propsToModalViewPdf = { ModalContent: ViewPdf, title: modalTitle, valueTitle, open, setOpen, maxWidth: 'xl', fullscreen: true, data: { documentPath: pdfPath } };

  return { previewPdf, propsToModalViewPdf };
};
