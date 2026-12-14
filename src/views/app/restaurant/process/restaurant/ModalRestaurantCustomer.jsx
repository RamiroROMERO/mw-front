import { useIntl } from 'react-intl';
import { Button, FormGroup, Input, Label, Modal, ModalBody, ModalFooter, ModalHeader } from 'reactstrap';
import { canSearch, customerLabel } from './restaurantCustomerRules';

// Selector de cliente: búsqueda y alta rápida. Un solo `useIntl`: los textos nunca se piden dentro de condiciones.
const ModalRestaurantCustomer = ({ customers }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const f = customers.form;
  const invalid = (key) => Boolean(f?.sendForm && customers.errors[key]);
  const err = (key) => f?.sendForm && customers.errors[key] && <div className="text-danger small mt-1">{t(customers.errors[key])}</div>;

  return (
    <Modal isOpen={customers.open} toggle={customers.close} size="lg" centered scrollable>
      <ModalHeader toggle={customers.close}>{t(f ? 'page.restaurant.customer.newTitle' : 'page.restaurant.customer.title')}</ModalHeader>
      <ModalBody>
        {f ? (
          <div className="row">
            <div className="col-md-12"><FormGroup><Label>{t('page.restaurant.customer.name')}</Label>
              <Input bsSize="lg" maxLength={120} invalid={invalid('name')} value={f.name} onChange={(e) => customers.setField('name', e.target.value)} />{err('name')}</FormGroup></div>
            <div className="col-md-6"><FormGroup><Label>{t('page.restaurant.customer.phone')}</Label>
              <Input bsSize="lg" inputMode="tel" maxLength={20} invalid={invalid('phone')} value={f.phone} onChange={(e) => customers.setField('phone', e.target.value)} />{err('phone')}</FormGroup></div>
            <div className="col-md-6"><FormGroup><Label>{t('page.restaurant.customer.dni')}</Label>
              <Input bsSize="lg" maxLength={20} invalid={invalid('dni')} value={f.dni} onChange={(e) => customers.setField('dni', e.target.value)} />{err('dni')}</FormGroup></div>
            <div className="col-md-12"><FormGroup><Label>{t('page.restaurant.customer.type')}</Label>
              <Input type="select" bsSize="lg" invalid={invalid('customerTypeId')} value={f.customerTypeId} onChange={(e) => customers.setField('customerTypeId', Number(e.target.value))}>
                <option value={0}>{t('page.restaurant.reservations.select')}</option>
                {customers.types.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}
              </Input>{err('customerTypeId')}</FormGroup></div>
          </div>
        ) : (
          <>
            <Input bsSize="lg" autoFocus value={customers.search} placeholder={t('page.restaurant.customer.searchPlaceholder')} onChange={(e) => customers.setSearch(e.target.value)} />
            <div className="mt-3" style={{ maxHeight: 360, overflowY: 'auto' }}>
              {customers.results.map((customer) => (
                <button type="button" key={customer.id} className="caf-tile mb-2" style={{ minHeight: 56, flexDirection: 'row', justifyContent: 'space-between' }} onClick={() => customers.choose(customer)}>
                  <span className="text-start">{customerLabel(customer)}</span><span className="small text-muted">{customer.dni}</span>
                </button>
              ))}
              {canSearch(customers.search) && !customers.searching && customers.results.length === 0 && <div className="text-muted">{t('page.restaurant.customer.noResults')}</div>}
              {!canSearch(customers.search) && <div className="text-muted small">{t('page.restaurant.customer.hint')}</div>}
            </div>
          </>
        )}
      </ModalBody>
      <ModalFooter>
        {f ? (
          <>
            <Button color="secondary" onClick={customers.cancelNew}>{t('page.restaurant.customer.back')}</Button>
            <Button color="primary" disabled={customers.busy} onClick={customers.saveNew}>{t('page.restaurant.customer.save')}</Button>
          </>
        ) : (
          <>
            <Button color="primary" outline onClick={customers.newCustomer}><i className="bi bi-person-plus" /> {t('page.restaurant.customer.new')}</Button>
            <Button color="secondary" onClick={customers.close}>{t('page.restaurant.reservations.close')}</Button>
          </>
        )}
      </ModalFooter>
    </Modal>
  );
};

export default ModalRestaurantCustomer;
