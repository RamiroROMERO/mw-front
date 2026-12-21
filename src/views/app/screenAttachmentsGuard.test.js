// SPEC v2-218-sr (B-23): las pantallas de compras y pagos muestran el panel de adjuntos (Drive) de su documento, con el tipo de adjunto del back y el privilegio de su pantalla.
import { describe, expect, test } from 'vitest';
import fs from 'fs';
import path from 'path';

const SCREENS = [
  ['inventory/process/purchases/Content.jsx', 'PURCHASE', '02.02.003'],
  ['inventory/process/otherPurchases/Content.jsx', 'PURCHASE', '02.02.003'],
  ['inventory/process/creditNotesProv/Content.jsx', 'SUPPLIER_CREDIT_NOTE', '02.02.009'],
  ['banks/process/checks/Content.jsx', 'BANK_CHECK', '05.02.003'],
  ['banks/process/transfers/Content.jsx', 'BANK_TRANSFER', '05.02.005'],
  ['banks/process/checkRequest/Content.jsx', 'PAYMENT_REQUEST', '05.02.004'],
  ['accounting/process/dailyItems/Content.jsx', 'JOURNAL_ENTRY', '03.02.003']
];
const HELP = ['inventory/process/purchases', 'inventory/process/otherPurchases', 'inventory/process/creditNotesProv', 'banks/process/checks', 'banks/process/transfers', 'banks/process/checkRequest', 'accounting/process/dailyItems'];

describe('adjuntos en compras y pagos', () => {
  test.each(SCREENS)('%s muestra el panel del tipo %s con el privilegio %s', (file, type, privilege) => {
    const source = fs.readFileSync(path.join(__dirname, file), 'utf8');
    expect(source).toMatch(new RegExp(`<ScreenAttachments documentType="${type}" documentId=\\{[^}]+\\} privilege="${privilege}" />`));
  });

  test.each(HELP)('la ayuda de %s menciona los adjuntos', (route) => {
    const source = fs.readFileSync(path.join(__dirname, '../../help', `${route}.js`), 'utf8');
    expect(source).toMatch(/adjunt/i);
    expect(source).toMatch(/attach/i);
  });
});
