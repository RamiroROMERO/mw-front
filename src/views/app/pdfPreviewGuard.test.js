// Regla de impresiones del proyecto: el PDF se muestra en el visor (`request.GETPdfUrl` / `useReportPdfPreview`) antes de descargarlo; solo el Excel es descarga directa
// (`request.GETPdf`). Esta prueba revisa todos los módulos menos los diferidos (RRHH, Producción y Hotel): un archivo que llama a `request.GETPdf(` debe usar también el
// visor, o estar en la lista de los que descargan solo Excel (nombre fijo `.xlsx` o exportación de catálogo). Ninguna pantalla vuelve a descargar un PDF directo.
import { describe, expect, test } from 'vitest';
import fs from 'fs';
import path from 'path';

// Diferidos hasta limpiar RRHH, reactivar Producción y retomar Hotel (ver CLAUDE.md del back).
const DEFERRED = ['humanResources', 'production', 'hotelManagement'];
const EXCEL_ONLY = [
  'inventory/process/providers/useProviders.js',
  'inventory/settings/typeProducts/useTypeProducts.js',
  'inventory/settings/productsCatalog/useModalExport.js',
  'billing/process/customers/useCustomers.js',
  'accounting/process/allocations/useAllocations.js',
  'accounting/process/entryBalancing/useEntryBalancing.js',
  'accounting/settings/budgetStructure/useBudget.js',
  'accounting/settings/costCenters/ModalMissingCenters.jsx',
  'accounting/settings/ledgerAccounts/useContent.js'
];

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const full = path.join(dir, e.name);
  if (e.isDirectory()) return walk(full);
  return /\.(js|jsx)$/.test(e.name) && !/\.test\./.test(e.name) ? [full] : [];
});

const root = __dirname;
const MODULES = fs.readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory() && !DEFERRED.includes(e.name)).map((e) => e.name);
const files = MODULES.flatMap((m) => walk(path.join(root, m)));
const rel = (f) => path.relative(root, f).split(path.sep).join('/');
// Las líneas de comentario no cuentan: varios archivos de reglas mencionan `request.GETPdf(` en su documentación.
const code = (f) => fs.readFileSync(f, 'utf8').split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line)).join('\n');
const calls = (f) => /request\.GETPdf\(/.test(code(f));
const usesViewer = (f) => /useReportPdfPreview|GETPdfUrl|previewPdf/.test(code(f));

describe('PDF con vista previa en todos los módulos (salvo RRHH, Producción y Hotel)', () => {
  const direct = files.filter(calls).map(rel);

  test('hay archivos que descargan (la prueba revisa algo)', () => {
    expect(direct.length).toBeGreaterThan(10);
  });

  test.each(direct.filter((f) => !EXCEL_ONLY.includes(f)))('%s abre el PDF en el visor y solo descarga directo el Excel', (file) => {
    expect(usesViewer(path.join(root, file))).toBe(true);
  });

  test('nadie usa ya `printDocument` (descarga directa): las impresiones pasan por usePdfPreview', () => {
    const offenders = walk(path.join(root, '..')).filter((f) => !/printDocument\.js$/.test(f)).filter((f) => /\bprintDocument\(/.test(code(f))).map((f) => path.relative(root, f));
    expect(offenders).toEqual([]);
  });

  test.each(EXCEL_ONLY)('%s descarga solo Excel (no ofrece PDF)', (file) => {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    expect(source).not.toMatch(/'pdf'/);
  });
});
