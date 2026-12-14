import { useIntl } from 'react-intl';
import { Alert, Badge, Button, FormGroup, Input, Label, Modal, ModalBody, ModalFooter, ModalHeader, Table } from 'reactstrap';
import { formatNumber } from '@Helpers/Utils';
import { showDate } from '@Helpers/companyDate';
import { kindKey } from './restaurantLoyaltyRules';

// Puntos del cliente: saldo, lo que vence pronto, movimientos y ajuste manual (solo con el privilegio). Un solo `useIntl`.
const ModalRestaurantPoints = ({ points, canAdjust }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const money = (v) => formatNumber(Number(v) || 0);
  const s = points.summary;
  const f = points.adjust;
  const invalid = (key) => Boolean(f?.sendForm && points.errors[key]);
  const err = (key) => f?.sendForm && points.errors[key] && <div className="text-danger small mt-1">{t(points.errors[key])}</div>;

  return (
    <Modal isOpen={points.open} toggle={points.close} size="lg" centered scrollable>
      <ModalHeader toggle={points.close}>{t('page.restaurant.points.title', { name: points.customer.name })}</ModalHeader>
      <ModalBody>
        {!s && <div className="text-muted">...</div>}
        {s && !s.enabled && <Alert color="warning">{t('page.restaurant.points.disabled')}</Alert>}
        {s && (
          <>
            <div className="d-flex flex-wrap gap-4 mb-3">
              <div><div className="text-muted small">{t('page.restaurant.points.balance')}</div><div className="fs-3"><strong>{s.balance}</strong> <span className="fs-6 text-muted">≈ {money(s.balanceValue)}</span></div></div>
              <div><div className="text-muted small">{t('page.restaurant.points.expiring')}</div><div className="fs-3">{s.expiring30}</div></div>
            </div>
            {f ? (
              <div className="mb-3">
                <FormGroup><Label>{t('page.restaurant.points.adjustPoints')}</Label>
                  <Input bsSize="lg" inputMode="numeric" invalid={invalid('points')} value={f.points} placeholder="+20 / -5" onChange={(e) => points.setField('points', e.target.value)} />{err('points')}</FormGroup>
                <FormGroup><Label>{t('page.restaurant.points.adjustNote')}</Label>
                  <Input bsSize="lg" maxLength={120} invalid={invalid('note')} value={f.note} onChange={(e) => points.setField('note', e.target.value)} />{err('note')}</FormGroup>
                <Button color="primary" disabled={points.busy} onClick={points.saveAdjust}>{t('page.restaurant.points.adjustSave')}</Button>{' '}
                <Button color="secondary" outline onClick={points.cancelAdjust}>{t('page.restaurant.button.cancel')}</Button>
              </div>
            ) : (canAdjust && <Button color="primary" outline className="mb-3" onClick={points.startAdjust}><i className="bi bi-pencil-square" /> {t('page.restaurant.points.adjust')}</Button>)}
            <Table size="sm" responsive>
              <thead><tr><th>{t('page.restaurant.points.date')}</th><th>{t('page.restaurant.points.movement')}</th><th className="text-end">{t('page.restaurant.points.points')}</th><th>{t('page.restaurant.points.expires')}</th><th>{t('page.restaurant.points.note')}</th></tr></thead>
              <tbody>
                {s.movements.map((m) => (
                  <tr key={m.id}><td>{showDate(m.date)}</td><td><Badge color={m.points >= 0 ? 'success' : 'secondary'}>{t(kindKey(m.kind))}</Badge></td><td className="text-end">{m.points > 0 ? `+${m.points}` : m.points}</td><td>{showDate(m.expiresAt) || '-'}</td><td>{m.note}</td></tr>
                ))}
                {s.movements.length === 0 && <tr><td colSpan={5} className="text-muted">{t('page.restaurant.points.empty')}</td></tr>}
              </tbody>
            </Table>
          </>
        )}
      </ModalBody>
      <ModalFooter><Button color="secondary" onClick={points.close}>{t('page.restaurant.reservations.close')}</Button></ModalFooter>
    </Modal>
  );
};

export default ModalRestaurantPoints;
