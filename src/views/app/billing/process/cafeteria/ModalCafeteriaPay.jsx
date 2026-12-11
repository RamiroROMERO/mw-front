import { useIntl } from 'react-intl';
import { useNavigate } from 'react-router-dom';
import { Alert, Badge, Button, Input, Modal, ModalBody, ModalFooter, ModalHeader, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { adminRoot } from '@Constants/defaultValues';
import { formatNumber } from '@Helpers/Utils';
import { POS_ROUTE, allowedModes, changeText } from './cafeteriaPayRules';
import { printTicketReceipt } from './printTicketReceipt';

// Cobro de un pedido de la cafetería (SPEC ERP-CRM-22, entrega 2). Un solo `useIntl`: los textos nunca se piden dentro de condiciones.
const ModalCafeteriaPay = ({ pay, order }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const navigate = useNavigate();
  const money = (value) => formatNumber(Number(value) || 0);
  const modes = allowedModes(pay.settings);
  const fieldInvalid = (field) => pay.sendForm && pay.error && pay.error.endsWith(field);
  const withTip = pay.settings.tipEnabled;

  return (
    <Modal isOpen={pay.open} toggle={pay.result ? pay.finish : pay.closePay} size="xl" centered scrollable>
      <ModalHeader toggle={pay.result ? pay.finish : pay.closePay}>{t('page.cafeteria.pay.title')}</ModalHeader>
      {pay.result ? (
        <>
          <ModalBody className="text-center py-5">
            <i className="bi bi-check-circle text-success" style={{ fontSize: '4rem' }} />
            <h3 className="mt-3">{pay.result.kind === 'TICKET' ? t('page.cafeteria.pay.done.ticket', { number: pay.result.number }) : t('page.cafeteria.pay.done.invoice', { number: pay.result.number })}</h3>
            <div className="fs-4">{t('page.cafeteria.total')}: <strong>{money(pay.result.total)}</strong></div>
            {pay.result.tip && <div className="fs-5">{t('page.cafeteria.pay.tip')}: {money(pay.result.tip.amount)}</div>}
            <div className="caf-total mt-3">{t('page.cafeteria.pay.change')}: {money(pay.result.change)}</div>
            {!pay.result.orderClosed && <Alert color="info" className="mt-4">{t('page.cafeteria.pay.done.partial')}</Alert>}
          </ModalBody>
          <ModalFooter>{pay.result.kind === 'TICKET' && <Button color="secondary" outline className="caf-btn" onClick={() => printTicketReceipt(pay.result.ticketId)}><i className="bi bi-printer" /> {t('page.cafeteria.receipt.print')}</Button>}<Button color="primary" className="caf-btn" onClick={pay.finish}>{t('page.cafeteria.button.accept')}</Button></ModalFooter>
        </>
      ) : (
        <>
          <ModalBody>
            {!pay.session && (
              <Alert color="warning" className="d-flex justify-content-between align-items-center">
                <span>{t('page.cafeteria.pay.noSession')}</span>
                <Button color="warning" onClick={() => navigate(`${adminRoot}${POS_ROUTE}`)}>{t('page.cafeteria.pay.openPos')}</Button>
              </Alert>
            )}
            {!pay.settings.configured && <Alert color="warning">{t('page.cafeteria.pay.notConfigured')}</Alert>}
            <Row>
              <Colxx xxs="12" md="5" className="mb-3">
                <div className="d-flex justify-content-between mb-2"><strong>{t('page.cafeteria.pay.lines')}</strong><Button color="link" size="sm" onClick={pay.selectAll}>{t('page.cafeteria.pay.all')}</Button></div>
                {order.lines.map((line) => (
                  <button type="button" key={line.id} className={`caf-tile mb-2 ${pay.selected.includes(line.id) ? 'caf-table-free' : ''}`} style={{ minHeight: 64, alignItems: 'stretch', flexDirection: 'row', justifyContent: 'space-between' }} onClick={() => pay.toggle(line.id)}>
                    <span className="text-start"><i className={`bi ${pay.selected.includes(line.id) ? 'bi-check-square-fill text-success' : 'bi-square'} me-2`} /><strong>{line.qty} x {line.name}</strong></span>
                    <span>{money(line.lineTotal)}</span>
                  </button>
                ))}
              </Colxx>
              <Colxx xxs="12" md="7">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div className="d-flex gap-2">
                    {modes.map((mode) => <Button key={mode} className="caf-btn" color={pay.mode === mode ? 'primary' : 'secondary'} outline={pay.mode !== mode} onClick={() => pay.setMode(mode)}>{t(`page.cafeteria.pay.mode.${mode}`)}</Button>)}
                  </div>
                  <div className="text-end"><div className="text-muted">{t('page.cafeteria.total')}</div><div className="caf-total">{pay.preview ? money(pay.total) : '...'}</div></div>
                </div>
                {pay.mode === 'TICKET' && <div className="small text-muted mb-2">{t('page.cafeteria.pay.ticketNote')}</div>}
                {pay.mode === 'INVOICE' && (
                  <Row className="mb-2">
                    <Colxx xxs="12" md="7"><Input bsSize="lg" value={pay.customer.name} invalid={fieldInvalid('customerName')} maxLength={100} placeholder={t('page.cafeteria.pay.customerName')} onChange={(e) => pay.setCustomer({ ...pay.customer, name: e.target.value })} /></Colxx>
                    <Colxx xxs="12" md="5"><Input bsSize="lg" value={pay.customer.dni} maxLength={25} placeholder={t('page.cafeteria.pay.customerDni')} onChange={(e) => pay.setCustomer({ ...pay.customer, dni: e.target.value })} /></Colxx>
                  </Row>
                )}
                <div className="mb-2"><strong>{t('page.cafeteria.pay.methods')}</strong></div>
                {pay.rows.map((row) => (
                  <Row key={row.id} className="mb-2 align-items-center">
                    <Colxx xxs="5">{row.name}{row.isDefault && <Badge color="success" className="ms-2">{t('page.cafeteria.pay.cash')}</Badge>}</Colxx>
                    <Colxx xxs="3"><Input bsSize="lg" inputMode="decimal" value={row.value} placeholder="0.00" onChange={(e) => pay.setRowValue(row.id, e.target.value)} /></Colxx>
                    <Colxx xxs="4">{!row.isDefault && <Input bsSize="lg" value={row.reference} maxLength={40} placeholder={t('page.cafeteria.pay.reference')} onChange={(e) => pay.setRowReference(row.id, e.target.value)} />}</Colxx>
                  </Row>
                ))}
                {withTip && (
                  <Row className="mb-2 align-items-center">
                    <Colxx xxs="5"><strong>{t('page.cafeteria.pay.tip')}</strong></Colxx>
                    <Colxx xxs="3"><Input bsSize="lg" inputMode="decimal" value={pay.tip.amount} placeholder="0.00" onChange={(e) => pay.setTip({ ...pay.tip, amount: e.target.value })} /></Colxx>
                    <Colxx xxs="4">
                      <Input type="select" bsSize="lg" value={pay.tip.methodId} invalid={fieldInvalid('tipMethod')} onChange={(e) => pay.setTip({ ...pay.tip, methodId: Number(e.target.value) })}>
                        <option value={0}>{t('page.cafeteria.pay.tipMethod')}</option>
                        {pay.methods.map((method) => <option key={method.id} value={method.id}>{method.description}</option>)}
                      </Input>
                    </Colxx>
                  </Row>
                )}
                <Row className="mb-2 align-items-center">
                  <Colxx xxs="5"><strong>{t('page.cafeteria.pay.received')}</strong></Colxx>
                  <Colxx xxs="3"><Input bsSize="lg" inputMode="decimal" value={pay.receivedValue} placeholder={t('page.cafeteria.pay.exact')} onChange={(e) => pay.setReceivedValue(e.target.value)} /></Colxx>
                  <Colxx xxs="4" className="fs-5">{t('page.cafeteria.pay.change')}: <strong>{changeText(pay.receivedValue, pay.total, pay.tip)}</strong></Colxx>
                </Row>
                <Input className="mt-2" value={pay.notes} maxLength={250} placeholder={t('page.cafeteria.pay.notes')} onChange={(e) => pay.setNotes(e.target.value)} />
                {pay.sendForm && pay.error && <div className="text-danger mt-3 fs-6">{t(pay.error)}</div>}
              </Colxx>
            </Row>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" className="caf-btn" onClick={pay.closePay}>{t('page.cafeteria.button.cancel')}</Button>
            <Button color="success" className="caf-btn" disabled={!pay.canPay} onClick={pay.submit}><i className="bi bi-cash-coin" /> {t('page.cafeteria.pay')} {pay.preview ? money(pay.total) : ''}</Button>
          </ModalFooter>
        </>
      )}
    </Modal>
  );
};

export default ModalCafeteriaPay;
