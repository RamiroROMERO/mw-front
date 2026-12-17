import { useEffect } from 'react';
import { useIntl } from 'react-intl';
import { Button, Card, CardBody, Input, Modal, ModalBody, ModalFooter, ModalHeader, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import DateCalendar from '@Components/dateCalendar';
import { getPrivilegeData } from '@Helpers/Utils';
import { showDate } from '@Helpers/companyDate';
import { useCollections } from './useCollections';
import { useReminders } from './useReminders';
import RemindersPanel from './RemindersPanel';
import CustomerContactModal from './CustomerContactModal';
import { useCustomerContact } from './useCustomerContact';
import { TYPES, hasContactInfo, canCancel, canResolve, rowPromise, statusId, typeId } from './collectionRules';

// Cobranza asistida (SPEC ERP-CRM-16). Un solo `useIntl` por componente: los textos nunca se piden dentro de condiciones.
const Stat = ({ label, value, level }) => (
  <Colxx xxs="6" md="2" className="mb-3">
    <Card className="h-100"><CardBody className="py-2 text-center"><div className="small text-muted">{label}</div><div className={`fw-bold fs-5 ${level ? `text-${level}` : ''}`}>{value}</div></CardBody></Card>
  </Colxx>
);

const Collections = ({ setLoading }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const c = useCollections({ setLoading });
  const rem = useReminders({ setLoading });
  const contact = useCustomerContact({ setLoading, onSaved: () => c.fnRefresh() });
  useEffect(() => { rem.loadDso(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const money = (v) => c.formatNumber(Number(v) || 0);
  const canRegister = Boolean(getPrivilegeData('01.02.014')?.fnCreate);
  const canChange = Boolean(getPrivilegeData('01.02.014')?.fnUpdate);
  const { summary, queue, form, errors } = c;
  const from = queue.pagination.totalRecords === 0 ? 0 : c.offset + 1;
  const to = Math.min(c.offset + c.pageSize, queue.pagination.totalRecords);

  return (
    <>
      <Row>
        <Stat label={t('page.collections.summary.customers')} value={summary.customers} />
        <Stat label={t('page.collections.summary.overdue')} value={money(summary.overdueTotal)} level="danger" />
        <Stat label={t('page.collections.summary.broken')} value={summary.brokenPromises} level={summary.brokenPromises ? 'danger' : ''} />
        <Stat label={t('page.collections.summary.dueToday')} value={summary.promisesDueToday} level={summary.promisesDueToday ? 'warning' : ''} />
        <Stat label={t('page.collections.summary.pending')} value={summary.promisesPending} />
        <Stat label={t('page.collections.summary.today')} value={summary.actionsToday} />
      </Row>
      <RemindersPanel r={rem} money={money} />
      <Row className="mb-3">
        <Colxx xxs="12" md="5"><InputField name="search" label="page.collections.input.search" value={c.filters.search} onChange={c.onFilterChange} maxLength={60} /></Colxx>
        <Colxx xxs="6" md="3"><InputField name="minDays" label="page.collections.input.minDays" value={c.filters.minDays} onChange={c.onFilterChange} type="number" min="0" /></Colxx>
        <Colxx xxs="6" md="2"><InputField name="sellerId" label="page.collections.input.sellerId" value={c.filters.sellerId} onChange={c.onFilterChange} type="number" min="0" /></Colxx>
        <Colxx xxs="12" md="2" className="d-flex align-items-end"><Button color="secondary" size="sm" onClick={c.fnRefresh}><i className="bi bi-arrow-clockwise" /> {t('page.collections.button.refresh')}</Button></Colxx>
      </Row>
      <Card className="mb-3">
        <CardBody>
          <div className="table-responsive">
            <table className="table table-sm table-hover mb-2">
              <thead>
                <tr>
                  <th>{t('page.collections.table.customer')}</th><th>{t('page.collections.table.seller')}</th>
                  <th className="text-end">{t('page.collections.table.overdue')}</th><th className="text-end">{t('page.collections.table.documents')}</th><th className="text-end">{t('page.collections.table.days')}</th>
                  <th>{t('page.collections.table.lastAction')}</th><th>{t('page.collections.table.promise')}</th><th />
                </tr>
              </thead>
              <tbody>
                {queue.rows.length === 0 && <tr><td colSpan="8" className="text-muted">{t('page.collections.empty')}</td></tr>}
                {queue.rows.map((row) => {
                  const promise = rowPromise(row);
                  return (
                    <tr key={row.customerId}>
                      <td>{row.customerName}<div className="small text-muted">{row.dni} {row.phone}</div></td>
                      <td>{row.sellerName}</td>
                      <td className="text-end fw-bold">{money(row.overdueTotal)}</td>
                      <td className="text-end">{row.overdueCount}</td>
                      <td className="text-end">{row.maxDays}</td>
                      <td>{row.lastActionDate ? showDate(row.lastActionDate) : '-'}{row.actions > 0 && <small className="text-muted"> ({row.actions})</small>}</td>
                      <td>
                        <span className={`badge bg-${promise.level}`}>{t(`page.collections.promise.${promise.code}`)}</span>
                        {promise.code === 'open' && <div className="small">{showDate(promise.date)} · {money(promise.amount)}</div>}
                      </td>
                      <td className="text-end text-nowrap">
                        <Button color="primary" size="xs" className="me-1" onClick={() => { c.openCustomer(row); contact.load(row.customerId); }}>{t('page.collections.button.manage')}</Button>
                        <Button color="info" size="xs" title={t('page.collections.button.customer')} onClick={() => contact.load(row.customerId, { edit: true })}><i className="bi bi-person-lines-fill" /> {t('page.collections.button.customer')}</Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="d-flex justify-content-between align-items-center">
            <small className="text-muted">{from}-{to} / {queue.pagination.totalRecords}</small>
            <div>
              <Button size="sm" color="secondary" className="me-2" disabled={c.offset === 0} onClick={() => c.goTo(Math.max(c.offset - c.pageSize, 0))}>‹</Button>
              <Button size="sm" color="secondary" disabled={to >= queue.pagination.totalRecords} onClick={() => c.goTo(c.offset + c.pageSize)}>›</Button>
            </div>
          </div>
        </CardBody>
      </Card>

      <Modal isOpen={Boolean(c.customer)} toggle={c.closeCustomer} size="lg">
        <ModalHeader toggle={c.closeCustomer}>{t('page.collections.modal.title')}: {c.customer?.customerName}</ModalHeader>
        <ModalBody>
          {canRegister && (
            <Card className="mb-3"><CardBody>
              <Row>
                <Colxx xxs="12" md="4">
                  <label className="form-label" htmlFor="type">{t('page.collections.input.type')}</label>
                  <Input type="select" bsSize="sm" id="type" name="type" value={form.type} onChange={c.onFormChange}>
                    {TYPES.map((type) => <option key={type} value={type}>{t(typeId(type))}</option>)}
                  </Input>
                </Colxx>
                <Colxx xxs="12" md="4"><DateCalendar name="actionDate" label="page.collections.input.actionDate" value={form.actionDate} onChange={c.onFormChange} maxDate={new Date()} feedbackText={errors.actionDate} /></Colxx>
                <Colxx xxs="12" md="4"><InputField name="contactName" label="page.collections.input.contact" value={form.contactName} onChange={c.onFormChange} maxLength={80} feedbackText={errors.contactName} /></Colxx>
              </Row>
              {form.type === 'promise' && (
                <Row>
                  <Colxx xxs="6"><DateCalendar name="promiseDate" label="page.collections.input.promiseDate" value={form.promiseDate} onChange={c.onFormChange} feedbackText={errors.promiseDate} /></Colxx>
                  <Colxx xxs="6"><InputField name="promiseAmount" label="page.collections.input.promiseAmount" value={form.promiseAmount} onChange={c.onFormChange} type="number" min="0" feedbackText={errors.promiseAmount} /></Colxx>
                </Row>
              )}
              <InputField name="notes" label="page.collections.input.notes" value={form.notes} onChange={c.onFormChange} type="textarea" rows="2" maxLength={500} feedbackText={errors.notes} />
              <Button color="primary" size="sm" onClick={c.fnSaveAction}><i className="bi bi-plus-circle" /> {t('page.collections.button.register')}</Button>
            </CardBody></Card>
          )}
          <div className="table-responsive" style={{ maxHeight: '320px', overflowY: 'auto' }}>
            <table className="table table-sm mb-0">
              <tbody>
                {c.actions.length === 0 && <tr><td className="text-muted">{t('page.collections.modal.none')}</td></tr>}
                {c.actions.map((a) => (
                  <tr key={a.id} className={a.status === 'cancelled' ? 'text-muted text-decoration-line-through' : ''}>
                    <td className="text-nowrap">{showDate(a.actionDate)}</td>
                    <td>{t(typeId(a.type))}</td>
                    <td>{a.notes}{a.contactName ? <small className="text-muted"> · {a.contactName}</small> : null}{a.type === 'promise' && <div className="small">{showDate(a.promiseDate)} · {money(a.promiseAmount)} · <b>{t(statusId(a.status))}</b></div>}</td>
                    <td className="text-muted small">{a.userName}</td>
                    <td className="text-end text-nowrap">
                      {canChange && canResolve(a) && (<>
                        <i className="bi bi-check-circle text-success cursor-pointer me-2" title={t('page.collections.button.kept')} onClick={() => c.fnResolve(a, 'kept')} />
                        <i className="bi bi-x-circle text-danger cursor-pointer me-2" title={t('page.collections.button.broken')} onClick={() => c.fnResolve(a, 'broken')} />
                      </>)}
                      {canChange && canCancel(a) && <i className="bi bi-trash cursor-pointer" title={t('page.collections.button.cancel')} onClick={() => { c.setReason(''); c.setCancelTarget(a); }} />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border p-2 mt-3 small" style={{ borderRadius: '3px' }}>
            <div className="d-flex justify-content-between align-items-center mb-1">
              <b>{t('page.collections.contact.title')}</b>
              {contact.info && <Button color="link" size="xs" className="p-0" onClick={contact.openEdit}><i className="bi bi-pencil" /> {t('page.collections.contact.edit')}</Button>}
            </div>
            {!contact.info && <span className="text-muted">...</span>}
            {contact.info && !hasContactInfo(contact.info) && <span className="text-muted">{t('page.collections.contact.empty')}</span>}
            {contact.info && hasContactInfo(contact.info) && (
              <Row>
                <Colxx xxs="12" md="4">
                  {contact.info.phone && <div><i className="bi bi-telephone" /> {contact.info.phone}</div>}
                  {contact.info.phone2 && <div><i className="bi bi-telephone" /> {contact.info.phone2}</div>}
                  {contact.info.address && <div className="text-muted">{contact.info.address}</div>}
                </Colxx>
                {[['purchase', 'purchaseContact'], ['payment', 'paymentContact']].map(([key, p]) => (contact.info[`${p}Name`] || contact.info[`${p}Phone`] || contact.info[`${p}Mobile`] || contact.info[`${p}Email`]) && (
                  <Colxx xxs="12" md="4" key={key}>
                    <div className="fw-bold">{t(`page.collections.contact.group.${key}`)}</div>
                    <div>{contact.info[`${p}Name`]}{contact.info[`${p}Position`] ? ` (${contact.info[`${p}Position`]})` : ''}</div>
                    {contact.info[`${p}Phone`] && <div><i className="bi bi-telephone" /> {contact.info[`${p}Phone`]}</div>}
                    {contact.info[`${p}Mobile`] && <div><i className="bi bi-phone" /> {contact.info[`${p}Mobile`]}</div>}
                    {contact.info[`${p}Email`] && <div><i className="bi bi-envelope" /> {contact.info[`${p}Email`]}</div>}
                  </Colxx>
                ))}
              </Row>
            )}
          </div>
        </ModalBody>
        <ModalFooter><Button color="secondary" onClick={c.closeCustomer}>{t('page.collections.button.close')}</Button></ModalFooter>
      </Modal>

      <CustomerContactModal contact={contact} canChange={canChange} />

      <Modal isOpen={Boolean(c.cancelTarget)} toggle={() => c.setCancelTarget(null)}>
        <ModalHeader toggle={() => c.setCancelTarget(null)}>{t('page.collections.cancel.title')}</ModalHeader>
        <ModalBody>
          <InputField name="reason" label="page.collections.cancel.reason" value={c.reason} onChange={(e) => c.setReason(e.target.value)} maxLength={400} feedbackText={c.sendForm && !c.reason.trim() ? 'page.collections.error.reason' : undefined} />
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => c.setCancelTarget(null)}>{t('page.collections.button.back')}</Button>
          <Button color="danger" onClick={c.fnConfirmCancel}>{t('page.collections.button.cancel')}</Button>
        </ModalFooter>
      </Modal>
    </>
  );
};

export default Collections;
