import { describe, it, expect } from 'vitest';
import { DEFAULT_SETTINGS, canShowPanel, extensionOf, extensionsText, formatDate, formatSize, normalizeList, normalizeSettings, validateFile } from './attachmentRules';

// Los casos de validateFile son los de attachmentRules.test.js del back (extensión, tamaño y límite en el mismo orden).
const SETTINGS = { enabled: true, maxFileMb: 20, maxFiles: 20, extensions: ['pdf', 'png', 'docx'] };
const file = (name, size = 1000) => ({ name, size });

describe('normalizeSettings', () => {
  it('cualquier cosa rara deja la función apagada', () => {
    for (const bad of [null, undefined, 'x', 5]) expect(normalizeSettings(bad)).toEqual(DEFAULT_SETTINGS);
    expect(DEFAULT_SETTINGS.enabled).toBe(false);
  });
  it('solo enabled === true la enciende (un "true" en texto no)', () => {
    expect(normalizeSettings({ enabled: true, extensions: ['PDF'] }).enabled).toBe(true);
    expect(normalizeSettings({ enabled: 'true' }).enabled).toBe(false);
    expect(normalizeSettings({ enabled: 1 }).enabled).toBe(false);
  });
  it('límites inválidos caen a los valores por defecto y las extensiones van en minúsculas', () => {
    const s = normalizeSettings({ enabled: true, maxFileMb: 0, maxFiles: 'x', extensions: ['PDF', 'Png'] });
    expect(s).toMatchObject({ maxFileMb: 20, maxFiles: 20, extensions: ['pdf', 'png'] });
    expect(normalizeSettings({ enabled: true, maxFileMb: 5, maxFiles: 3 })).toMatchObject({ maxFileMb: 5, maxFiles: 3, extensions: [] });
  });
});

describe('normalizeList', () => {
  it('no arreglo = vacío; convierte tipos y rellena faltantes', () => {
    expect(normalizeList(null)).toEqual([]);
    expect(normalizeList([{ id: '3', name: 'a.pdf', size: '10' }])).toEqual([{ id: 3, name: 'a.pdf', size: 10, mime: '', createdByName: '', createdAt: '' }]);
  });
});

describe('extensionOf y canShowPanel', () => {
  it('extensión en minúsculas; sin extensión o solo punto inicial = vacía', () => {
    expect(extensionOf('A.PDF')).toBe('pdf');
    expect(extensionOf('a.b.docx')).toBe('docx');
    expect(extensionOf('sin')).toBe('');
    expect(extensionOf('.oculto')).toBe('');
    expect(extensionOf(null)).toBe('');
  });
  it('el panel solo se muestra con adjuntos encendidos y el documento guardado', () => {
    expect(canShowPanel({ settings: SETTINGS, documentId: 7 })).toBe(true);
    expect(canShowPanel({ settings: SETTINGS, documentId: 0 })).toBe(false);
    expect(canShowPanel({ settings: SETTINGS, documentId: '' })).toBe(false);
    expect(canShowPanel({ settings: { ...SETTINGS, enabled: false }, documentId: 7 })).toBe(false);
    expect(canShowPanel({ settings: null, documentId: 7 })).toBe(false);
  });
});

describe('validateFile', () => {
  it('un archivo válido no tiene problema', () => {
    expect(validateFile(file('Orden.PDF'), SETTINGS, 0)).toBeNull();
  });
  it('sin archivo', () => {
    expect(validateFile(undefined, SETTINGS, 0).id).toBe('attachments.error.required');
    expect(validateFile({ size: 5 }, SETTINGS, 0).id).toBe('attachments.error.required');
  });
  it('extensión no permitida lleva la extensión en los valores', () => {
    expect(validateFile(file('virus.exe'), SETTINGS, 0)).toEqual({ id: 'attachments.error.type', values: { ext: 'exe' } });
    expect(validateFile(file('sinextension'), SETTINGS, 0)).toEqual({ id: 'attachments.error.type', values: { ext: '?' } });
    expect(validateFile(file('a.xlsx'), SETTINGS, 0).id).toBe('attachments.error.type');
  });
  it('vacío y tamaño: justo en 20 MB pasa, un byte más no', () => {
    expect(validateFile(file('a.pdf', 0), SETTINGS, 0).id).toBe('attachments.error.empty');
    expect(validateFile(file('a.pdf', 20 * 1024 * 1024), SETTINGS, 0)).toBeNull();
    expect(validateFile(file('a.pdf', 20 * 1024 * 1024 + 1), SETTINGS, 0)).toEqual({ id: 'attachments.error.size', values: { maxFileMb: 20 } });
  });
  it('límite de archivos: con 19 pasa, con 20 no', () => {
    expect(validateFile(file('a.pdf'), SETTINGS, 19)).toBeNull();
    expect(validateFile(file('a.pdf'), SETTINGS, 20)).toEqual({ id: 'attachments.error.limit', values: { maxFiles: 20 } });
  });
  it('orden de los problemas: extensión antes que tamaño y tamaño antes que el límite', () => {
    expect(validateFile(file('a.exe', 30 * 1024 * 1024), SETTINGS, 20).id).toBe('attachments.error.type');
    expect(validateFile(file('a.pdf', 30 * 1024 * 1024), SETTINGS, 20).id).toBe('attachments.error.size');
  });
});

describe('formatSize, formatDate y extensionsText', () => {
  it('tamaños legibles', () => {
    expect(formatSize(0)).toBe('0 B');
    expect(formatSize(1023)).toBe('1023 B');
    expect(formatSize(1024)).toBe('1.0 KB');
    expect(formatSize(1536)).toBe('1.5 KB');
    expect(formatSize(5 * 1024 * 1024)).toBe('5.0 MB');
    expect(formatSize(null)).toBe('0 B');
  });
  it('fecha dd/mm/aaaa desde ISO; inválida = vacía', () => {
    expect(formatDate('2026-12-04T10:00:00.000Z')).toBe('04/12/2026');
    expect(formatDate('2026-03-04')).toBe('04/03/2026');
    expect(formatDate('')).toBe('');
    expect(formatDate(null)).toBe('');
    expect(formatDate('ayer')).toBe('');
  });
  it('extensionsText respeta el orden del back', () => {
    expect(extensionsText(SETTINGS)).toBe('pdf, png, docx');
  });
});
