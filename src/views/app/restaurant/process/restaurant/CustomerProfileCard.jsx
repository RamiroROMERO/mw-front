import { useIntl } from 'react-intl';
import { Badge } from 'reactstrap';
import { formatNumber } from '@Helpers/Utils';
import { sinceLabel, statusColor, statusKey } from './restaurantCustomerRules';
import { useRestaurantCustomerProfile } from './useRestaurantCustomerProfile';

// Resumen del cliente identificado, para que el mesero lo reconozca: estado, visitas, ticket promedio, última visita y favoritos. Un solo `useIntl`.
const CustomerProfileCard = ({ customerId, customerName, onPoints }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const profile = useRestaurantCustomerProfile(customerId);
  if (!profile) return null;
  const since = sinceLabel(profile.daysSinceLast);
  return (
    <div className="d-flex flex-wrap align-items-center gap-3 mb-2 px-2 py-1 border rounded small">
      <Badge color={statusColor(profile.status)}>{t(statusKey(profile.status))}</Badge>
      {profile.points.enabled && (
        <span><i className="bi bi-stars me-1" />{t('page.restaurant.profile.points', { count: profile.points.balance })}
          {profile.points.expiring30 > 0 && <span className="text-warning ms-1">({t('page.restaurant.profile.expiring', { count: profile.points.expiring30 })})</span>}
          <button type="button" className="btn btn-link btn-sm py-0" onClick={() => onPoints({ id: Number(customerId), name: customerName })}>{t('page.restaurant.profile.pointsLink')}</button>
        </span>
      )}
      {profile.visits > 0 ? (
        <>
          <span><i className="bi bi-bag-check me-1" />{t('page.restaurant.profile.visits', { count: profile.visits })}</span>
          <span><i className="bi bi-receipt me-1" />{t('page.restaurant.profile.avg', { amount: formatNumber(profile.avgOrder) })}</span>
          <span><i className="bi bi-calendar-event me-1" />{t('page.restaurant.profile.last')}: {since ? t(since.id, since.values) : profile.lastVisit}</span>
          {profile.favorites.length > 0 && <span><i className="bi bi-heart me-1" />{profile.favorites.slice(0, 3).map((f) => f.name).join(', ')}</span>}
        </>
      ) : <span className="text-muted">{t('page.restaurant.profile.noVisits')}</span>}
    </div>
  );
};

export default CustomerProfileCard;
