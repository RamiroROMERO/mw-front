import { useIntl } from 'react-intl';
import { Alert, Badge, Button, Input, Modal, ModalBody, ModalFooter, ModalHeader, Table } from 'reactstrap';
import { formatNumber } from '@Helpers/Utils';
import { printTicketReceipt } from './printTicketReceipt';

const STATE_COLOR = { PAID: 'success', INVOICED: 'info', VOID: 'secondary' };

// Tickets del día del restaurante: facturar uno ya cobrado y anularlo (SPEC ERP-CRM-22, entrega 2). Un solo `useIntl`.
const ModalRestaurantTickets = ({ tickets }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const money = (value) => formatNumber(Number(value) || 0);
  const ready = Boolean(tickets.session);

  return (
    <>
      <Modal isOpen={tickets.open} toggle={() => tickets.setOpen(false)} size="lg" centered scrollable>
        <ModalHeader toggle={() => tickets.setOpen(false)}>{t('page.restaurant.tickets.title')}</ModalHeader>
        <ModalBody>
          {!ready && <Alert color="warning">{t('page.restaurant.pay.noSession')}</Alert>}
          <Table hover responsive size="sm">
            <thead><tr><th>{t('page.restaurant.tickets.number')}</th><th>{t('page.restaurant.tickets.customer')}</th><th className="text-end">{t('page.restaurant.total')}</th><th className="text-end">{t('page.restaurant.pay.tip')}</th><th>{t('page.restaurant.tickets.state')}</th><th /></tr></thead>
            <tbody>
              {tickets.list.length === 0 && <tr><td colSpan={6} className="text-muted">{t('page.restaurant.tickets.empty')}</td></tr>}
              {tickets.list.map((ticket) => (
                <tr key={ticket.id}>
                  <td><strong>{ticket.number}</strong></td>
                  <td>{ticket.customerName}</td>
                  <td className="text-end">{money(ticket.total)}</td>
                  <td className="text-end">{money(ticket.tipValue)}</td>
                  <td><Badge color={STATE_COLOR[ticket.state] || 'secondary'}>{t(`page.restaurant.tickets.state.${ticket.state}`)}</Badge></td>
                  <td className="text-end">
                    <Button color="secondary" outline size="sm" className="me-1" onClick={() => printTicketReceipt(ticket.id)}><i className="bi bi-printer" /> {t('page.restaurant.receipt.print')}</Button>
                    {ticket.state === 'PAID' && (
                      <>
                        <Button color="primary" size="sm" className="me-1" disabled={!ready} onClick={() => tickets.askInvoice(ticket)}>{t('page.restaurant.tickets.invoice')}</Button>
                        <Button color="danger" outline size="sm" disabled={!ready} onClick={() => tickets.askVoid(ticket)}>{t('page.restaurant.tickets.void')}</Button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </ModalBody>
      </Modal>

      <Modal isOpen={Boolean(tickets.invoiceFor)} toggle={() => tickets.setInvoiceFor(null)} centered>
        <ModalHeader toggle={() => tickets.setInvoiceFor(null)}>{t('page.restaurant.tickets.invoiceTitle', { number: tickets.invoiceFor?.number || '' })}</ModalHeader>
        <ModalBody>
          <div className="small text-muted mb-3">{t('page.restaurant.tickets.invoiceNote')}</div>
          <Input bsSize="lg" className="mb-2" value={tickets.customer.name} maxLength={100} invalid={tickets.sendForm && !tickets.customer.name.trim()} placeholder={t('page.restaurant.pay.customerName')} onChange={(e) => tickets.setCustomer({ ...tickets.customer, name: e.target.value })} />
          <Input bsSize="lg" value={tickets.customer.dni} maxLength={25} placeholder={t('page.restaurant.pay.customerDni')} onChange={(e) => tickets.setCustomer({ ...tickets.customer, dni: e.target.value })} />
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" className="caf-btn" onClick={() => tickets.setInvoiceFor(null)}>{t('page.restaurant.button.cancel')}</Button>
          <Button color="primary" className="caf-btn" disabled={tickets.busy} onClick={tickets.confirmInvoice}>{t('page.restaurant.tickets.invoice')}</Button>
        </ModalFooter>
      </Modal>

      <Modal isOpen={Boolean(tickets.voidFor)} toggle={() => tickets.setVoidFor(null)} centered>
        <ModalHeader toggle={() => tickets.setVoidFor(null)}>{t('page.restaurant.tickets.voidTitle', { number: tickets.voidFor?.number || '' })}</ModalHeader>
        <ModalBody>
          <Input bsSize="lg" value={tickets.reason} maxLength={120} invalid={tickets.sendForm && tickets.reason.trim().length < 3} placeholder={t('page.restaurant.reason.label')} onChange={(e) => tickets.setReason(e.target.value)} />
          {tickets.sendForm && tickets.reason.trim().length < 3 && <div className="text-danger mt-2">{t('page.restaurant.reason.error')}</div>}
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" className="caf-btn" onClick={() => tickets.setVoidFor(null)}>{t('page.restaurant.button.cancel')}</Button>
          <Button color="danger" className="caf-btn" disabled={tickets.busy} onClick={tickets.confirmVoid}>{t('page.restaurant.tickets.void')}</Button>
        </ModalFooter>
      </Modal>
    </>
  );
};

export default ModalRestaurantTickets;
