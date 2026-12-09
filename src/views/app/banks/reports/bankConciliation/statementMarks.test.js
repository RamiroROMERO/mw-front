import { describe, expect, test } from 'vitest';
import { applyStatementMarks, statementMarksMessage } from './statementMarks';

const line = (id, isConBank = false) => ({ id, isConBank, isConBook: false, date: '2026-11-05' });

describe('applyStatementMarks', () => {
  test('marca en banco solo las filas cruzadas con el estado de cuenta', () => {
    const r = applyStatementMarks([line(1), line(2), line(3)], [1, 3]);
    expect(r.lines.map((l) => l.isConBank)).toEqual([true, false, true]);
    expect(r).toMatchObject({ marked: 2, alreadyMarked: 0, notInGrid: 0 });
  });
  test('lo que ya estaba marcado se cuenta aparte y no cambia', () => {
    const lines = [line(1, true), line(2)];
    const r = applyStatementMarks(lines, [1, 2]);
    expect(r).toMatchObject({ marked: 1, alreadyMarked: 1 });
    expect(r.lines[0]).toBe(lines[0]);
  });
  test('nunca desmarca: una fila marcada que el estado no cruzó se queda marcada', () => {
    const r = applyStatementMarks([line(1, true), line(2)], [2]);
    expect(r.lines.map((l) => l.isConBank)).toEqual([true, true]);
  });
  test('no toca la marca en libro ni los demás campos', () => {
    const r = applyStatementMarks([{ ...line(1), isConBook: true, idConBank: 7 }], [1]);
    expect(r.lines[0]).toMatchObject({ isConBook: true, idConBank: 7, isConBank: true, date: '2026-11-05' });
  });
  test('ids que no están en pantalla se cuentan como notInGrid', () => {
    expect(applyStatementMarks([line(1)], [1, 99, 100]).notInGrid).toBe(2);
  });
  test('ids como texto o repetidos funcionan', () => {
    const r = applyStatementMarks([line(5)], ['5', 5]);
    expect(r.marked).toBe(1);
  });
  test('si nada cambia devuelve la misma lista (sin re-render inútil)', () => {
    const lines = [line(1, true), line(2)];
    expect(applyStatementMarks(lines, [1]).lines).toBe(lines);
    expect(applyStatementMarks(lines, []).lines).toBe(lines);
    expect(applyStatementMarks(lines, undefined).lines).toBe(lines);
  });
  test('no muta la entrada', () => {
    const lines = [line(1)];
    applyStatementMarks(lines, [1]);
    expect(lines[0].isConBank).toBe(false);
  });
});

describe('statementMarksMessage', () => {
  test('sin estados de cuenta del período avisa', () => {
    expect(statementMarksMessage({ statements: 0, marked: 0, alreadyMarked: 0, notInGrid: 0 })).toMatchObject({ type: 'warning', id: 'page.bankConciliation.statement.none' });
  });
  test('con estados pero sin cruces', () => {
    expect(statementMarksMessage({ statements: 1, marked: 0, alreadyMarked: 0, notInGrid: 0 }).id).toBe('page.bankConciliation.statement.nothing');
  });
  test('con marcas muestra los conteos', () => {
    expect(statementMarksMessage({ statements: 1, marked: 3, alreadyMarked: 1, notInGrid: 2 })).toEqual({
      type: 'success', id: 'page.bankConciliation.statement.applied', values: { marked: 3, alreadyMarked: 1, notInGrid: 2 }
    });
  });
});
