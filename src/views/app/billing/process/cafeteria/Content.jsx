import { useIntl } from 'react-intl';
import { Badge, Button, Card, CardBody, Input, Modal, ModalBody, ModalFooter, ModalHeader, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { formatNumber } from '@Helpers/Utils';
import { useCafeteria } from './useCafeteria';
import { useCafeteriaPay } from './useCafeteriaPay';
import { useCafeteriaTickets } from './useCafeteriaTickets';
import ModalCafeteriaPay from './ModalCafeteriaPay';
import ModalCafeteriaTickets from './ModalCafeteriaTickets';
import { useCafeteriaClose } from './useCafeteriaClose';
import { useCafeteriaTips } from './useCafeteriaTips';
import ModalCafeteriaClose from './ModalCafeteriaClose';
import ModalCafeteriaTips from './ModalCafeteriaTips';
import { MAX_CUSTOMER, contrastText, extrasOf, isBusy, lineTotal, minutesSince, orderTitle } from './cafeteriaRules';
import envs from '@Helpers/envs';
import './cafeteria.css';

const SLOW_MINUTES = 45;

// POS de cafetería (SPEC ERP-CRM-22, entrega 1): mesas por zona, mostrador con turno, menú táctil con favoritos y modificadores, y el pedido siempre visible.
// Un solo `useIntl` por componente: los textos nunca se piden dentro de condiciones.
const Cafeteria = ({ setLoading }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const c = useCafeteria({ setLoading });
  const pay = useCafeteriaPay({ order: c.order, onPaid: c.finishPaid });
  const tickets = useCafeteriaTickets();
  const closing = useCafeteriaClose();
  const tipsPay = useCafeteriaTips();
  const money = (value) => formatNumber(Number(value) || 0);
  const tile = (color) => (color ? { backgroundColor: color, color: contrastText(color) } : {});
  const title = orderTitle(c.order, c.zones);

  const waiterSelect = (
    <Input type="select" bsSize="lg" value={c.order ? c.order.waiterId : c.waiterId} onChange={(e) => c.changeWaiter(e.target.value)} aria-label={t('page.cafeteria.waiter')}>
      <option value={0}>{t('page.cafeteria.waiter.none')}</option>
      {c.waiters.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
    </Input>
  );

  // ---------- Inicio: mesas y mostrador
  if (!c.order) {
    return (
      <div className="caf-root">
        <Row className="mb-3">
          <Colxx xxs="12" md="4">{waiterSelect}</Colxx>
          <Colxx xxs="12" md="8" className="text-end mt-2 mt-md-0">
            <Button color="secondary" outline className="caf-btn me-2" onClick={() => window.open(`${window.location.pathname}#/billing/process/cafeteriaKitchen`, '_blank')}><i className="bi bi-display" /> {t('page.cafeteria.kitchen.open')}</Button>
            <Button color="secondary" outline className="caf-btn me-2" onClick={closing.openClose}><i className="bi bi-lock" /> {t('page.cafeteria.close.title')}</Button>
            <Button color="secondary" outline className="caf-btn me-2" onClick={tipsPay.openTips}><i className="bi bi-piggy-bank" /> {t('page.cafeteria.tips.title')}</Button>
            <Button color="secondary" outline className="caf-btn me-2" onClick={tickets.openList}><i className="bi bi-receipt" /> {t('page.cafeteria.tickets.title')}</Button>
            <Button color="primary" className="caf-btn" disabled={c.busy} onClick={c.openCounter}><i className="bi bi-bag-plus" /> {t('page.cafeteria.counter.new')}</Button>
          </Colxx>
        </Row>
        <Row>
          <Colxx xxs="12" lg="8">
            {c.zones.length === 0 && <Card><CardBody className="text-muted">{t('page.cafeteria.tables.empty')}</CardBody></Card>}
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
                          <button type="button" className={`caf-tile ${busy ? (slow ? 'caf-table-slow' : 'caf-table-busy') : 'caf-table-free'}`} disabled={c.busy} onClick={() => c.openTable(table)}>
                            <strong>{table.name}</strong>
                            {busy ? <span className="caf-price">{money(table.order.total)} · {t('page.cafeteria.table.lines', { count: table.order.lines })}</span> : <span className="caf-price text-success">{t('page.cafeteria.table.free')}</span>}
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
                <h5 className="mb-3">{t('page.cafeteria.counter.title')}</h5>
                {c.counterOrders.length === 0 && <div className="text-muted">{t('page.cafeteria.counter.empty')}</div>}
                {c.counterOrders.map((o) => (
                  <button type="button" key={o.id} className="caf-tile mb-2" disabled={c.busy} onClick={() => c.loadOrder(o.id)}>
                    <strong>{t('page.cafeteria.order.turn', { turn: o.turnNo })}{o.customerName ? ` · ${o.customerName}` : ''}</strong>
                    <span className="caf-price">{money(o.total)}</span>
                  </button>
                ))}
              </CardBody>
            </Card>
          </Colxx>
        </Row>
        <ModalCafeteriaTickets tickets={tickets} />
        <ModalCafeteriaClose close={closing} />
        <ModalCafeteriaTips tips={tipsPay} />
      </div>
    );
  }

  // ---------- Pedido
  const { order } = c;
  return (
    <div className="caf-root">
      <Row className="mb-2 align-items-center">
        <Colxx xxs="12" md="3" className="mb-2 mb-md-0">
          <Button color="secondary" className="caf-btn me-2" onClick={c.leaveOrder}><i className="bi bi-arrow-left" /> {t('page.cafeteria.back')}</Button>
          <strong className="fs-4">{title.kind === 'table' ? t('page.cafeteria.order.table', { name: title.name }) : t('page.cafeteria.order.turn', { turn: title.turn })}</strong>
        </Colxx>
        <Colxx xxs="12" md="3" className="mb-2 mb-md-0">{waiterSelect}</Colxx>
        <Colxx xxs="12" md="3" className="mb-2 mb-md-0">
          <Input bsSize="lg" key={order.id} defaultValue={order.customerName} maxLength={MAX_CUSTOMER} placeholder={t('page.cafeteria.customer')} onBlur={(e) => { if (e.target.value.trim() !== order.customerName) c.updateHeader({ customerName: e.target.value.trim() }); }} />
        </Colxx>
        <Colxx xxs="12" md="3" className="d-flex flex-wrap gap-2 justify-content-md-end">
          {order.tableId > 0 && <Button color="info" className="caf-btn" onClick={() => c.setMoveOpen(true)}><i className="bi bi-arrow-left-right" /> {t('page.cafeteria.move')}</Button>}
          <Button color="danger" outline className="caf-btn" onClick={c.requestVoid}><i className="bi bi-x-circle" /> {t('page.cafeteria.void')}</Button>
        </Colxx>
      </Row>

      <Row>
        <Colxx xxs="12" md="2" className="mb-2">
          <div className="caf-categories">
            {c.menu.favorites.length > 0 && <Button color={c.category === c.FAVORITES ? 'primary' : 'secondary'} outline={c.category !== c.FAVORITES} className="caf-btn" onClick={() => c.setCategory(c.FAVORITES)}><i className="bi bi-star-fill" /> {t('page.cafeteria.favorites')}</Button>}
            {c.menu.categories.map((cat) => (
              <Button key={cat.id} className="caf-btn" outline={c.category !== cat.id} style={cat.color ? { borderColor: cat.color, borderWidth: 3, ...(c.category === cat.id ? tile(cat.color) : {}) } : undefined} color={c.category === cat.id ? 'primary' : 'secondary'} onClick={() => c.setCategory(cat.id)}>{cat.name}</Button>
            ))}
          </div>
        </Colxx>
        <Colxx xxs="12" md="6" className="mb-2">
          <div className="caf-grid">
            {c.menu.categories.length === 0 && <div className="text-muted">{t('page.cafeteria.menu.empty')}</div>}
            <Row>
              {c.visibleItems.map((item) => (
                <Colxx xxs="6" sm="4" xl="3" className="mb-3" key={item.id}>
                  <button type="button" className="caf-tile" style={tile(item.color)} disabled={c.busy} onClick={() => c.addItem(item)}>
                    {item.image
                      ? <img className="caf-tile-img" src={`${envs.URL_API}assets/pictures/${item.image}`} alt="" loading="lazy" />
                      : (c.iconOf(item) && <i className={`bi bi-${c.iconOf(item)} caf-tile-icon`} />)}
                    <strong>{item.name}</strong>
                    <span className="caf-price">{money(item.price)}{item.groups.length > 0 && <i className="bi bi-sliders ms-1" />}</span>
                  </button>
                </Colxx>
              ))}
            </Row>
          </div>
        </Colxx>
        <Colxx xxs="12" md="4" className="mb-2">
          <Card><CardBody className="caf-ticket">
            <div className="caf-ticket-lines">
              {order.lines.length === 0 && <div className="text-muted p-3">{t('page.cafeteria.ticket.empty')}</div>}
              {order.lines.map((line) => (
                <div className="caf-line" key={line.id}>
                  <div className="d-flex justify-content-between" role="button" tabIndex={0} onClick={() => c.editLine(line)} onKeyDown={() => {}}>
                    <strong>{line.name}{line.sent && <Badge color="success" className="ms-2">{t('page.cafeteria.line.sent')}</Badge>}</strong>
                    <strong>{money(line.lineTotal)}</strong>
                  </div>
                  {line.options.length > 0 && <div className="small text-muted">{line.options.map((o) => o.name).join(' · ')}</div>}
                  {line.note && <div className="small fst-italic">{line.note}</div>}
                  <div className="d-flex align-items-center justify-content-between mt-1">
                    <div className="d-flex align-items-center gap-2">
                      <Button color="light" className="caf-qty-btn" disabled={c.busy} onClick={() => c.changeQty(line, -1)}>−</Button>
                      <strong className="fs-5">{line.qty}</strong>
                      <Button color="light" className="caf-qty-btn" disabled={c.busy || line.sent} onClick={() => c.changeQty(line, 1)}>+</Button>
                    </div>
                    <Button color="danger" outline className="caf-qty-btn" disabled={c.busy} onClick={() => c.requestRemove(line)} aria-label={t('page.cafeteria.line.remove')}><i className="bi bi-trash" /></Button>
                  </div>
                </div>
              ))}
            </div>
            <div className="d-flex justify-content-between align-items-center border-top pt-3 mt-2">
              <span className="fs-5">{t('page.cafeteria.total')}</span>
              <span className="caf-total">{money(order.total)}</span>
            </div>
            <div className="d-flex gap-2 mt-2">
              <Button color="warning" className="caf-btn flex-fill" disabled={c.busy || !order.lines.some((l) => !l.sent)} onClick={c.sendComanda}><i className="bi bi-send" /> {t('page.cafeteria.comanda.send')}</Button>
              <Button color="secondary" outline className="caf-btn" disabled={c.busy || !order.lines.some((l) => l.sent)} onClick={c.reprintComanda} title={t('page.cafeteria.comanda.reprint')}><i className="bi bi-printer" /></Button>
            </div>
            <Button color="success" className="caf-btn mt-2" disabled={order.lines.length === 0 || c.busy} onClick={pay.openPay}><i className="bi bi-cash-coin" /> {t('page.cafeteria.pay')}</Button>
          </CardBody></Card>
        </Colxx>
      </Row>

      <ModalCafeteriaPay pay={pay} order={order} />

      {/* Hoja de modificadores */}
      <Modal isOpen={Boolean(c.sheet)} toggle={c.closeSheet} size="lg" centered scrollable>
        {c.sheet && (
          <>
            <ModalHeader toggle={c.closeSheet}>{c.sheet.item.name} · {money(c.sheet.item.price)}</ModalHeader>
            <ModalBody>
              {c.sheet.item.groups.map((group) => (
                <div className="mb-3" key={group.id}>
                  <div className="mb-1"><strong>{group.name}</strong> <small className="text-muted">{group.required ? t('page.cafeteria.sheet.required') : t('page.cafeteria.sheet.upTo', { max: group.max })}</small></div>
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
                <strong>{t('page.cafeteria.sheet.qty')}</strong>
                <Button color="light" className="caf-sheet-qty" onClick={() => c.sheetQty(-1)}>−</Button>
                <span className="fs-4">{c.sheet.qty}</span>
                <Button color="light" className="caf-sheet-qty" onClick={() => c.sheetQty(1)}>+</Button>
              </div>
              <Input bsSize="lg" value={c.sheet.note} maxLength={120} placeholder={t('page.cafeteria.sheet.note')} onChange={(e) => c.sheetNote(e.target.value)} />
              {c.sheetProblems.length > 0 && (
                <div className="text-danger mt-2">
                  {c.sheetProblems.map((p) => <div key={`${p.groupId}-${p.key}`}>{t(`page.cafeteria.sheet.${p.key}`, { group: p.group, value: p.value })}</div>)}
                </div>
              )}
            </ModalBody>
            <ModalFooter>
              <Button color="secondary" className="caf-btn" onClick={c.closeSheet}>{t('page.cafeteria.button.cancel')}</Button>
              <Button color="primary" className="caf-btn" disabled={!c.sheetValid || c.busy} onClick={c.confirmSheet}>
                {c.sheet.line ? t('page.cafeteria.button.save') : t('page.cafeteria.button.add')} · {money(lineTotal({ price: c.sheet.item.price, qty: c.sheet.qty, extras: extrasOf(c.sheet.item.groups, c.sheet.selected) }))}
              </Button>
            </ModalFooter>
          </>
        )}
      </Modal>

      {/* Mover de mesa */}
      <Modal isOpen={c.moveOpen} toggle={() => c.setMoveOpen(false)} centered scrollable>
        <ModalHeader toggle={() => c.setMoveOpen(false)}>{t('page.cafeteria.move.title')}</ModalHeader>
        <ModalBody>
          {c.freeTables.length === 0 && <div className="text-muted">{t('page.cafeteria.move.none')}</div>}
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
      <Modal isOpen={Boolean(c.reasonDialog)} toggle={c.cancelReason} centered>
        <ModalHeader toggle={c.cancelReason}>{t(c.reasonDialog?.kind === 'line' ? 'page.cafeteria.reason.titleLine' : 'page.cafeteria.reason.titleVoid')}</ModalHeader>
        <ModalBody>
          <Input bsSize="lg" value={c.reason} maxLength={120} placeholder={t('page.cafeteria.reason.label')} invalid={c.sendReason && c.reason.trim().length < 3} onChange={(e) => c.setReason(e.target.value)} />
          {c.sendReason && c.reason.trim().length < 3 && <div className="text-danger mt-2">{t('page.cafeteria.reason.error')}</div>}
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" className="caf-btn" onClick={c.cancelReason}>{t('page.cafeteria.button.cancel')}</Button>
          <Button color="danger" className="caf-btn" onClick={c.confirmReason}>{t('page.cafeteria.button.accept')}</Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};

export default Cafeteria;
