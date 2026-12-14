import { useIntl } from 'react-intl';
import { useNavigate } from 'react-router-dom';
import { Alert, Badge, Button, Input, Modal, ModalBody, ModalFooter, ModalHeader, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { adminRoot } from '@Constants/defaultValues';
import { formatNumber } from '@Helpers/Utils';
import { POS_ROUTE, allowedModes, changeText, tipFor } from './restaurantPayRules';
import { printTicketReceipt } from './printTicketReceipt';
import { canRedeem, valueOfPoints } from './restaurantLoyaltyRules';

// Cobro de un pedido del restaurante (SPEC ERP-CRM-22, entrega 2). Un solo `useIntl`: los textos nunca se piden dentro de condiciones.
const ModalRestaurantPay = ({ pay, order }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const navigate = useNavigate();
  const money = (value) => formatNumber(Number(value) || 0);
  const modes = allowedModes(pay.settings);
  const fieldInvalid = (field) => pay.sendForm && pay.error && pay.error.endsWith(field);
  const withTip = pay.settings.tipEnabled;

  return (
    <Modal isOpen={pay.open} toggle={pay.result ? pay.finish : pay.closePay} size="lg" centered scrollable>
      <ModalHeader toggle={pay.result ? pay.finish : pay.closePay}>{t('page.restaurant.pay.title')}</ModalHeader>
      {pay.result ? (
        <>
          <ModalBody className="text-center py-5">
            <i className="bi bi-check-circle text-success" style={{ fontSize: '4rem' }} />
            <h3 className="mt-3">{pay.result.kind === 'TICKET' ? t('page.restaurant.pay.done.ticket', { number: pay.result.number }) : t('page.restaurant.pay.done.invoice', { number: pay.result.number })}</h3>
            <div className="fs-4">{t('page.restaurant.total')}: <strong>{money(pay.result.total)}</strong></div>
            {pay.result.tip && <div className="fs-5">{t('page.restaurant.pay.tip')}: {money(pay.result.tip.amount)}</div>}
            <div className="caf-total mt-3">{t('page.restaurant.pay.change')}: {money(pay.result.change)}</div>
            {!pay.result.orderClosed && <Alert color="info" className="mt-4">{t('page.restaurant.pay.done.partial')}</Alert>}
          </ModalBody>
          <ModalFooter>{pay.result.kind === 'TICKET' && <Button color="secondary" outline className="caf-btn" onClick={() => printTicketReceipt(pay.result.ticketId)}><i className="bi bi-printer" /> {t('page.restaurant.receipt.print')}</Button>}<Button color="primary" className="caf-btn" onClick={pay.finish}>{t('page.restaurant.button.accept')}</Button></ModalFooter>
        </>
      ) : (
        <>
          <ModalBody>
            {!pay.session && (
              <Alert color="warning" className="d-flex justify-content-between align-items-center">
                <span>{t('page.restaurant.pay.noSession')}</span>
                <Button color="warning" onClick={() => navigate(`${adminRoot}${POS_ROUTE}`)}>{t('page.restaurant.pay.openPos')}</Button>
              </Alert>
            )}
            {!pay.settings.configured && <Alert color="warning">{t('page.restaurant.pay.notConfigured')}</Alert>}
            <Row>
              <Colxx xxs="12" md="5" className="mb-3">
                <div className="d-flex justify-content-between mb-2"><strong>{t('page.restaurant.pay.lines')}</strong><Button color="link" size="sm" onClick={pay.selectAll}>{t('page.restaurant.pay.all')}</Button></div>
                {order.lines.map((line) => (
                  <div key={line.id} className="mb-2">
                    <div className="d-flex gap-1">
                      <button type="button" className={`caf-tile flex-grow-1 ${pay.selected.includes(line.id) ? 'caf-table-free' : ''}`} style={{ minHeight: 64, alignItems: 'stretch', flexDirection: 'row', justifyContent: 'space-between' }} onClick={() => pay.toggle(line.id)}>
                        <span className="text-start"><i className={`bi ${pay.selected.includes(line.id) ? 'bi-check-square-fill text-success' : 'bi-square'} me-2`} /><strong>{line.qty} x {line.name}</strong></span>
                        <span>{money(line.lineTotal)}</span>
                      </button>
                      <Button color="secondary" outline title={t('page.restaurant.pay.split')} aria-label={t('page.restaurant.pay.split')} disabled={pay.busy} onClick={() => pay.startSplit(line)}><i className="bi bi-scissors" /></Button>
                    </div>
                    {pay.split && pay.split.lineId === line.id && (
                      <div className="border rounded p-2 mt-1 bg-light">
                        <div className="d-flex align-items-center gap-2">
                          <span>{t('page.restaurant.pay.split.parts')}</span>
                          <Input type="number" bsSize="sm" style={{ width: 80 }} min={2} max={10} value={pay.split.count} onChange={(e) => pay.setSplitCount(Number(e.target.value))} />
                        </div>
                        <div className="small mt-1">{pay.splitParts.length ? `${t('page.restaurant.pay.split.preview')}: ${pay.splitParts.map((part) => money(part)).join(' + ')}` : <span className="text-danger">{t('page.restaurant.pay.split.invalid')}</span>}</div>
                        <div className="d-flex justify-content-end gap-2 mt-2">
                          <Button size="sm" color="secondary" onClick={pay.cancelSplit}>{t('page.restaurant.button.cancel')}</Button>
                          <Button size="sm" color="primary" disabled={pay.splitParts.length === 0 || pay.busy} onClick={pay.confirmSplit}>{t('page.restaurant.pay.split.apply')}</Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </Colxx>
              <Colxx xxs="12" md="7">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div className="d-flex gap-2">
                    {modes.map((mode) => <Button key={mode} className="caf-btn" color={pay.mode === mode ? 'primary' : 'secondary'} outline={pay.mode !== mode} onClick={() => pay.setMode(mode)}>{t(`page.restaurant.pay.mode.${mode}`)}</Button>)}
                  </div>
                  <div className="text-end"><div className="text-muted">{t('page.restaurant.total')}</div><div className="caf-total">{pay.preview ? money(pay.total) : '...'}</div></div>
                </div>
                {canRedeem(pay.loyalty) && (
                  <div className="border rounded p-2 mb-2">
                    <div className="d-flex flex-wrap justify-content-between small mb-1">
                      <span><i className="bi bi-stars me-1" />{t('page.restaurant.points.balanceLine', { balance: pay.loyalty.balance, value: money(valueOfPoints(pay.loyalty.balance, pay.loyalty.pointValue)) })}</span>
                      <span className="text-muted">{t('page.restaurant.points.willEarn', { points: pay.loyalty.earn })}</span>
                    </div>
                    {pay.redeemApplied > 0 ? (
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-success">{t('page.restaurant.points.applied', { points: pay.redeemApplied, value: money(pay.loyalty.redeemValue) })}</span>
                        <Button size="sm" color="secondary" outline onClick={pay.clearRedeem}>{t('page.restaurant.points.remove')}</Button>
                      </div>
                    ) : (
                      <>
                        <div className="d-flex gap-2">
                          <Input bsSize="lg" inputMode="numeric" invalid={Boolean(pay.redeemCheck && !pay.redeemCheck.ok)} value={pay.redeemInput} placeholder={t('page.restaurant.points.redeemPlaceholder', { min: pay.loyalty.minRedeem })} onChange={(e) => pay.setRedeemInput(e.target.value)} />
                          <Button color="secondary" outline disabled={pay.redeemMax === 0} onClick={pay.useMaxRedeem}>{t('page.restaurant.points.max')}</Button>
                          <Button color="primary" disabled={!(pay.redeemCheck && pay.redeemCheck.ok)} onClick={pay.applyRedeem}>{t('page.restaurant.points.redeem')}</Button>
                        </div>
                        {pay.redeemCheck && !pay.redeemCheck.ok && <div className="text-danger small mt-1">{t(pay.redeemCheck.error, { min: pay.loyalty.minRedeem, balance: pay.loyalty.balance })}</div>}
                      </>
                    )}
                  </div>
                )}
                {pay.customer.identified && <div className="mb-2"><i className="bi bi-person-check me-2" /><strong>{pay.customer.name}</strong></div>}
                {pay.mode === 'TICKET' && <div className="small text-muted mb-2">{t('page.restaurant.pay.ticketNote')}</div>}
                {pay.mode === 'INVOICE' && !pay.customer.identified && (
                  <Row className="mb-2">
                    <Colxx xxs="12" md="7"><Input bsSize="lg" value={pay.customer.name} invalid={fieldInvalid('customerName')} maxLength={100} placeholder={t('page.restaurant.pay.customerName')} onChange={(e) => pay.setCustomer({ ...pay.customer, name: e.target.value })} /></Colxx>
                    <Colxx xxs="12" md="5"><Input bsSize="lg" value={pay.customer.dni} maxLength={25} placeholder={t('page.restaurant.pay.customerDni')} onChange={(e) => pay.setCustomer({ ...pay.customer, dni: e.target.value })} /></Colxx>
                  </Row>
                )}
                <div className="mb-2"><strong>{t('page.restaurant.pay.methods')}</strong></div>
                {pay.rows.map((row) => (
                  <Row key={row.id} className="mb-2 align-items-center">
                    <Colxx xxs="5">{row.name}{row.isDefault && <Badge color="success" className="ms-2">{t('page.restaurant.pay.cash')}</Badge>}</Colxx>
                    <Colxx xxs="3"><Input bsSize="lg" inputMode="decimal" value={row.value} placeholder="0.00" onChange={(e) => pay.setRowValue(row.id, e.target.value)} /></Colxx>
                    <Colxx xxs="4">{!row.isDefault && <Input bsSize="lg" value={row.reference} maxLength={40} placeholder={t('page.restaurant.pay.reference')} onChange={(e) => pay.setRowReference(row.id, e.target.value)} />}</Colxx>
                  </Row>
                ))}
                {withTip && pay.tipPercents.length > 0 && (
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                    <span className="text-muted">{t('page.restaurant.pay.tipSuggested')}</span>
                    {pay.tipPercents.map((percent) => <Button key={percent} color="secondary" outline={String(pay.tip.amount) !== String(tipFor(pay.total, percent))} disabled={!pay.preview} onClick={() => pay.suggestTip(percent)}>{percent}%</Button>)}
                    <Button color="secondary" outline disabled={String(pay.tip.amount) === ''} onClick={pay.clearTip}>{t('page.restaurant.pay.tipNone')}</Button>
                  </div>
                )}
                {withTip && (
                  <Row className="mb-2 align-items-center">
                    <Colxx xxs="5"><strong>{t('page.restaurant.pay.tip')}</strong></Colxx>
                    <Colxx xxs="3"><Input bsSize="lg" inputMode="decimal" value={pay.tip.amount} placeholder="0.00" onChange={(e) => pay.setTip({ ...pay.tip, amount: e.target.value })} /></Colxx>
                    <Colxx xxs="4">
                      <Input type="select" bsSize="lg" value={pay.tip.methodId} invalid={fieldInvalid('tipMethod')} onChange={(e) => pay.setTip({ ...pay.tip, methodId: Number(e.target.value) })}>
                        <option value={0}>{t('page.restaurant.pay.tipMethod')}</option>
                        {pay.methods.map((method) => <option key={method.id} value={method.id}>{method.description}</option>)}
                      </Input>
                    </Colxx>
                  </Row>
                )}
                <Row className="mb-2 align-items-center">
                  <Colxx xxs="5"><strong>{t('page.restaurant.pay.received')}</strong></Colxx>
                  <Colxx xxs="3"><Input bsSize="lg" inputMode="decimal" value={pay.receivedValue} placeholder={t('page.restaurant.pay.exact')} onChange={(e) => pay.setReceivedValue(e.target.value)} /></Colxx>
                  <Colxx xxs="4" className="fs-5">{t('page.restaurant.pay.change')}: <strong>{changeText(pay.receivedValue, pay.total, pay.tip)}</strong></Colxx>
                </Row>
                <Input className="mt-2" value={pay.notes} maxLength={250} placeholder={t('page.restaurant.pay.notes')} onChange={(e) => pay.setNotes(e.target.value)} />
                {pay.sendForm && pay.error && <div className="text-danger mt-3 fs-6">{t(pay.error)}</div>}
              </Colxx>
            </Row>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" className="caf-btn" onClick={pay.closePay}>{t('page.restaurant.button.cancel')}</Button>
            <Button color="success" className="caf-btn" disabled={!pay.canPay} onClick={pay.submit}><i className="bi bi-cash-coin" /> {t('page.restaurant.pay')} {pay.preview ? money(pay.total) : ''}</Button>
          </ModalFooter>
        </>
      )}
    </Modal>
  );
};

export default ModalRestaurantPay;
