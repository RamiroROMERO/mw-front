import { useIntl } from 'react-intl';
import { useState } from 'react';
import { Alert, Badge, Button, Input, Modal, ModalBody, ModalFooter, ModalHeader, Table } from 'reactstrap';
import { formatNumber } from '@Helpers/Utils';
import { showDate } from '@Helpers/companyDate';
import { differenceTone } from './restaurantCloseRules';
import { REPORT_KINDS, reportTitleKey } from './restaurantCloseReports';

// Cierre diario del restaurante (SPEC ERP-CRM-22, entrega 2B). Un solo `useIntl`.
const ModalRestaurantClose = ({ close }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const money = (v) => formatNumber(Number(v) || 0);
  const [menuKey, setMenuKey] = useState('');
  const pv = close.preview;
  const f = pv?.figures;
  const invalid = (key) => close.sendForm && close.error && close.error.endsWith(key);
  const forceNeeded = f && f.openOrders > 0;
  // Menú de reportes para la impresora de tickets: del día abierto (con el efectivo digitado) o de un cierre guardado. Es un menú propio y sin posicionador: el modal tiene transform y el
  // posicionador de reactstrap lo dibujaba en la esquina. Se abre pegado al botón (hacia arriba en el pie) y se cierra al elegir o al tocar fuera.
  const printMenu = (key, target, { size = 'md', label = true, up = false } = {}) => (
    <span className="position-relative d-inline-block">
      <Button size={size} color="secondary" outline disabled={close.printing} onClick={() => setMenuKey(menuKey === key ? '' : key)}><i className="bi bi-printer" />{label ? ` ${t('page.restaurant.close.report.print')}` : ''}</Button>
      {menuKey === key && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 1070 }} onClick={() => setMenuKey('')} role="presentation" />
          <div className="dropdown-menu show" style={{ position: 'absolute', zIndex: 1071, left: 0, ...(up ? { bottom: '100%' } : { top: '100%' }) }}>
            {REPORT_KINDS.map((kind) => <button key={kind} type="button" className="dropdown-item" onClick={() => { setMenuKey(''); close.printReport(kind, target); }}>{t(reportTitleKey(kind))}</button>)}
          </div>
        </>
      )}
    </span>
  );
  const row = (label, value, strong) => <tr><td>{label}</td><td className="text-end">{strong ? <strong>{value}</strong> : value}</td></tr>;

  return (
    <>
      <Modal isOpen={close.open} toggle={() => close.setOpen(false)} size="xl" centered scrollable>
        <ModalHeader toggle={() => close.setOpen(false)}>{t('page.restaurant.close.title')}{pv ? ` - ${showDate(pv.date)}` : ''}</ModalHeader>
        <ModalBody>
          {!close.session && <Alert color="warning">{t('page.restaurant.pay.noSession')}</Alert>}
          {pv && pv.alreadyClosed > 0 && <Alert color="info">{t('page.restaurant.close.already', { id: pv.alreadyClosed })}</Alert>}
          {f && (
            <div className="d-flex flex-wrap gap-4">
              <div style={{ flex: '1 1 320px' }}>
                <h6>{t('page.restaurant.close.sales')}</h6>
                <Table size="sm">
                  <tbody>
                    {row(t('page.restaurant.close.tickets.paid', { n: f.tickets.paidCount }), money(f.tickets.paid))}
                    {row(t('page.restaurant.close.tickets.invoiced', { n: f.tickets.invoicedCount }), money(f.tickets.invoiced))}
                    {row(t('page.restaurant.close.invoices', { n: f.invoices.count }), money(f.invoices.total))}
                    {row(t('page.restaurant.close.tickets.void', { n: f.tickets.voidCount }), <span className="text-muted">{money(f.tickets.void)}</span>)}
                    {row(t('page.restaurant.close.salesTotal'), money(f.sales), true)}
                  </tbody>
                </Table>
                <h6>{t('page.restaurant.close.methods')}</h6>
                <Table size="sm"><tbody>{f.methods.length === 0 && <tr><td className="text-muted">-</td></tr>}{f.methods.map((m) => row(<>{m.description} {m.isCash && <Badge color="success">{t('page.restaurant.pay.cash')}</Badge>}</>, money(m.total)))}</tbody></Table>
                <h6>{t('page.restaurant.pay.tip')}</h6>
                <Table size="sm">
                  <tbody>
                    {f.tips.methods.map((m) => row(<>{m.description} ({m.count})</>, money(m.total)))}
                    {row(t('page.restaurant.close.tips.paidOut', { n: f.payouts.count }), money(f.payouts.total))}
                  </tbody>
                </Table>
              </div>
              <div style={{ flex: '1 1 320px' }}>
                <h6>{t('page.restaurant.close.cash')}</h6>
                <Table size="sm">
                  <tbody>
                    {row(t('page.restaurant.close.initial'), <Input bsSize="sm" className="text-end" style={{ width: 120, display: 'inline-block' }} inputMode="decimal" value={close.form.initialValue} invalid={invalid('initial')} onChange={(e) => close.setField('initialValue', e.target.value)} />)}
                    {row(t('page.restaurant.close.cashSales'), money(f.cashSales))}
                    {row(t('page.restaurant.close.cashTips'), money(f.tips.cash))}
                    {row(t('page.restaurant.close.cashPayouts'), `- ${money(f.payouts.cash)}`)}
                    {row(t('page.restaurant.close.cashEntries'), money(f.movements?.entries))}
                    {row(t('page.restaurant.close.cashExits'), `- ${money(f.movements?.exits)}`)}
                    {row(t('page.restaurant.close.expected'), money(pv.expected), true)}
                    {row(t('page.restaurant.close.counted'), <Input bsSize="sm" className="text-end" style={{ width: 120, display: 'inline-block' }} inputMode="decimal" value={close.form.cashValue} invalid={invalid('cash')} onChange={(e) => close.setField('cashValue', e.target.value)} />)}
                    {row(t('page.restaurant.close.difference'), <Badge color={differenceTone(pv.difference)} style={{ fontSize: '1rem' }}>{money(pv.difference)}</Badge>, true)}
                  </tbody>
                </Table>
                <div className="d-flex gap-2 mb-2">
                  <Input value={close.form.depositNumber} maxLength={50} placeholder={t('page.restaurant.close.depositNumber')} onChange={(e) => close.setField('depositNumber', e.target.value)} />
                  <Input inputMode="decimal" value={close.form.depositValue} invalid={invalid('deposit')} placeholder={t('page.restaurant.close.depositValue')} onChange={(e) => close.setField('depositValue', e.target.value)} />
                </div>
                {forceNeeded && (
                  <Alert color="warning">
                    <div>{t('page.restaurant.close.openOrders', { n: f.openOrders })}</div>
                    <label className="mt-2 d-block"><Input type="checkbox" checked={close.form.force} onChange={(e) => close.setField('force', e.target.checked)} /> {t('page.restaurant.close.force')}</label>
                    {close.form.force && <Input className="mt-2" value={close.form.reason} maxLength={120} invalid={invalid('reason')} placeholder={t('page.restaurant.reason.label')} onChange={(e) => close.setField('reason', e.target.value)} />}
                  </Alert>
                )}
                {close.sendForm && close.error && <div className="text-danger">{t(close.error)}</div>}
              </div>
            </div>
          )}
          <h6 className="mt-3">{t('page.restaurant.close.history')}</h6>
          <Table size="sm" hover>
            <thead><tr><th>{t('page.restaurant.close.date')}</th><th className="text-end">{t('page.restaurant.close.expected')}</th><th className="text-end">{t('page.restaurant.close.counted')}</th><th className="text-end">{t('page.restaurant.close.difference')}</th><th>{t('page.restaurant.tickets.state')}</th><th /></tr></thead>
            <tbody>
              {close.closes.length === 0 && <tr><td colSpan={6} className="text-muted">{t('page.restaurant.close.noHistory')}</td></tr>}
              {close.closes.map((c) => (
                <tr key={c.id}>
                  <td>{showDate(c.date)}</td><td className="text-end">{money(c.expected)}</td><td className="text-end">{money(c.cashCounted)}</td>
                  <td className="text-end"><Badge color={differenceTone(c.difference)}>{money(c.difference)}</Badge></td>
                  <td>{c.state === 'CLOSED' ? <Badge color="success">{t('page.restaurant.close.state.CLOSED')}</Badge> : <Badge color="secondary">{t('page.restaurant.close.state.VOID')}</Badge>}{c.forced && <Badge color="warning" className="ms-1">{t('page.restaurant.close.forced')}</Badge>}</td>
                  <td className="text-end"><span className="me-2">{printMenu(`close-${c.id}`, { closeId: c.id }, { size: 'sm', label: false })}</span>{c.state === 'CLOSED' && <Button size="sm" color="danger" outline onClick={() => close.setVoidFor(c)}>{t('page.restaurant.tickets.void')}</Button>}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </ModalBody>
        <ModalFooter>
          {close.session && pv && <span className="me-auto">{printMenu('day', { sessionId: close.session.session.id, cash: { initialValue: pv.initialValue, counted: pv.cashValue, expected: pv.expected, difference: pv.difference } }, { up: true })}</span>}
          <Button color="secondary" className="caf-btn" onClick={() => close.setOpen(false)}>{t('page.restaurant.button.cancel')}</Button>
          <Button color="primary" className="caf-btn" disabled={close.busy || !pv || pv.alreadyClosed > 0} onClick={close.submit}><i className="bi bi-lock" /> {t('page.restaurant.close.submit')}</Button>
        </ModalFooter>
      </Modal>

      <Modal isOpen={Boolean(close.voidFor)} toggle={() => close.setVoidFor(null)} centered>
        <ModalHeader toggle={() => close.setVoidFor(null)}>{t('page.restaurant.close.voidTitle', { date: showDate(close.voidFor?.date) })}</ModalHeader>
        <ModalBody>
          <Input bsSize="lg" value={close.reason} maxLength={120} invalid={close.sendForm && close.reason.trim().length < 3} placeholder={t('page.restaurant.reason.label')} onChange={(e) => close.setReason(e.target.value)} />
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" className="caf-btn" onClick={() => close.setVoidFor(null)}>{t('page.restaurant.button.cancel')}</Button>
          <Button color="danger" className="caf-btn" disabled={close.busy} onClick={close.confirmVoid}>{t('page.restaurant.tickets.void')}</Button>
        </ModalFooter>
      </Modal>
    </>
  );
};

export default ModalRestaurantClose;
