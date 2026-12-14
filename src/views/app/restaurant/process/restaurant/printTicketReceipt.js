import { request } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import { BASE_PATH } from './restaurantPayRules';
import { AUTO_RECEIPT_KEY, RECEIPT_KEY, printJobs, receiptLines } from './restaurantPrinting';

export const autoReceiptEnabled = (storage = globalThis.localStorage) => storage?.getItem(AUTO_RECEIPT_KEY) === '1';

// Imprime el recibo de un ticket ya guardado (SPEC ERP-CRM-22): lee `GET tickets/:id/receipt` y lo manda a la impresora de recibos (o a la predeterminada, o al diálogo del navegador).
export const printTicketReceipt = (ticketId) => new Promise((resolve) => {
  request.GET(`${BASE_PATH}/tickets/${ticketId}/receipt`, async (res) => {
    try {
      const result = await printJobs([{ key: RECEIPT_KEY, kind: 'receipt', lines: receiptLines(res.data) }]);
      if (result.errors.length > 0) createNotification('warning', 'page.restaurant.receipt.printError', 'alert.warning.title');
    } catch {
      createNotification('warning', 'page.restaurant.receipt.printError', 'alert.warning.title');
    }
    resolve();
  }, () => { createNotification('warning', 'page.restaurant.receipt.printError', 'alert.warning.title'); resolve(); });
});
