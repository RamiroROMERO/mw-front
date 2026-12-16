// Lectura de los estados de cuenta que descarga el banco (SPEC ERP-CRM-20). Funciones PURAS sobre las filas de la hoja
// (`XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '', raw: false })`): sin SheetJS, sin DOM. El back revalida todo.
//
// Formatos (archivos reales en mw-back/formatos_bancos; vienen con celdas combinadas, así que los valores NO quedan en la
// columna de al lado de su rótulo y se buscan por texto, no por posición):
//   BAC     : encabezado con "Producto" (número de cuenta) y una fila "Saldo Inicial" antes de los movimientos;
//             títulos Fecha | Referencia | Código | Descripción | Débitos | Créditos | Balance*.
//   FICOHSA : encabezado "Cuenta #" con la cuenta en la fila siguiente;
//             títulos Fecha | Descripción | Número de referencia | N° Cheque | Débito | Crédito | Balance (sin saldo inicial: se deriva).
// Las fechas vienen dd/mm/yyyy y los montos con coma de miles. La fecha del reporte (descarga) se ignora.

export const BANKS = ['BAC', 'FICOHSA'];

// Error con un código que la pantalla traduce (`page.bankStatements.parse.<code>`).
const parseError = (code, values = {}) => Object.assign(new Error(code), { code, values });

const norm = (value) => String(value ?? '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\*/g, '');
const filled = (value) => String(value ?? '').trim() !== '';

export const parseAmount = (value) => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : NaN;
  const text = String(value ?? '').replace(/[,\s]/g, '');
  return /^-?\d+(\.\d+)?$/.test(text) ? Number(text) : NaN;
};

const toCents = (n) => Math.round(Number(n) * 100);

export const parseDate = (value) => {
  const text = String(value ?? '').trim();
  let year; let month; let day;
  let match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text);
  if (match) [, day, month, year] = match;
  else if ((match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text))) [, year, month, day] = match;
  else return '';
  const [y, m, d] = [Number(year), Number(month), Number(day)];
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return '';
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
};

const isLempiras = (value) => /^(lps?|lempiras?|hnl)$/i.test(String(value ?? '').trim());

const COLUMN_NAMES = {
  date: ['fecha'],
  reference: ['referencia', 'numero de referencia'],
  bankOpCode: ['codigo'],
  checkNumber: ['n° cheque', 'no. cheque', 'numero de cheque', 'n cheque'],
  description: ['descripcion'],
  debit: ['debitos', 'debito'],
  credit: ['creditos', 'credito'],
  balance: ['balance']
};

const headerColumns = (row) => {
  const names = row.map(norm);
  const columns = {};
  Object.entries(COLUMN_NAMES).forEach(([key, options]) => {
    const index = names.findIndex((name) => options.includes(name));
    if (index >= 0) columns[key] = index;
  });
  return columns;
};

const detectBank = (row) => {
  const names = row.map(norm);
  if (!names.includes('fecha') || !names.includes('balance')) return null;
  const hasMoney = (names.includes('debitos') || names.includes('debito')) && (names.includes('creditos') || names.includes('credito'));
  if (!hasMoney) return null;
  if (names.includes('codigo')) return 'BAC';
  if (names.includes('numero de referencia')) return 'FICOHSA';
  return null;
};

const findHeader = (rows) => {
  for (let i = 0; i < rows.length; i += 1) {
    const bank = detectBank(rows[i] || []);
    if (bank) return { index: i, bank };
  }
  return null;
};

// Fila (antes de `upTo`) con una celda cuyo texto es `label`, en cualquier columna. Devuelve la fila, la siguiente y la columna del rótulo.
const findLabel = (rows, label, upTo) => {
  for (let i = 0; i < upTo; i += 1) {
    const column = (rows[i] || []).findIndex((cell) => norm(cell) === label);
    if (column >= 0) return { row: rows[i], next: rows[i + 1] || [], column, index: i };
  }
  return null;
};

/**
 * Convierte las filas de la hoja en el cuerpo que espera el back. Lanza un error con `code` ante cualquier defecto:
 * `empty`, `unknown` (no es BAC ni Ficohsa), `noAccount`, `currency`, `noOpening`, `noLines`, `badRow` (con `values.row`).
 */
