import { Alert, Badge, Button, ModalBody, ModalFooter } from 'reactstrap';
import { MAX_BATCH } from './statementRuleRules';

// Aplicar las reglas al estado seleccionado (SPEC ERP-CRM-21): vista previa con casillas, confirmación explícita y resultado fila por fila.
const ModalBatch = ({ data: r }) => {
  const { t, preview, result } = r;
  if (!preview) return <ModalBody><Alert color="secondary" className="mb-0">{t('page.bankStatements.rules.batch.loading')}</Alert></ModalBody>;

  if (result) {
    const nameOf = (lineId) => { const row = preview.rows.find((x) => x.lineId === lineId); return row ? `${row.date} · ${row.description}` : lineId; };
    return (
      <>
        <ModalBody>
          <Alert color="success" className="mb-3">{t('page.bankStatements.rules.batch.created', { count: result.created.length })}</Alert>
          {result.failed.length > 0 && (
            <Alert color="danger" className="mb-3">
              <strong>{t('page.bankStatements.rules.batch.failed', { count: result.failed.length })}</strong>
              <ul className="mb-0 mt-2">{result.failed.map((f) => <li key={f.lineId}>{nameOf(f.lineId)}: {f.description || f.name}</li>)}</ul>
            </Alert>
          )}
          {result.skipped.length > 0 && <Alert color="warning" className="mb-0">{t('page.bankStatements.rules.batch.skipped', { count: result.skipped.length })}</Alert>}
        </ModalBody>
        <ModalFooter><Button color="primary" onClick={r.fnCloseBatch}><i className="bi bi-check2" /> {t('page.bankStatements.rules.button.close')}</Button></ModalFooter>
      </>
    );
  }

  if (r.confirming) {
    return (
      <>
        <ModalBody>
          <Alert color="warning" className="mb-0">
            <strong>{t('page.bankStatements.confirm.title')}</strong>
            <div className="mt-2">{t('page.bankStatements.rules.batch.confirm', { count: r.totals.count, debit: r.money(r.totals.debit), credit: r.money(r.totals.credit) })}</div>
            <div className="mt-2 small">{t('page.bankStatements.confirm.warning')}</div>
          </Alert>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" disabled={r.running} onClick={() => r.setConfirming(false)}><i className="bi bi-arrow-left" /> {t('page.bankStatements.button.back')}</Button>
          <Button color="primary" disabled={r.running} onClick={r.fnRun}><i className="bi bi-check2-circle" /> {t('page.bankStatements.button.createConfirm')}</Button>
        </ModalFooter>
      </>
    );
  }

  return (
    <>
      <ModalBody>
        <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
          <Badge color="success" pill>{t('page.bankStatements.rules.batch.withRule')}: {preview.matched}</Badge>
          <Badge color="secondary" pill>{t('page.bankStatements.rules.batch.withoutRule')}: {preview.unmatched}</Badge>
          <Badge color="primary" pill>{t('page.bankStatements.rules.batch.selected')}: {r.totals.count} / {MAX_BATCH}</Badge>
          <Button color="link" size="sm" onClick={r.fnSelectAll}>{t('page.bankStatements.rules.batch.all')}</Button>
          <Button color="link" size="sm" onClick={r.fnSelectNone}>{t('page.bankStatements.rules.batch.none')}</Button>
        </div>
        {preview.rows.length === 0 && <Alert color="secondary" className="mb-0">{t('page.bankStatements.rules.batch.empty')}</Alert>}
        {preview.rows.length > 0 && (
          <div style={{ maxHeight: '50vh', overflowY: 'auto' }}>
            <table className="table table-sm align-middle">
              <thead>
                <tr><th /><th>{t('page.bankStatements.column.date')}</th><th>{t('page.bankStatements.column.description')}</th><th className="text-end">{t('page.bankStatements.rules.batch.amount')}</th><th>{t('page.bankStatements.rules.batch.rule')}</th></tr>
              </thead>
              <tbody>
                {preview.rows.map((row) => (
                  <tr key={row.lineId} className={row.rule ? '' : 'text-muted'}>
                    <td><input type="checkbox" disabled={!row.rule} checked={r.selected.includes(row.lineId)} onChange={() => r.fnToggle(row.lineId)} aria-label={String(row.lineId)} /></td>
                    <td>{row.date}</td>
                    <td>{row.description}</td>
                    <td className="text-end">{r.money(row.amount)} {row.direction === 'D' ? '−' : '+'}</td>
                    <td>{row.rule ? `${row.rule.name} → ${t(`page.bankStatements.type.${row.rule.docType}`)} ${row.rule.documentCode}` : t('page.bankStatements.rules.batch.noRule')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ModalBody>
      <ModalFooter>
        <Button color="secondary" onClick={r.fnCloseBatch}><i className="bi bi-x-lg" /> {t('page.bankStatements.button.cancel')}</Button>
        <Button color="primary" disabled={r.totals.count === 0} onClick={() => r.setConfirming(true)}><i className="bi bi-arrow-right" /> {t('page.bankStatements.button.continue')}</Button>
      </ModalFooter>
    </>
  );
};

export default ModalBatch;
