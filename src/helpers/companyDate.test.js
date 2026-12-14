import { afterEach, describe, expect, it } from 'vitest';
import { companyDateCode, datePickerFormat, formatCompanyDate, showDate } from './companyDate';

const setCompany = (company) => localStorage.setItem('mw_current_company', JSON.stringify(company));

describe('fecha con el formato de la empresa', () => {
  afterEach(() => localStorage.clear());

  it('sin formato de empresa usa DD/MM/YYYY', () => {
    expect(companyDateCode()).toBe('DMY');
    expect(showDate('2026-12-12')).toBe('12/12/2026');
    expect(showDate('2026-01-05T00:00:00.000Z')).toBe('05/01/2026');
    expect(datePickerFormat()).toBe('dd/MM/yyyy');
  });

  it('toma el formato de la empresa (formatDate o form_date)', () => {
    setCompany({ formatDate: 'AMERICAN' });
    expect(showDate('2026-12-31')).toBe('12/31/2026');
    expect(datePickerFormat()).toBe('MM/dd/yyyy');
    setCompany({ form_date: 'GERMAN' });
    expect(showDate('2026-12-31')).toBe('31.12.2026');
    expect(datePickerFormat()).toBe('dd.MM.yyyy');
    setCompany({ formatDate: 'YMD' });
    expect(showDate('2026-12-31')).toBe('2026/12/31');
  });

  it('un código desconocido o una sesión dañada caen en DD/MM/YYYY', () => {
    setCompany({ formatDate: 'XYZ' });
    expect(showDate('2026-12-31')).toBe('31/12/2026');
    localStorage.setItem('mw_current_company', '{no es json');
    expect(companyDateCode()).toBe('DMY');
  });

  it('vacío y 1900-01-01 no se muestran; otro texto se devuelve como llegó', () => {
    expect(showDate('')).toBe('');
    expect(showDate(null)).toBe('');
    expect(showDate('1900-01-01')).toBe('');
    expect(formatCompanyDate('texto', 'DMY')).toBe('texto');
  });
});
