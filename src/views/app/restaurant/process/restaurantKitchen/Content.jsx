import { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { Alert, Badge, Button, Card, CardBody } from 'reactstrap';
import useKitchen from './useKitchen';
import { formatWait, orderReady, waitTone } from './restaurantKitchenRules';

const STATE_COLOR = { NEW: 'secondary', READY: 'success', DONE: 'dark' };

// Pantalla de barra (KDS) del restaurante (SPEC ERP-CRM-22, entrega 3): tarjetas por pedido con el tiempo de espera; tocar una línea la marca lista y luego despachada. Un solo `useIntl`.
const RestaurantKitchen = () => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const k = useKitchen();
  const [tick, setTick] = useState(0);
  useEffect(() => { const timer = setInterval(() => setTick((n) => n + 1), 1000); return () => clearInterval(timer); }, []);

  return (
    <div className="caf-root">
      <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
        <h4 className="mb-0 me-3">{t('page.restaurant.kitchen.title')}</h4>
        <Button color={k.stationId === 0 ? 'primary' : 'secondary'} outline={k.stationId !== 0} className="caf-btn" onClick={() => k.setStationId(0)}>{t('page.restaurant.kitchen.all')}</Button>
        {k.stations.map((s) => <Button key={s.id} color={k.stationId === s.id ? 'primary' : 'secondary'} outline={k.stationId !== s.id} className="caf-btn" onClick={() => k.setStationId(s.id)}>{s.name}</Button>)}
      </div>
      {k.error && <Alert color="danger">{t('page.restaurant.kitchen.error')}</Alert>}
      {!k.error && k.orders.length === 0 && <div className="text-muted fs-4 mt-5 text-center">{t('page.restaurant.kitchen.empty')}</div>}
      <div className="d-flex flex-wrap gap-3 align-items-start">
        {k.orders.map((order) => {
          const seconds = order.elapsedSeconds + (tick % 4);
          const tone = waitTone(seconds);
          return (
            <Card key={order.orderId} className={`border border-3 border-${tone}`} style={{ width: 320 }}>
              <div className={`bg-${tone} text-white px-3 py-2 d-flex justify-content-between align-items-center`}>
                <strong className="fs-4">{order.ref}{order.serviceType === 'DELIVERY' && <Badge color="light" className="ms-2 text-dark"><i className="bi bi-truck" /> {t('page.restaurant.service.DELIVERY')}</Badge>}{order.serviceType === 'TAKEOUT' && <Badge color="light" className="ms-2 text-dark"><i className="bi bi-bag" /> {t('page.restaurant.service.TAKEOUT')}</Badge>}</strong>
                <span className="fs-5">{formatWait(seconds)}</span>
              </div>
              <CardBody>
                {(order.customerName || order.waiterName) && <div className="small text-muted mb-2">{[order.customerName, order.waiterName].filter(Boolean).join(' - ')}</div>}
                {order.lines.map((line) => (
                  <button type="button" key={line.id} className={`caf-tile mb-2 w-100 text-start ${line.cancelled ? 'bg-light' : ''}`} style={{ minHeight: 64, alignItems: 'flex-start', opacity: line.prepState === 'READY' ? 0.65 : 1 }} onClick={() => k.advance(line)}>
                    <div className="d-flex justify-content-between w-100">
                      <strong className={`fs-5 ${line.cancelled ? 'text-decoration-line-through text-danger' : ''}`}>{line.qty} x {line.name}</strong>
                      <Badge color={line.cancelled ? 'danger' : STATE_COLOR[line.prepState]}>{line.cancelled ? t('page.restaurant.kitchen.cancelled') : t(`page.restaurant.kitchen.state.${line.prepState}`)}</Badge>
                    </div>
                    {line.options.length > 0 && <div className="small">{line.options.join(' · ')}</div>}
                    {line.note && <div className="small fst-italic">{line.note}</div>}
                  </button>
                ))}
                <Button color="success" className="caf-btn w-100" disabled={!orderReady(order)} onClick={() => k.dispatchOrder(order)}><i className="bi bi-check2-all" /> {t('page.restaurant.kitchen.dispatch')}</Button>
              </CardBody>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default RestaurantKitchen;
