// Regla de impresiones del proyecto: el PDF se muestra en el visor (`request.GETPdfUrl` / `useReportPdfPreview`) antes de descargarlo; solo el Excel es descarga directa
// (`request.GETPdf`). Esta prueba revisa Inventario y Facturación: un archivo que llama a `request.GETPdf(` debe usar también el visor, o estar en la lista de los que
// descargan solo Excel (nombre fijo `.xlsx` o exportación de catálogo). Al pasar otro módulo al visor se agrega su carpeta a MODULES.
import { describe, expect, test } from 'vitest';
import fs from 'fs';
import path from 'path';

const MODULES = ['inventory', 'billing'];
const EXCEL_ONLY = [
  'inventory/process/providers/useProviders.js',
  'inventory/settings/typeProducts/useTypeProducts.js',
  'inventory/settings/productsCatalog/useModalExport.js',
  'billing/process/customers/useCustomers.js'
];

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const full = path.join(dir, e.name);
  if (e.isDirectory()) return walk(full);
  return /\.(js|jsx)$/.test(e.name) && !/\.test\./.test(e.name) ? [full] : [];
});

const root = __dirname;
const files = MODULES.flatMap((m) => walk(path.join(root, m)));
const rel = (f) => path.relative(root, f).split(path.sep).join('/');
// Las líneas de comentario no cuentan: varios archivos de reglas mencionan `request.GETPdf(` en su documentación.
const code = (f) => fs.readFileSync(f, 'utf8').split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line)).join('\n');
const calls = (f) => /request\.GETPdf\(/.test(code(f));
const usesViewer = (f) => /useReportPdfPreview|GETPdfUrl|previewPdf/.test(code(f));

describe('PDF con vista previa en Inventario y Facturación', () => {
  const direct = files.filter(calls).map(rel);

  test('hay archivos que descargan (la prueba revisa algo)', () => {
    expect(direct.length).toBeGreaterThan(10);
  });

  test.each(direct.filter((f) => !EXCEL_ONLY.includes(f)))('%s abre el PDF en el visor y solo descarga directo el Excel', (file) => {
    expect(usesViewer(path.join(root, file))).toBe(true);
  });

  test.each(EXCEL_ONLY)('%s descarga solo Excel (no ofrece PDF)', (file) => {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    expect(source).not.toMatch(/'pdf'/);
  });
});
