import { request, buildUrl } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import { CLOSE_PATH } from './restaurantCloseRules';
import { RECEIPT_KEY, printJobs } from './restaurantPrinting';
import { buildReportLines, reportUrlParams } from './restaurantCloseReports';

// Imprime un reporte de cierre en la impresora de tickets (la de recibos del equipo, o la predeterminada, o el diálogo del navegador): lee `GET close/report` (solo lectura de lo guardado)
// y arma el ESC/POS de 80 mm. `cash` es el efectivo digitado en la vista previa (un cierre guardado trae el suyo).
export const printCloseReport = ({ kind, closeId = 0, sessionId = 0, cash }) => new Promise((resolve) => {
  const fail = () => { createNotification('warning', 'page.restaurant.close.report.printError', 'alert.warning.title'); resolve(false); };
  request.GET(buildUrl(`${CLOSE_PATH}/report`, reportUrlParams({ closeId, sessionId })), async (res) => {
    try {
      const result = await printJobs([{ key: RECEIPT_KEY, kind: 'report', lines: buildReportLines(kind, res.data, cash) }]);
      if (result.errors.length > 0) createNotification('warning', 'page.restaurant.receipt.printError', 'alert.warning.title');
      resolve(true);
    } catch { fail(); }
  }, fail);
});

export default printCloseReport;
