import { useIntl } from 'react-intl';
import { Alert, Badge, Button, FormGroup, Input, Label, Modal, ModalBody, ModalFooter, ModalHeader, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import DateCalendar from '@Components/dateCalendar';
import { MAX_PARTY, localDate } from './restaurantReservationRules';

const STATE_COLOR = { BOOKED: 'primary', SEATED: 'success', CANCELLED: 'secondary', NO_SHOW: 'danger' };

// Reservaciones de mesa del restaurante: lista del día con sus acciones y el formulario de alta o edición. Un solo `useIntl`: los textos nunca se piden dentro de condiciones.
const ModalRestaurantReservations = ({ res, customers }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const today = localDate();
  const field = (key, label, input) => (
    <Colxx xxs="12" md="6" key={key}><FormGroup><Label>{t(label)}</Label>{input}{res.form?.sendForm && res.errors[key] && <div className="text-danger small mt-1">{t(res.errors[key])}</div>}</FormGroup></Colxx>
  );
  const invalid = (key) => Boolean(res.form?.sendForm && res.errors[key]);

  return (
    <Modal isOpen={res.open} toggle={res.close} size="xl" centered scrollable>
      <ModalHeader toggle={res.close}>{t('page.restaurant.reservations.title')}</ModalHeader>
      <ModalBody>
        {res.form ? (
          <Row>
            {field('tableId', 'page.restaurant.reservations.table', (
              <Input type="select" bsSize="lg" invalid={invalid('tableId')} value={res.form.tableId} onChange={(e) => res.setField('tableId', e.target.value)}>
                <option value="">{t('page.restaurant.reservations.select')}</option>
                {res.tables.map((table) => <option key={table.id} value={table.id}>{table.label}{table.seats > 0 ? ` (${table.seats})` : ''}</option>)}
              </Input>
            ))}
            <Colxx xxs="12" className="mb-2">
              <Button color="primary" outline onClick={() => customers.openPicker((customer) => { res.setField('customerId', customer.id); res.setField('customerName', customer.name.slice(0, 60)); res.setField('phone', customer.phone.slice(0, 20)); })}><i className="bi bi-person-lines-fill" /> {t('page.restaurant.customer.find')}</Button>
              {res.form.customerId > 0 && <Button color="link" onClick={() => res.setField('customerId', 0)}>{t('page.restaurant.customer.release')}</Button>}
            </Colxx>
            {field('customerName', 'page.restaurant.reservations.name', <Input bsSize="lg" maxLength={60} disabled={res.form.customerId > 0} invalid={invalid('customerName')} value={res.form.customerName} onChange={(e) => res.setField('customerName', e.target.value)} />)}
            {field('phone', 'page.restaurant.reservations.phone', <Input bsSize="lg" maxLength={20} inputMode="tel" invalid={invalid('phone')} value={res.form.phone} onChange={(e) => res.setField('phone', e.target.value)} />)}
            {field('partySize', 'page.restaurant.reservations.party', <Input bsSize="lg" type="number" min={1} max={MAX_PARTY} invalid={invalid('partySize')} value={res.form.partySize} onChange={(e) => res.setField('partySize', e.target.value)} />)}
            <Colxx xxs="12" md="6"><DateCalendar name="date" label="page.restaurant.reservations.date" value={res.form.date} minDate={today} onChange={(e) => res.setField('date', e.target.value)} feedbackText={res.form?.sendForm ? res.errors.date : undefined} /></Colxx>
            {field('time', 'page.restaurant.reservations.time', <Input bsSize="lg" type="time" invalid={invalid('time')} value={res.form.time} onChange={(e) => res.setField('time', e.target.value)} />)}
            {field('durationMin', 'page.restaurant.reservations.duration', <Input bsSize="lg" type="number" min={15} max={480} step={15} invalid={invalid('durationMin')} value={res.form.durationMin} onChange={(e) => res.setField('durationMin', e.target.value)} />)}
            {field('notes', 'page.restaurant.reservations.notes', <Input bsSize="lg" maxLength={250} invalid={invalid('notes')} value={res.form.notes} onChange={(e) => res.setField('notes', e.target.value)} />)}
          </Row>
        ) : (
          <>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <div style={{ width: 220 }}><DateCalendar name="date" label="page.restaurant.reservations.date" value={res.date} onChange={(e) => e.target.value && res.setDate(e.target.value)} /></div>
              <Button color="primary" className="caf-btn" onClick={res.newReservation}><i className="bi bi-calendar-plus" /> {t('page.restaurant.reservations.new')}</Button>
            </div>
            {res.list.length === 0 && <Alert color="light">{t('page.restaurant.reservations.empty')}</Alert>}
            {res.list.map((row) => {
              const can = res.actionsFor(row, today);
              const asking = res.confirming && res.confirming.id === row.id;
              return (
                <div key={row.id} className="border rounded p-3 mb-2">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <div>
                      <strong className="fs-5">{row.time}</strong> · <strong>{row.customerName}</strong> · {t('page.restaurant.reservations.people', { count: row.partySize })} · {row.zoneName ? `${row.zoneName} · ` : ''}{row.tableName}
                      <Badge color={STATE_COLOR[row.state]} className="ms-2">{t(`page.restaurant.reservations.state.${row.state}`)}</Badge>
                      <div className="small text-muted">{[row.phone && `☎ ${row.phone}`, t('page.restaurant.reservations.minutes', { count: row.durationMin }), row.notes].filter(Boolean).join(' · ')}</div>
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                      {asking ? (
                        <>
                          <span className="align-self-center">{t(`page.restaurant.reservations.confirm.${res.confirming.state}`)}</span>
                          <Button color="danger" disabled={res.busy} onClick={res.confirmState}>{t('page.restaurant.reservations.yes')}</Button>
                          <Button color="secondary" outline onClick={res.dismissConfirm}>{t('page.restaurant.reservations.no')}</Button>
                        </>
                      ) : (
                        <>
                          {can.seat && <Button color="success" disabled={res.busy} onClick={() => res.seat(row)}><i className="bi bi-box-arrow-in-right" /> {t('page.restaurant.reservations.seat')}</Button>}
                          {can.edit && <Button color="secondary" outline disabled={res.busy} onClick={() => res.editReservation(row)}><i className="bi bi-pencil" /> {t('page.restaurant.reservations.edit')}</Button>}
                          {can.noShow && <Button color="warning" outline disabled={res.busy} onClick={() => res.askState(row, 'NO_SHOW')}>{t('page.restaurant.reservations.noShow')}</Button>}
                          {can.cancel && <Button color="danger" outline disabled={res.busy} onClick={() => res.askState(row, 'CANCELLED')}>{t('page.restaurant.reservations.cancel')}</Button>}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </ModalBody>
      <ModalFooter>
        {res.form ? (
          <>
            <Button color="secondary" onClick={res.cancelForm}>{t('page.restaurant.button.cancel')}</Button>
            <Button color="primary" disabled={res.busy} onClick={res.save}>{t('page.restaurant.reservations.save')}</Button>
          </>
        ) : <Button color="secondary" onClick={res.close}>{t('page.restaurant.reservations.close')}</Button>}
      </ModalFooter>
    </Modal>
  );
};

export default ModalRestaurantReservations;