export const parseStatementRows = (rows) => {
  if (!Array.isArray(rows) || rows.length === 0) throw parseError('empty');
  const header = findHeader(rows);
  if (!header) throw parseError('unknown');
  const { index: headerIndex, bank } = header;
  const columns = headerColumns(rows[headerIndex]);

  let accountNumber = '';
  let currency = '';
  let openingBalance = null;
  if (bank === 'BAC') {
    // "Producto | 730442191 | LPS | Saldo en Libros | ..." con celdas vacías en medio.
    const product = findLabel(rows, 'producto', headerIndex);
    const values = product ? product.row.slice(product.column + 1).filter(filled) : [];
    accountNumber = String(values[0] ?? '').trim();
    currency = values[1] ?? 'LPS';
    // La fila "Saldo Inicial" de los movimientos: el rótulo está en una columna y el monto en la última celda con valor.
    for (let i = headerIndex + 1; i < rows.length; i += 1) {
      const row = rows[i] || [];
      if (row.some((cell) => norm(cell) === 'saldo inicial')) {
        const amount = parseAmount([...row].reverse().find((cell) => filled(cell) && norm(cell) !== 'saldo inicial'));
        if (Number.isFinite(amount)) openingBalance = amount;
        break;
      }
      if (parseDate(row[columns.date])) break;
    }
  } else {
    // "Cuenta # | Moneda | Fecha del reporte | Balance" y, en la fila siguiente, los valores bajo cada rótulo.
    const account = findLabel(rows, 'cuenta #', headerIndex);
    accountNumber = String(account?.next?.[account.column] ?? '').trim();
    const currencyColumn = account ? account.row.findIndex((cell) => norm(cell) === 'moneda') : -1;
    currency = currencyColumn >= 0 ? account.next[currencyColumn] : 'Lempiras';
  }
  if (!accountNumber) throw parseError('noAccount');
  if (!isLempiras(currency)) throw parseError('currency', { currency: String(currency) });

  const lines = [];
  for (let i = headerIndex + 1; i < rows.length; i += 1) {
    const row = rows[i] || [];
    const date = parseDate(row[columns.date]);
    if (!date) continue; // saldo inicial, filas vacías y notas de pie
    const debit = parseAmount(row[columns.debit] === '' ? 0 : row[columns.debit]);
    const credit = parseAmount(row[columns.credit] === '' ? 0 : row[columns.credit]);
    const balance = parseAmount(row[columns.balance]);
    if (!Number.isFinite(debit) || !Number.isFinite(credit) || !Number.isFinite(balance)) throw parseError('badRow', { row: i + 1 });
    lines.push({
      date,
      reference: String(row[columns.reference] ?? '').trim(),
      bankOpCode: columns.bankOpCode === undefined ? '' : String(row[columns.bankOpCode] ?? '').trim(),
      checkNumber: columns.checkNumber === undefined ? '' : String(row[columns.checkNumber] ?? '').trim(),
      description: String(row[columns.description] ?? '').trim(),
      debit, credit, balance
    });
  }
  if (lines.length === 0) throw parseError('noLines');

  // Si el archivo viene del más nuevo al más viejo se invierte (el cuadre de saldos exige el orden cronológico).
  if (lines[0].date > lines[lines.length - 1].date) lines.reverse();

  if (openingBalance === null) {
    if (bank === 'BAC') throw parseError('noOpening');
    const [first] = lines;
    openingBalance = (toCents(first.balance) - toCents(first.credit) + toCents(first.debit)) / 100;
  }
  return { bank, accountNumber, currency: String(currency), openingBalance, lines };
};

// Cuadre previo (el back repite esta comprobación): cada balance es el anterior más crédito menos débito.
export const checkChain = ({ openingBalance, lines }) => {
  let running = toCents(openingBalance);
  for (let i = 0; i < lines.length; i += 1) {
    running += toCents(lines[i].credit) - toCents(lines[i].debit);
    if (running !== toCents(lines[i].balance)) {
      return { ok: false, line: i + 1, expected: running / 100, actual: lines[i].balance };
    }
  }
  return { ok: true, closing: running / 100 };
};

export const summarizeParsed = (parsed) => {
  const dates = parsed.lines.map((l) => l.date).sort();
  const cents = (key) => parsed.lines.reduce((sum, l) => sum + toCents(l[key]), 0);
  const chain = checkChain(parsed);
  return {
    bank: parsed.bank,
    accountNumber: parsed.accountNumber,
    lines: parsed.lines.length,
    dateStart: dates[0],
    dateEnd: dates[dates.length - 1],
    openingBalance: parsed.openingBalance,
    totalDebit: cents('debit') / 100,
    totalCredit: cents('credit') / 100,
    closingBalance: chain.ok ? chain.closing : parsed.lines[parsed.lines.length - 1].balance,
    chain
  };
};

export const buildImportBody = (parsed, fileName, applyRules = false) => ({
  ...(applyRules ? { applyRules: true } : {}),
  bank: parsed.bank,
  accountNumber: parsed.accountNumber,
  fileName: String(fileName ?? ''),
  openingBalance: parsed.openingBalance,
  lines: parsed.lines
});