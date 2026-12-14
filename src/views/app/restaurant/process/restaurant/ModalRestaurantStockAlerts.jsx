import { useIntl } from 'react-intl';
import { Alert, Badge, Button, Modal, ModalBody, ModalFooter, ModalHeader, Table } from 'reactstrap';
import { formatNumber } from '@Helpers/Utils';
import { LEVELS, daysText, levelColor, levelKey } from './restaurantStockAlertRules';

// Existencias bajas de lo que usa el restaurante. Un solo `useIntl`: los textos nunca se piden dentro de condiciones.
const ModalRestaurantStockAlerts = ({ stock }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const num = (v) => formatNumber(Number(v) || 0);
  const { alerts } = stock;
  const counts = { OUT: alerts.summary.out, LOW: alerts.summary.low, SOON: alerts.summary.soon };

  return (
    <Modal isOpen={stock.open} toggle={stock.close} size="xl" centered scrollable>
      <ModalHeader toggle={stock.close}>{t('page.restaurant.stockAlerts.title')}</ModalHeader>
      <ModalBody>
        <div className="d-flex flex-wrap gap-2 mb-3">
          <Button color="secondary" outline active={stock.level === null} onClick={() => stock.setLevel(null)}>{t('page.restaurant.stockAlerts.all')} ({alerts.summary.total})</Button>
          {LEVELS.map((level) => (
            <Button key={level} color={levelColor(level)} outline active={stock.level === level} onClick={() => stock.setLevel(level)}>{t(levelKey(level))} ({counts[level]})</Button>
          ))}
        </div>
        {alerts.coverageDays > 0
          ? <div className="text-muted small mb-2">{t('page.restaurant.stockAlerts.note', { days: alerts.coverageDays, window: alerts.windowDays })}</div>
          : <div className="text-muted small mb-2">{t('page.restaurant.stockAlerts.noteOff')}</div>}
        {stock.rows.length === 0 ? <Alert color="success">{t('page.restaurant.stockAlerts.empty')}</Alert> : (
          <Table size="sm" hover responsive>
            <thead><tr>
              <th>{t('page.restaurant.stockAlerts.product')}</th><th>{t('page.restaurant.stockAlerts.store')}</th>
              <th className="text-end">{t('page.restaurant.stockAlerts.stock')}</th><th className="text-end">{t('page.restaurant.stockAlerts.min')}</th>
              <th className="text-end">{t('page.restaurant.stockAlerts.daily')}</th><th className="text-end">{t('page.restaurant.stockAlerts.days')}</th><th>{t('page.restaurant.stockAlerts.status')}</th>
            </tr></thead>
            <tbody>
              {stock.rows.map((row) => (
                <tr key={`${row.storeId}-${row.productCode}`}>
                  <td>{row.name}<div className="small text-muted">{row.productCode}</div></td><td>{row.storeName}</td>
                  <td className="text-end">{num(row.stock)}</td><td className="text-end">{row.min > 0 ? num(row.min) : '-'}</td>
                  <td className="text-end">{row.avgDaily > 0 ? num(row.avgDaily) : '-'}</td><td className="text-end">{daysText(row.daysLeft) || '-'}</td>
                  <td><Badge color={levelColor(row.level)}>{t(levelKey(row.level))}</Badge></td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </ModalBody>
      <ModalFooter>
        <Button color="secondary" outline onClick={stock.reload}><i className="bi bi-arrow-clockwise" /> {t('page.restaurant.stockAlerts.refresh')}</Button>
        <Button color="secondary" onClick={stock.close}>{t('page.restaurant.reservations.close')}</Button>
      </ModalFooter>
    </Modal>
  );
};

export default ModalRestaurantStockAlerts;
