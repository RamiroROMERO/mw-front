import { useIntl } from 'react-intl';
import { Alert, Badge, Button, Input, Modal, ModalBody, ModalFooter, ModalHeader, Table } from 'reactstrap';
import { formatNumber } from '@Helpers/Utils';
import { differenceTone } from './cafeteriaCloseRules';

// Cierre diario de la cafetería (SPEC ERP-CRM-22, entrega 2B). Un solo `useIntl`.
const ModalCafeteriaClose = ({ close }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const money = (v) => formatNumber(Number(v) || 0);
  const pv = close.preview;
  const f = pv?.figures;
  const invalid = (key) => close.sendForm && close.error && close.error.endsWith(key);
  const forceNeeded = f && f.openOrders > 0;
  const row = (label, value, strong) => <tr><td>{label}</td><td className="text-end">{strong ? <strong>{value}</strong> : value}</td></tr>;

  return (
    <>
      <Modal isOpen={close.open} toggle={() => close.setOpen(false)} size="xl" centered scrollable>
        <ModalHeader toggle={() => close.setOpen(false)}>{t('page.cafeteria.close.title')}{pv ? ` - ${pv.date}` : ''}</ModalHeader>
        <ModalBody>
          {!close.session && <Alert color="warning">{t('page.cafeteria.pay.noSession')}</Alert>}
          {pv && pv.alreadyClosed > 0 && <Alert color="info">{t('page.cafeteria.close.already', { id: pv.alreadyClosed })}</Alert>}
          {f && (
            <div className="d-flex flex-wrap gap-4">
              <div style={{ flex: '1 1 320px' }}>
                <h6>{t('page.cafeteria.close.sales')}</h6>
                <Table size="sm">
                  <tbody>
                    {row(t('page.cafeteria.close.tickets.paid', { n: f.tickets.paidCount }), money(f.tickets.paid))}
                    {row(t('page.cafeteria.close.tickets.invoiced', { n: f.tickets.invoicedCount }), money(f.tickets.invoiced))}
                    {row(t('page.cafeteria.close.invoices', { n: f.invoices.count }), money(f.invoices.total))}
                    {row(t('page.cafeteria.close.tickets.void', { n: f.tickets.voidCount }), <span className="text-muted">{money(f.tickets.void)}</span>)}
                    {row(t('page.cafeteria.close.salesTotal'), money(f.sales), true)}
                  </tbody>
                </Table>
                <h6>{t('page.cafeteria.close.methods')}</h6>
                <Table size="sm"><tbody>{f.methods.length === 0 && <tr><td className="text-muted">-</td></tr>}{f.methods.map((m) => row(<>{m.description} {m.isCash && <Badge color="success">{t('page.cafeteria.pay.cash')}</Badge>}</>, money(m.total)))}</tbody></Table>
                <h6>{t('page.cafeteria.pay.tip')}</h6>
                <Table size="sm">
                  <tbody>
                    {f.tips.methods.map((m) => row(<>{m.description} ({m.count})</>, money(m.total)))}
                    {row(t('page.cafeteria.close.tips.paidOut', { n: f.payouts.count }), money(f.payouts.total))}
                  </tbody>
                </Table>
              </div>
              <div style={{ flex: '1 1 320px' }}>
                <h6>{t('page.cafeteria.close.cash')}</h6>
                <Table size="sm">
                  <tbody>
                    {row(t('page.cafeteria.close.initial'), <Input bsSize="sm" className="text-end" style={{ width: 120, display: 'inline-block' }} inputMode="decimal" value={close.form.initialValue} invalid={invalid('initial')} onChange={(e) => close.setField('initialValue', e.target.value)} />)}
                    {row(t('page.cafeteria.close.cashSales'), money(f.cashSales))}
                    {row(t('page.cafeteria.close.cashTips'), money(f.tips.cash))}
                    {row(t('page.cafeteria.close.cashPayouts'), `- ${money(f.payouts.cash)}`)}
                    {row(t('page.cafeteria.close.cashEntries'), money(f.movements?.entries))}
                    {row(t('page.cafeteria.close.cashExits'), `- ${money(f.movements?.exits)}`)}
                    {row(t('page.cafeteria.close.expected'), money(pv.expected), true)}
                    {row(t('page.cafeteria.close.counted'), <Input bsSize="sm" className="text-end" style={{ width: 120, display: 'inline-block' }} inputMode="decimal" value={close.form.cashValue} invalid={invalid('cash')} onChange={(e) => close.setField('cashValue', e.target.value)} />)}
                    {row(t('page.cafeteria.close.difference'), <Badge color={differenceTone(pv.difference)} style={{ fontSize: '1rem' }}>{money(pv.difference)}</Badge>, true)}
                  </tbody>
                </Table>
                <div className="d-flex gap-2 mb-2">
                  <Input value={close.form.depositNumber} maxLength={50} placeholder={t('page.cafeteria.close.depositNumber')} onChange={(e) => close.setField('depositNumber', e.target.value)} />
                  <Input inputMode="decimal" value={close.form.depositValue} invalid={invalid('deposit')} placeholder={t('page.cafeteria.close.depositValue')} onChange={(e) => close.setField('depositValue', e.target.value)} />
                </div>
                {forceNeeded && (
                  <Alert color="warning">
                    <div>{t('page.cafeteria.close.openOrders', { n: f.openOrders })}</div>
                    <label className="mt-2 d-block"><Input type="checkbox" checked={close.form.force} onChange={(e) => close.setField('force', e.target.checked)} /> {t('page.cafeteria.close.force')}</label>
                    {close.form.force && <Input className="mt-2" value={close.form.reason} maxLength={120} invalid={invalid('reason')} placeholder={t('page.cafeteria.reason.label')} onChange={(e) => close.setField('reason', e.target.value)} />}
                  </Alert>
                )}
                {close.sendForm && close.error && <div className="text-danger">{t(close.error)}</div>}
              </div>
            </div>
          )}
          <h6 className="mt-3">{t('page.cafeteria.close.history')}</h6>
          <Table size="sm" hover>
            <thead><tr><th>{t('page.cafeteria.close.date')}</th><th className="text-end">{t('page.cafeteria.close.expected')}</th><th className="text-end">{t('page.cafeteria.close.counted')}</th><th className="text-end">{t('page.cafeteria.close.difference')}</th><th>{t('page.cafeteria.tickets.state')}</th><th /></tr></thead>
            <tbody>
              {close.closes.length === 0 && <tr><td colSpan={6} className="text-muted">{t('page.cafeteria.close.noHistory')}</td></tr>}
              {close.closes.map((c) => (
                <tr key={c.id}>
                  <td>{String(c.date).slice(0, 10)}</td><td className="text-end">{money(c.expected)}</td><td className="text-end">{money(c.cashCounted)}</td>
                  <td className="text-end"><Badge color={differenceTone(c.difference)}>{money(c.difference)}</Badge></td>
                  <td>{c.state === 'CLOSED' ? <Badge color="success">{t('page.cafeteria.close.state.CLOSED')}</Badge> : <Badge color="secondary">{t('page.cafeteria.close.state.VOID')}</Badge>}{c.forced && <Badge color="warning" className="ms-1">{t('page.cafeteria.close.forced')}</Badge>}</td>
                  <td className="text-end">{c.state === 'CLOSED' && <Button size="sm" color="danger" outline onClick={() => close.setVoidFor(c)}>{t('page.cafeteria.tickets.void')}</Button>}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" className="caf-btn" onClick={() => close.setOpen(false)}>{t('page.cafeteria.button.cancel')}</Button>
          <Button color="primary" className="caf-btn" disabled={close.busy || !pv || pv.alreadyClosed > 0} onClick={close.submit}><i className="bi bi-lock" /> {t('page.cafeteria.close.submit')}</Button>
        </ModalFooter>
      </Modal>

      <Modal isOpen={Boolean(close.voidFor)} toggle={() => close.setVoidFor(null)} centered>
        <ModalHeader toggle={() => close.setVoidFor(null)}>{t('page.cafeteria.close.voidTitle', { date: String(close.voidFor?.date || '').slice(0, 10) })}</ModalHeader>
        <ModalBody>
          <Input bsSize="lg" value={close.reason} maxLength={120} invalid={close.sendForm && close.reason.trim().length < 3} placeholder={t('page.cafeteria.reason.label')} onChange={(e) => close.setReason(e.target.value)} />
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" className="caf-btn" onClick={() => close.setVoidFor(null)}>{t('page.cafeteria.button.cancel')}</Button>
          <Button color="danger" className="caf-btn" disabled={close.busy} onClick={close.confirmVoid}>{t('page.cafeteria.tickets.void')}</Button>
        </ModalFooter>
      </Modal>
    </>
  );
};

export default ModalCafeteriaClose;
