import { useIntl } from 'react-intl';
import { useEffect } from 'react';
import { Alert, Badge, Button, Card, CardBody, Input, Label, Modal, ModalBody, ModalFooter, ModalHeader, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { showDate } from '@Helpers/companyDate';
import { formatNumber } from '@Helpers/Utils';
import { useRestaurant } from './useRestaurant';
import { useRestaurantPay } from './useRestaurantPay';
import { useRestaurantTickets } from './useRestaurantTickets';
import ModalRestaurantPay from './ModalRestaurantPay';
import ModalRestaurantTickets from './ModalRestaurantTickets';
import { useRestaurantClose } from './useRestaurantClose';
import { useRestaurantTips } from './useRestaurantTips';
import ModalRestaurantClose from './ModalRestaurantClose';
import { useRestaurantOpening } from './useRestaurantOpening';
import { useRestaurantCash } from './useRestaurantCash';
import ModalRestaurantOpening from './ModalRestaurantOpening';
import MoreMenu from './MoreMenu';
import ModalRestaurantTips from './ModalRestaurantTips';
import { useRestaurantReservations } from './useRestaurantReservations';
import ModalRestaurantReservations from './ModalRestaurantReservations';
import { useRestaurantWaste } from './useRestaurantWaste';
import ModalRestaurantWaste from './ModalRestaurantWaste';
import { useRestaurantStockAlerts } from './useRestaurantStockAlerts';
import ModalRestaurantStockAlerts from './ModalRestaurantStockAlerts';
import { useRestaurantCustomers } from './useRestaurantCustomers';
import ModalRestaurantCustomer from './ModalRestaurantCustomer';
import CustomerProfileCard from './CustomerProfileCard';
import { useRestaurantPoints } from './useRestaurantPoints';
import ModalRestaurantPoints from './ModalRestaurantPoints';
import { isIdentified } from './restaurantCustomerRules';
import { buttonColor } from './restaurantStockAlertRules';
import { DISCOUNT_QUICK, MAX_CUSTOMER, contrastText, isCourtesy, nextDeliveryState, promoPrice, extrasOf, isBusy, lineTotal, minutesSince, orderTitle } from './restaurantRules';
import envs from '@Helpers/envs';
import './restaurant.css';

const SLOW_MINUTES = 45;

// POS de restaurante (SPEC ERP-CRM-22, entrega 1): mesas por zona, mostrador con turno, menú táctil con favoritos y modificadores, y el pedido siempre visible.
// Un solo `useIntl` por componente: los textos nunca se piden dentro de condiciones.
const Restaurant = ({ setLoading, canDiscount = false, canWaste = false, canAdjustPoints = false }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const c = useRestaurant({ setLoading });
  const pay = useRestaurantPay({ order: c.order, onPaid: c.finishPaid, onOrderChanged: c.applyOrder });
  const tickets = useRestaurantTickets();
  const closing = useRestaurantClose();
  const cash = useRestaurantCash();
  const opening = useRestaurantOpening({ onOpened: cash.reload });
  const tipsPay = useRestaurantTips();
  const waste = useRestaurantWaste();
  const stockAlerts = useRestaurantStockAlerts();
  const customers = useRestaurantCustomers();
  const points = useRestaurantPoints();
  const reservations = useRestaurantReservations({ zones: c.zones, waiterId: c.waiterId, onSeated: c.applyOrder, onChanged: c.reloadHome });
  const money = (value) => formatNumber(Number(value) || 0);
  const tile = (color) => (color ? { backgroundColor: color, color: contrastText(color) } : {});
  const title = orderTitle(c.order, c.zones);
  const alertsTotal = stockAlerts.alerts.summary.total;
  const noCash = cash.loaded && !cash.isOpen;
  useEffect(() => { if (!closing.open) cash.reload(); }, [closing.open]); // eslint-disable-line react-hooks/exhaustive-deps

  const waiterSelect = (
    <>
    <Label className="small text-muted mb-1">{t('page.restaurant.waiter.label')}</Label>
    <Input type="select" bsSize="lg" value={c.order ? c.order.waiterId : c.waiterId} onChange={(e) => c.changeWaiter(e.target.value)} aria-label={t('page.restaurant.waiter')}>
      <option value={0}>{t('page.restaurant.waiter.none')}</option>
      {c.waiters.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
    </Input>
  </>
  );

  // Barra de estado de la caja (la misma del Punto de Ventas): caja abierta, nombre de la caja, cajero y día en proceso.
  const cashBar = cash.loaded && (
    <div className="pos-cash-status-bar">
      <Badge color={cash.isOpen ? 'success' : 'danger'} pill>{t(cash.isOpen ? 'page.pointSales.status.cashOpen' : 'page.pointSales.status.cashClosed')}</Badge>
      {cash.isOpen && (
        <>
          <span>{t('page.pointSales.status.cashName')}: <strong>{cash.session.register?.name}</strong></span>
          <span>{t('page.pointSales.status.cashierName')}: <strong>{cash.session.cashier?.name}</strong></span>
          <span>{t('page.invoicing.input.dateInProcess')}: <strong>{showDate(cash.session.session?.date)}</strong></span>
        </>
      )}
    </div>
  );

  // ---------- Inicio: mesas y mostrador
  if (!c.order) {
    return (
      <div className="caf-root" style={{ paddingBottom: 56 }}>
        {noCash && <Alert color="warning" className="d-flex align-items-center justify-content-between flex-wrap gap-2"><span><i className="bi bi-exclamation-triangle me-2" />{t('page.restaurant.noCash.warning')}</span><Button color="warning" onClick={opening.openOpening}><i className="bi bi-unlock" /> {t('page.pointSales.modal.cashOpening.title')}</Button></Alert>}
        <Row className="mb-3">
          <Colxx xxs="12" md="4">{waiterSelect}</Colxx>
          <Colxx xxs="12" md="8" className="mt-2 mt-md-0">
            {/* Por prioridad de uso: lo que se hace en cada turno a la vista (pedidos nuevos, tickets, reservaciones y la alerta de existencias); lo de uso ocasional va agrupado en "Más". */}
            <div className="d-flex flex-wrap justify-content-md-end gap-2">
              <Button color="secondary" outline className="caf-btn" onClick={tickets.openList}><i className="bi bi-receipt" /> {t('page.restaurant.tickets.title')}</Button>
              <Button color="secondary" outline className="caf-btn" onClick={reservations.openReservations}><i className="bi bi-calendar-check" /> {t('page.restaurant.reservations.title')}</Button>
              {alertsTotal > 0 && <Button color={buttonColor(stockAlerts.alerts.summary)} outline className="caf-btn" onClick={stockAlerts.openAlerts}><i className="bi bi-exclamation-triangle" /> {t('page.restaurant.stockAlerts.title')} ({alertsTotal})</Button>}
              <MoreMenu label={t('page.restaurant.more')} items={[
                { header: t('page.restaurant.more.cash') },
                { icon: 'bi-unlock', text: t('page.pointSales.modal.cashOpening.title'), onClick: opening.openOpening },
                { icon: 'bi-lock', text: t('page.restaurant.close.title'), onClick: closing.openClose },
                { icon: 'bi-piggy-bank', text: t('page.restaurant.tips.title'), onClick: tipsPay.openTips },
                { divider: true },
                { header: t('page.restaurant.more.operation') },
                { icon: 'bi-display', text: t('page.restaurant.kitchen.open'), onClick: () => window.open(`${window.location.pathname}#/restaurant/process/restaurantKitchen`, '_blank') },
                { icon: 'bi-exclamation-triangle', text: t('page.restaurant.stockAlerts.title'), onClick: stockAlerts.openAlerts, hidden: alertsTotal > 0 },
                { icon: 'bi-trash3', text: t('page.restaurant.waste.title'), onClick: waste.openWaste, hidden: !canWaste }
              ]} />
              <Button color="primary" outline className="caf-btn" disabled={c.busy || noCash} onClick={c.openDeliveryForm}><i className="bi bi-truck" /> {t('page.restaurant.delivery.new')}</Button>
              <Button color="primary" className="caf-btn" disabled={c.busy || noCash} onClick={c.openCounter}><i className="bi bi-bag-plus" /> {t('page.restaurant.counter.new')}</Button>
            </div>
          </Colxx>
        </Row>
        <Row>
          <Colxx xxs="12" lg="8">
            {c.zones.length === 0 && <Card><CardBody className="text-muted">{t('page.restaurant.tables.empty')}</CardBody></Card>}
            {c.zones.map((zone) => (
              <Card className="mb-3" key={zone.id}>
                <CardBody>
                  <h5 className="mb-3">{zone.name}</h5>
                  <Row>
                    {zone.tables.map((table) => {
                      const busy = isBusy(table);
                      const slow = busy && minutesSince(table.order.openedAt) >= SLOW_MINUTES;
                      return (
                        <Colxx xxs="6" sm="4" md="3" className="mb-3" key={table.id}>
                          <button type="button" className={`caf-tile ${busy ? (slow ? 'caf-table-slow' : 'caf-table-busy') : 'caf-table-free'}`} disabled={c.busy || noCash} onClick={() => c.openTable(table)}>
                            <strong>{table.name}</strong>
                            {busy ? <span className="caf-price">{money(table.order.total)} · {t('page.restaurant.table.lines', { count: table.order.lines })}</span> : <span className="caf-price text-success">{t('page.restaurant.table.free')}</span>}
                            {table.reservation && <span className="small text-info"><i className="bi bi-calendar-check me-1" />{t('page.restaurant.reservations.tile', { time: table.reservation.time, name: table.reservation.customerName, count: table.reservation.partySize })}</span>}
                          </button>
                        </Colxx>
                      );
                    })}
                  </Row>
                </CardBody>
              </Card>
            ))}
          </Colxx>
          <Colxx xxs="12" lg="4">
            <Card>
              <CardBody>
                <h5 className="mb-3">{t('page.restaurant.counter.title')}</h5>
                {c.counterOrders.length === 0 && <div className="text-muted">{t('page.restaurant.counter.empty')}</div>}
                {c.counterOrders.map((o) => (
                  <button type="button" key={o.id} className="caf-tile mb-2" disabled={c.busy || noCash} onClick={() => c.loadOrder(o.id)}>
                    <strong>{t('page.restaurant.order.turn', { turn: o.turnNo })}{o.customerName ? ` · ${o.customerName}` : ''}</strong>
                    <span className="caf-price">{money(o.total)}</span>
                  </button>
                ))}
              </CardBody>
            </Card>
            <Card className="mt-3">
              <CardBody>
                <h5 className="mb-3"><i className="bi bi-truck me-2" />{t('page.restaurant.delivery.title')}</h5>
                {c.deliveries.length === 0 && <div className="text-muted">{t('page.restaurant.delivery.empty')}</div>}
                {c.deliveries.map((o) => (
                  <div key={o.id} className="border caf-delivery p-2 mb-2">
                    <div className="d-flex justify-content-between"><strong>{t('page.restaurant.order.turn', { turn: o.turnNo })} · {o.customerName}</strong><span>{money(o.total)}</span></div>
                    <div className="small"><i className="bi bi-telephone me-1" />{o.customerPhone}</div>
                    <div className="small text-muted"><i className="bi bi-geo-alt me-1" />{o.deliveryAddress}</div>
                    <div className="d-flex align-items-center justify-content-between mt-2">
                      <Badge color={{ ON_THE_WAY: 'info', DELIVERED: 'success' }[o.deliveryState] || 'warning'}>{t(`page.restaurant.delivery.state.${o.deliveryState}`)}</Badge>
                      <div className="d-flex gap-1">
                        {o.state === 'OPEN' && <Button size="sm" color="secondary" outline disabled={c.busy} onClick={() => c.loadOrder(o.id)}>{t('page.restaurant.delivery.open')}</Button>}
                        {nextDeliveryState(o.deliveryState) && <Button size="sm" color="success" disabled={c.busy} onClick={() => c.advanceDelivery(o)}>{t(`page.restaurant.delivery.action.${nextDeliveryState(o.deliveryState)}`)}</Button>}
                      </div>
                    </div>
                  </div>
                ))}
              </CardBody>
            </Card>
          </Colxx>
        </Row>
        <Modal isOpen={Boolean(c.deliveryForm)} toggle={c.closeDeliveryForm} centered>
          <ModalHeader toggle={c.closeDeliveryForm}>{t('page.restaurant.delivery.new')}</ModalHeader>
          <ModalBody>
            <div className="mb-2">
              <Button color="primary" outline onClick={() => customers.openPicker((customer) => { c.setDeliveryField('customerId', customer.id); c.setDeliveryField('customerName', customer.name.slice(0, 60)); c.setDeliveryField('phone', customer.phone.slice(0, 20)); })}><i className="bi bi-person-lines-fill" /> {t('page.restaurant.customer.find')}</Button>
              {c.deliveryForm?.customerId > 0 && <Button color="link" onClick={() => c.setDeliveryField('customerId', 0)}>{t('page.restaurant.customer.release')}</Button>}
            </div>
            {[['customerName', 'page.restaurant.delivery.name', 60], ['phone', 'page.restaurant.delivery.phone', 20], ['address', 'page.restaurant.delivery.address', 200], ['notes', 'page.restaurant.delivery.notes', 250]].map(([field, label, max]) => (
              <div className="mb-2" key={field}>
                <Input bsSize="lg" value={c.deliveryForm?.[field] ?? ''} disabled={field === 'customerName' && c.deliveryForm?.customerId > 0} maxLength={max} invalid={Boolean(c.deliveryForm?.sendForm && c.deliveryErrors[field])} placeholder={t(label)} inputMode={field === 'phone' ? 'tel' : undefined} onChange={(e) => c.setDeliveryField(field, e.target.value)} />
                {c.deliveryForm?.sendForm && c.deliveryErrors[field] && <div className="text-danger small mt-1">{t(c.deliveryErrors[field])}</div>}
              </div>
            ))}
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" onClick={c.closeDeliveryForm}>{t('page.restaurant.button.cancel')}</Button>
            <Button color="primary" disabled={c.busy} onClick={c.confirmDeliveryForm}>{t('page.restaurant.delivery.create')}</Button>
          </ModalFooter>
        </Modal>
        <ModalRestaurantReservations res={reservations} customers={customers} />
        <ModalRestaurantCustomer customers={customers} />
        <ModalRestaurantPoints points={points} canAdjust={canAdjustPoints} />
        <ModalRestaurantWaste waste={waste} />
        <ModalRestaurantStockAlerts stock={stockAlerts} />
        <ModalRestaurantTickets tickets={tickets} />
        <ModalRestaurantClose close={closing} />
        <ModalRestaurantOpening opening={opening} />
        <ModalRestaurantTips tips={tipsPay} />
        {cashBar}
      </div>
    );
  }

  // ---------- Pedido
  const { order } = c;
  return (
    <div className="caf-root" style={{ paddingBottom: 56 }}>
      <Row className="mb-2 align-items-center">
        <Colxx xxs="12" md="3" className="mb-2 mb-md-0">
          <Button color="secondary" className="caf-btn me-2" onClick={c.leaveOrder}><i className="bi bi-arrow-left" /> {t('page.restaurant.back')}</Button>
          <strong className="fs-4">{title.kind === 'table' ? t('page.restaurant.order.table', { name: title.name }) : t('page.restaurant.order.turn', { turn: title.turn })}</strong>
          {title.kind === 'turn' && <Badge color={title.serviceType === 'DELIVERY' ? 'info' : 'secondary'} className="ms-2"><i className={`bi ${title.serviceType === 'DELIVERY' ? 'bi-truck' : 'bi-bag'}`} /> {t(`page.restaurant.service.${title.serviceType}`)}</Badge>}
        </Colxx>
        <Colxx xxs="12" md="3" className="mb-2 mb-md-0">{waiterSelect}</Colxx>
        <Colxx xxs="12" md="3" className="mb-2 mb-md-0">
          {isIdentified(order) ? (
            <div className="d-flex align-items-center gap-1">
              <span className="form-control form-control-lg d-flex align-items-center text-truncate"><i className="bi bi-person-check me-2" />{order.customerName}</span>
              <Button color="secondary" outline className="caf-btn" title={t('page.restaurant.customer.change')} onClick={() => customers.openPicker((customer) => c.setOrderCustomer(customer.id))}><i className="bi bi-arrow-repeat" /></Button>
              <Button color="secondary" outline className="caf-btn" title={t('page.restaurant.customer.release')} onClick={() => c.setOrderCustomer(0)}><i className="bi bi-x-lg" /></Button>
            </div>
          ) : (
            <div className="d-flex gap-1">
              <Input bsSize="lg" key={order.id} defaultValue={order.customerName} maxLength={MAX_CUSTOMER} placeholder={t('page.restaurant.customer')} onBlur={(e) => { if (e.target.value.trim() !== order.customerName) c.updateHeader({ customerName: e.target.value.trim() }); }} />
              <Button color="primary" outline className="caf-btn" title={t('page.restaurant.customer.find')} onClick={() => customers.openPicker((customer) => c.setOrderCustomer(customer.id), order.customerName)}><i className="bi bi-person-lines-fill" /></Button>
            </div>
          )}
        </Colxx>
        <Colxx xxs="12" md="3" className="d-flex flex-wrap gap-2 justify-content-md-end">
          <MoreMenu label={t('page.restaurant.order.options')} items={[
            { icon: 'bi-arrow-left-right', text: t('page.restaurant.move'), onClick: () => c.setMoveOpen(true), hidden: !(order.tableId > 0) },
            { icon: 'bi-box-arrow-right', text: t('page.restaurant.moveLines'), onClick: c.openMoveLines, disabled: order.lines.length === 0 || c.busy },
            { divider: true },
            { icon: 'bi-x-circle', text: t('page.restaurant.void'), onClick: c.requestVoid, danger: true }
          ]} />
        </Colxx>
      </Row>

      {isIdentified(order) && <CustomerProfileCard customerId={order.customerId} customerName={order.customerName} onPoints={points.openPoints} />}
      {order.serviceType === 'DELIVERY' && (
        <Row className="mb-2">
          <Colxx xxs="12" md="4" className="mb-2 mb-md-0"><Input key={`ph-${order.id}`} defaultValue={order.customerPhone} maxLength={20} placeholder={t('page.restaurant.delivery.phone')} inputMode="tel" onBlur={(e) => { if (e.target.value.trim() !== order.customerPhone) c.updateHeader({ phone: e.target.value.trim() }); }} /></Colxx>
          <Colxx xxs="12" md="8"><Input key={`ad-${order.id}`} defaultValue={order.deliveryAddress} maxLength={200} placeholder={t('page.restaurant.delivery.address')} onBlur={(e) => { if (e.target.value.trim() !== order.deliveryAddress) c.updateHeader({ address: e.target.value.trim() }); }} /></Colxx>
        </Row>
      )}
      <Row>
        <Colxx xxs="12" md="2" className="mb-2">
          <div className="caf-categories">
            {c.menu.favorites.length > 0 && <Button color={c.category === c.FAVORITES ? 'primary' : 'secondary'} outline={c.category !== c.FAVORITES} className="caf-btn" onClick={() => c.setCategory(c.FAVORITES)}><i className="bi bi-star-fill" /> {t('page.restaurant.favorites')}</Button>}
            {c.menu.categories.map((cat) => (
              <Button key={cat.id} className="caf-btn" outline={c.category !== cat.id} style={cat.color ? { borderColor: cat.color, borderWidth: 3, ...(c.category === cat.id ? tile(cat.color) : {}) } : undefined} color={c.category === cat.id ? 'primary' : 'secondary'} onClick={() => c.setCategory(cat.id)}>{cat.name}</Button>
            ))}
          </div>
        </Colxx>
        <Colxx xxs="12" md="6" className="mb-2">
          <div className="caf-grid">
            {c.menu.categories.length === 0 && <div className="text-muted">{t('page.restaurant.menu.empty')}</div>}
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              <Button size="sm" color={c.soldOutMode ? 'warning' : 'secondary'} outline={!c.soldOutMode} onClick={() => c.setSoldOutMode(!c.soldOutMode)}><i className="bi bi-slash-circle" /> {t(c.soldOutMode ? 'page.restaurant.soldOut.exit' : 'page.restaurant.soldOut.mode')}</Button>
              {c.soldOutMode && c.anySoldOut && <Button size="sm" color="secondary" outline disabled={c.busy} onClick={c.resetSoldOut}>{t('page.restaurant.soldOut.reset')}</Button>}
              {c.soldOutMode && <span className="small text-muted">{t('page.restaurant.soldOut.hint')}</span>}
            </div>
            <Row>
              {c.visibleItems.map((item) => (
                <Colxx xxs="6" sm="4" xl="3" className="mb-3" key={item.id}>
                  <button type="button" className={`caf-tile ${item.soldOut ? 'caf-sold-out' : ''}`} style={tile(item.color)} disabled={c.busy || (item.soldOut && !c.soldOutMode)} onClick={() => c.addItem(item)}>
                    {item.soldOut && <Badge color="danger" className="mb-1">{t('page.restaurant.soldOut.badge')}</Badge>}
                    {item.image
                      ? <img className="caf-tile-img" src={`${envs.URL_API}assets/pictures/${item.image}`} alt="" loading="lazy" />
                      : (c.iconOf(item) && <i className={`bi bi-${c.iconOf(item)} caf-tile-icon`} />)}
                    <strong>{item.name}</strong>
                    {item.promo && <Badge color="success" className="mt-1" title={item.promo.name}><i className="bi bi-tag-fill" /> {t('page.restaurant.promo.badge', { percent: item.promo.percent })}</Badge>}
                    <span className="caf-price">{item.promo ? <><s className="text-muted me-1">{money(item.price)}</s><strong>{money(promoPrice(item.price, item.promo.percent))}</strong></> : money(item.price)}{item.groups.length > 0 && <i className="bi bi-sliders ms-1" />}</span>
                  </button>
                </Colxx>
              ))}
            </Row>
          </div>
        </Colxx>
        <Colxx xxs="12" md="4" className="mb-2">
          <Card><CardBody className="caf-ticket">
            <div className="caf-ticket-lines">
              {order.lines.length === 0 && <div className="text-muted p-3">{t('page.restaurant.ticket.empty')}</div>}
              {order.lines.map((line) => (
                <div className="caf-line" key={line.id}>
                  <div className="d-flex justify-content-between" role="button" tabIndex={0} onClick={() => c.editLine(line)} onKeyDown={() => {}}>
                    <strong>{line.name}{line.sent && <Badge color="success" className="ms-2">{t('page.restaurant.line.sent')}</Badge>}</strong>
                    <strong>{money(line.lineTotal)}</strong>
                  </div>
                  {line.options.length > 0 && <div className="small text-muted">{line.options.map((o) => o.name).join(' · ')}</div>}
                  {line.note && <div className="small fst-italic">{line.note}</div>}
                  {line.discountPercent > 0 && <div className="small text-success" title={line.discountReason}><i className="bi bi-tag-fill" /> {isCourtesy(line) ? t('page.restaurant.discount.courtesy') : t('page.restaurant.discount.applied', { percent: line.discountPercent })} · {line.discountReason}</div>}
                  <div className="d-flex align-items-center justify-content-between mt-1">
                    <div className="d-flex align-items-center gap-2">
                      <Button color="light" className="caf-qty-btn" disabled={c.busy} onClick={() => c.changeQty(line, -1)}>−</Button>
                      <strong className="fs-5">{line.qty}</strong>
                      <Button color="light" className="caf-qty-btn" disabled={c.busy || line.sent} onClick={() => c.changeQty(line, 1)}>+</Button>
                    </div>
                    <div className="d-flex gap-1">
                    {canDiscount && <Button color="success" outline className="caf-qty-btn" disabled={c.busy} onClick={() => c.openDiscount(line)} aria-label={t('page.restaurant.discount.title')} title={t('page.restaurant.discount.title')}><i className="bi bi-percent" /></Button>}
                    <Button color="danger" outline className="caf-qty-btn" disabled={c.busy} onClick={() => c.requestRemove(line)} aria-label={t('page.restaurant.line.remove')}><i className="bi bi-trash" /></Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="d-flex justify-content-between align-items-center border-top pt-3 mt-2">
              <span className="fs-5">{t('page.restaurant.total')}</span>
              <span className="caf-total">{money(order.total)}</span>
            </div>
            <div className="d-flex gap-2 mt-2">
              <Button color="warning" className="caf-btn flex-fill" disabled={c.busy || !order.lines.some((l) => !l.sent)} onClick={c.sendComanda}><i className="bi bi-send" /> {t('page.restaurant.comanda.send')}</Button>
              <Button color="secondary" outline className="caf-btn" disabled={c.busy || !order.lines.some((l) => l.sent)} onClick={c.reprintComanda} title={t('page.restaurant.comanda.reprint')}><i className="bi bi-printer" /></Button>
            </div>
            <Button color="success" className="caf-btn mt-2" disabled={order.lines.length === 0 || c.busy} onClick={pay.openPay}><i className="bi bi-cash-coin" /> {t('page.restaurant.pay')}</Button>
          </CardBody></Card>
        </Colxx>
      </Row>

      <ModalRestaurantPay pay={pay} order={order} />
      {/* Cliente y puntos: se piden desde la vista del pedido, así que sus modales también se dibujan aquí (en la vista de mesas ya están). */}
      <ModalRestaurantCustomer customers={customers} />
      <ModalRestaurantPoints points={points} canAdjust={canAdjustPoints} />

      {/* Hoja de modificadores */}
      <Modal isOpen={Boolean(c.sheet)} toggle={c.closeSheet} size="lg" centered scrollable>
        {c.sheet && (
          <>
            <ModalHeader toggle={c.closeSheet}>{c.sheet.item.name} · {money(c.sheet.item.price)}</ModalHeader>
            <ModalBody>
              {c.sheet.item.groups.map((group) => (
                <div className="mb-3" key={group.id}>
                  <div className="mb-1"><strong>{group.name}</strong> <small className="text-muted">{group.required ? t('page.restaurant.sheet.required') : t('page.restaurant.sheet.upTo', { max: group.max })}</small></div>
                  <div className="d-flex flex-wrap">
                    {group.options.map((option) => (
                      <Button key={option.id} className="caf-option" color={c.sheet.selected.includes(option.id) ? 'primary' : 'light'} onClick={() => c.sheetToggle(group.id, option.id)}>
                        {option.name}{option.extra > 0 && <div className="small">+{money(option.extra)}</div>}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
              <div className="d-flex align-items-center gap-3 mb-3">
                <strong>{t('page.restaurant.sheet.qty')}</strong>
                <Button color="light" className="caf-sheet-qty" onClick={() => c.sheetQty(-1)}>−</Button>
                <span className="fs-4">{c.sheet.qty}</span>
                <Button color="light" className="caf-sheet-qty" onClick={() => c.sheetQty(1)}>+</Button>
              </div>
              <Input bsSize="lg" value={c.sheet.note} maxLength={120} placeholder={t('page.restaurant.sheet.note')} onChange={(e) => c.sheetNote(e.target.value)} />
              {c.sheetProblems.length > 0 && (
                <div className="text-danger mt-2">
                  {c.sheetProblems.map((p) => <div key={`${p.groupId}-${p.key}`}>{t(`page.restaurant.sheet.${p.key}`, { group: p.group, value: p.value })}</div>)}
                </div>
              )}
            </ModalBody>
            <ModalFooter>
              <Button color="secondary" className="caf-btn" onClick={c.closeSheet}>{t('page.restaurant.button.cancel')}</Button>
              <Button color="primary" className="caf-btn" disabled={!c.sheetValid || c.busy} onClick={c.confirmSheet}>
                {c.sheet.line ? t('page.restaurant.button.save') : t('page.restaurant.button.add')} · {money(lineTotal({ price: c.sheet.item.price, qty: c.sheet.qty, extras: extrasOf(c.sheet.item.groups, c.sheet.selected) }))}
              </Button>
            </ModalFooter>
          </>
        )}
      </Modal>

      {/* Mover líneas a otro pedido (unir o separar la cuenta) */}
      <Modal isOpen={Boolean(c.moveLines)} toggle={c.closeMoveLines} centered scrollable size="lg">
        <ModalHeader toggle={c.closeMoveLines}>{t('page.restaurant.moveLines.title')}</ModalHeader>
        <ModalBody>
          <Row>
            <Colxx xxs="12" md="6" className="mb-3">
              <strong>{t('page.restaurant.moveLines.lines')}</strong>
              {order.lines.map((line) => (
                <button type="button" key={line.id} className={`caf-tile mb-2 ${c.moveLines?.lineIds.includes(line.id) ? 'caf-table-free' : ''}`} style={{ minHeight: 56, flexDirection: 'row', justifyContent: 'space-between' }} onClick={() => c.toggleMoveLine(line.id)}>
                  <span className="text-start"><i className={`bi ${c.moveLines?.lineIds.includes(line.id) ? 'bi-check-square-fill text-success' : 'bi-square'} me-2`} />{line.qty} x {line.name}</span><span>{money(line.lineTotal)}</span>
                </button>
              ))}
            </Colxx>
            <Colxx xxs="12" md="6" className="mb-3">
              <strong>{t('page.restaurant.moveLines.target')}</strong>
              {c.moveTargets.length === 0 && <div className="text-muted mt-2">{t('page.restaurant.moveLines.none')}</div>}
              {c.moveTargets.map((target) => (
                <button type="button" key={target.id} className={`caf-tile mb-2 ${c.moveLines?.targetId === target.id ? 'caf-table-busy' : ''}`} style={{ minHeight: 56, flexDirection: 'row', justifyContent: 'space-between' }} onClick={() => c.chooseMoveTarget(target.id)}>
                  <span className="text-start">{target.kind === 'DELIVERY' && <i className="bi bi-truck me-2" />}{target.label}</span><span>{money(target.total)}</span>
                </button>
              ))}
            </Colxx>
          </Row>
          <div className="small text-muted">{t('page.restaurant.moveLines.hint')}</div>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={c.closeMoveLines}>{t('page.restaurant.button.cancel')}</Button>
          <Button color="primary" disabled={!c.canMoveSelected || c.busy} onClick={c.confirmMoveLines}>{t('page.restaurant.moveLines.apply')}</Button>
        </ModalFooter>
      </Modal>

      {/* Mover de mesa */}
      <Modal isOpen={c.moveOpen} toggle={() => c.setMoveOpen(false)} centered scrollable>
        <ModalHeader toggle={() => c.setMoveOpen(false)}>{t('page.restaurant.move.title')}</ModalHeader>
        <ModalBody>
          {c.freeTables.length === 0 && <div className="text-muted">{t('page.restaurant.move.none')}</div>}
          <Row>
            {c.freeTables.map((table) => (
              <Colxx xxs="6" md="4" className="mb-3" key={table.id}>
                <button type="button" className="caf-tile caf-table-free" onClick={() => c.moveTo(table.id)}><strong>{table.name}</strong><span className="caf-price">{table.zoneName}</span></button>
              </Colxx>
            ))}
          </Row>
        </ModalBody>
      </Modal>

      {/* Motivo (anular pedido con líneas o cancelar una línea enviada) */}
      <Modal isOpen={Boolean(c.discount)} toggle={c.closeDiscount} centered>
        <ModalHeader toggle={c.closeDiscount}>{t('page.restaurant.discount.title')}{c.discount ? `: ${c.discount.line.name}` : ''}</ModalHeader>
        <ModalBody>
          <div className="d-flex flex-wrap gap-2 mb-3">
            {DISCOUNT_QUICK.map((percent) => <Button key={percent} color="secondary" outline={Number(c.discount?.percent) !== percent} onClick={() => c.setDiscountField('percent', String(percent))}>{percent === 100 ? t('page.restaurant.discount.courtesy') : `${percent}%`}</Button>)}
          </div>
          <Input bsSize="lg" inputMode="decimal" className="mb-2" value={c.discount?.percent ?? ''} invalid={Boolean(c.discount?.sendForm && c.discountError === 'page.restaurant.discount.error.percent')} placeholder={t('page.restaurant.discount.percent')} onChange={(e) => c.setDiscountField('percent', e.target.value)} />
          <Input bsSize="lg" value={c.discount?.reason ?? ''} maxLength={120} invalid={Boolean(c.discount?.sendForm && c.discountError === 'page.restaurant.discount.error.reason')} placeholder={t('page.restaurant.discount.reason')} onChange={(e) => c.setDiscountField('reason', e.target.value)} />
          {c.discount?.sendForm && c.discountError && <div className="text-danger mt-2">{t(c.discountError)}</div>}
        </ModalBody>
        <ModalFooter>
          {c.discount?.line.discountPercent > 0 && <Button color="danger" outline className="me-auto" disabled={c.busy} onClick={c.removeDiscount}>{t('page.restaurant.discount.remove')}</Button>}
          <Button color="secondary" onClick={c.closeDiscount}>{t('page.restaurant.button.cancel')}</Button>
          <Button color="primary" disabled={c.busy} onClick={c.confirmDiscount}>{t('page.restaurant.button.accept')}</Button>
        </ModalFooter>
      </Modal>

      <Modal isOpen={Boolean(c.reasonDialog)} toggle={c.cancelReason} centered>
        <ModalHeader toggle={c.cancelReason}>{t(c.reasonDialog?.kind === 'line' ? 'page.restaurant.reason.titleLine' : 'page.restaurant.reason.titleVoid')}</ModalHeader>
        <ModalBody>
          <Input bsSize="lg" value={c.reason} maxLength={120} placeholder={t('page.restaurant.reason.label')} invalid={c.sendReason && c.reason.trim().length < 3} onChange={(e) => c.setReason(e.target.value)} />
          {c.sendReason && c.reason.trim().length < 3 && <div className="text-danger mt-2">{t('page.restaurant.reason.error')}</div>}
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" className="caf-btn" onClick={c.cancelReason}>{t('page.restaurant.button.cancel')}</Button>
          <Button color="danger" className="caf-btn" onClick={c.confirmReason}>{t('page.restaurant.button.accept')}</Button>
        </ModalFooter>
      </Modal>
      {cashBar}
    </div>
  );
};

export default Restaurant;
