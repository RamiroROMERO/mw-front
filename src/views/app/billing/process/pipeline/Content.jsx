import { useIntl } from 'react-intl';
import { Badge, Button, Card, CardBody, Input, Modal, ModalBody, ModalFooter, ModalHeader, Nav, NavItem, NavLink, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import DateCalendar from '@Components/dateCalendar';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { getPrivilegeData } from '@Helpers/Utils';
import { useCxcCustomers } from '../../../accounting/reports/cxcShared/useCxcCustomers';
import { usePipeline } from './usePipeline';
import {
  OPEN_STAGES, REMINDER_FILTERS, cardReminders, cycleSteps, displayName, forecastBars, funnelBars, hasCycleDetail, invoiceStatusColor, invoiceStatusId, normalizeCycle, reminderColor, reminderState, reminderStateId, stageColor, stageId, targetStages
} from './pipelineRules';

// Pipeline de ventas (SPEC ERP-CRM-17). Un solo `useIntl` por componente: los textos nunca se piden dentro de condiciones.
const Pipeline = ({ setLoading }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const p = usePipeline({ setLoading });
  const customers = useCxcCustomers();
  const money = (v) => p.formatNumber(Number(v) || 0);
  const privilege = getPrivilegeData('01.02.015');
  const canCreate = Boolean(privilege?.fnCreate);
  const canUpdate = Boolean(privilege?.fnUpdate);
  const { form, errors, stageForm, stageErrors, detail } = p;
  const bars = forecastBars(p.forecast.months);
  const funnel = funnelBars(p.forecast.funnel);
  const isClosed = (item) => !OPEN_STAGES.includes(item.stage);

  return (
    <>
      <Row className="mb-3">
        <Colxx xxs="12" md="4"><InputField name="search" label="page.pipeline.input.search" value={p.search} onChange={p.onSearchChange} maxLength={60} /></Colxx>
        <Colxx xxs="12" md="3"><SearchSelect label="page.pipeline.input.sellerFilter" name="sellerFilter" inputValue={p.sellerFilter} options={p.sellers} onChange={p.onSellerFilterChange} isClearable /></Colxx>
        <Colxx xxs="12" md="5" className="d-flex align-items-end justify-content-end gap-2">
          <Button color="secondary" size="sm" onClick={p.refresh}><i className="bi bi-arrow-clockwise" /> {t('page.pipeline.button.refresh')}</Button>
          {canCreate && <Button color="primary" size="sm" onClick={p.openNew}><i className="bi bi-plus-circle" /> {t('page.pipeline.button.new')}</Button>}
        </Colxx>
      </Row>
      <Nav tabs className="mb-3">
        <NavItem><NavLink active={p.tab === 'board'} className="cursor-pointer" onClick={() => p.setTab('board')}>{t('page.pipeline.tab.board')}</NavLink></NavItem>
        <NavItem><NavLink active={p.tab === 'forecast'} className="cursor-pointer" onClick={() => p.setTab('forecast')}>{t('page.pipeline.tab.forecast')}</NavLink></NavItem>
        <NavItem>
          <NavLink active={p.tab === 'reminders'} className="cursor-pointer" onClick={() => p.setTab('reminders')}>
            {t('page.pipeline.tab.reminders')}
            {p.reminderSummary.overdue > 0 && <Badge color="danger" className="ms-1">{p.reminderSummary.overdue}</Badge>}
            {p.reminderSummary.today > 0 && <Badge color="warning" className="ms-1">{p.reminderSummary.today}</Badge>}
          </NavLink>
        </NavItem>
      </Nav>

      {p.tab === 'board' && (
        <>
          <div className="mb-2 text-muted">{t('page.pipeline.board.summary', { count: p.board.count, total: money(p.board.total), weighted: money(p.board.weighted) })}</div>
          <Row>
            {p.board.columns.map((column) => (
              <Colxx key={column.stage} xxs="12" md="6" xl="3" className="mb-3">
                <Card className="h-100">
                  <CardBody>
                    <div className="d-flex justify-content-between mb-1"><Badge color={stageColor(column.stage)}>{t(stageId(column.stage))}</Badge><span className="text-muted">{column.count}</span></div>
                    <div className="small text-muted mb-2">{money(column.total)} · {t('page.pipeline.weighted')} {money(column.weighted)}</div>
                    {column.items.length === 0 && <div className="text-muted small">{t('page.pipeline.board.empty')}</div>}
                    {column.items.map((item) => (
                      <div key={item.id} className="border rounded p-2 mb-2 cursor-pointer" onClick={() => p.openDetail(item)}>
                        <div className="fw-bold">{item.title}</div>
                        <div className="small">{displayName(item)}</div>
                        <div className="small d-flex justify-content-between"><span>{money(item.expectedValue)}</span><span className="text-muted">{item.probability} %</span></div>
                        {item.expectedClose && <div className="small text-muted">{item.expectedClose}</div>}
                        {cardReminders(item) && (
                          <div className="small mt-1">
                            <i className="bi bi-bell" /> {cardReminders(item).open}
                            {cardReminders(item).overdue > 0 && <Badge color="danger" className="ms-1">{t('page.pipeline.reminder.overdue', { count: cardReminders(item).overdue })}</Badge>}
                          </div>
                        )}
                      </div>
                    ))}
                  </CardBody>
                </Card>
              </Colxx>
            ))}
          </Row>
        </>
      )}

      {p.tab === 'forecast' && (
        <Row>
          <Colxx xxs="12" lg="7" className="mb-3">
            <Card className="h-100"><CardBody>
              <div className="mb-2 fw-bold">{t('page.pipeline.forecast.title')}: {money(p.forecast.totalWeighted)}</div>
              <div className="d-flex align-items-end" style={{ height: '160px', gap: '6px' }}>
                {bars.map((bar) => (
                  <div key={bar.month} className="flex-fill text-center" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }} title={`${bar.month}: ${money(bar.weighted)} (${bar.count})`}>
                    <div className="small">{money(bar.weighted)}</div>
                    <div className="bg-primary" style={{ height: `${bar.percent}%`, minHeight: bar.percent ? '3px' : 0 }} />
                    <div className="small text-muted mt-1">{bar.month}</div>
                  </div>
                ))}
              </div>
              <div className="small text-muted mt-3">
                {t('page.pipeline.forecast.overdue')}: {money(p.forecast.overdue.weighted)} ({p.forecast.overdue.count}) · {t('page.pipeline.forecast.undated')}: {money(p.forecast.undated.weighted)} ({p.forecast.undated.count}) · {t('page.pipeline.forecast.later')}: {money(p.forecast.later.weighted)} ({p.forecast.later.count})
              </div>
            </CardBody></Card>
          </Colxx>
          <Colxx xxs="12" lg="5" className="mb-3">
            <Card className="h-100"><CardBody>
              <div className="mb-2 fw-bold">{t('page.pipeline.funnel.title')}</div>
              {funnel.map((f) => (
                <div key={f.stage} className="mb-2">
                  <div className="small d-flex justify-content-between"><span>{t(stageId(f.stage))}</span><span>{f.count}</span></div>
                  <div className="progress" style={{ height: '8px' }}><div className={`progress-bar bg-${stageColor(f.stage)}`} style={{ width: `${f.percent}%` }} /></div>
                </div>
              ))}
              <div className="mt-3">{t('page.pipeline.funnel.closeRate')}: <b>{p.forecast.closeRate === null ? '-' : `${p.forecast.closeRate} %`}</b> <small className="text-muted">({p.forecast.won} / {p.forecast.won + p.forecast.lost})</small></div>
            </CardBody></Card>
          </Colxx>
        </Row>
      )}

      {p.tab === 'reminders' && (
        <Card className="mb-3"><CardBody>
          <div className="mb-3 d-flex flex-wrap gap-1 align-items-center">
            <Button size="xs" color={p.reminderScope === 'mine' ? 'dark' : 'secondary'} outline={p.reminderScope !== 'mine'} onClick={() => p.setReminderScope('mine')}>{t('page.pipeline.reminder.scope.mine')}</Button>
            <Button size="xs" color={p.reminderScope === 'all' ? 'dark' : 'secondary'} outline={p.reminderScope !== 'all'} className="me-3" onClick={() => p.setReminderScope('all')}>{t('page.pipeline.reminder.scope.all')}</Button>
            {REMINDER_FILTERS.map((when) => <Button key={when} size="xs" color={p.reminderWhen === when ? 'primary' : 'secondary'} onClick={() => p.setReminderWhen(when)}>{t(`page.pipeline.reminder.filter.${when}`)}</Button>)}
          </div>
          <div className="table-responsive"><table className="table table-sm table-hover mb-0">
            <tbody>
              {p.reminders.rows.length === 0 && <tr><td className="text-muted">{t('page.pipeline.reminder.none')}</td></tr>}
              {p.reminders.rows.map((r) => {
                const state = reminderState(r, p.today);
                return (
                  <tr key={r.id}>
                    <td className="text-nowrap">{r.dueDate} <Badge color={reminderColor(state)}>{t(reminderStateId(state))}</Badge></td>
                    <td>{r.note}</td>
                    <td className="small text-muted">{r.userName}</td>
                    <td className="cursor-pointer" onClick={() => p.openFromReminder(r)}>{r.opportunityTitle}<div className="small text-muted">{r.customerName}</div></td>
                    <td className="text-end text-nowrap">
                      {canUpdate && <i className="bi bi-check-circle text-success cursor-pointer me-2" title={t('page.pipeline.reminder.done')} onClick={() => p.fnCloseReminder(r, 'complete')} />}
                      {canUpdate && <i className="bi bi-x-circle text-danger cursor-pointer" title={t('page.pipeline.reminder.cancel')} onClick={() => p.fnCloseReminder(r, 'cancel')} />}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table></div>
        </CardBody></Card>
      )}

      <Modal isOpen={Boolean(form)} toggle={p.closeForm} size="lg">
        <ModalHeader toggle={p.closeForm}>{form?.id ? t('page.pipeline.modal.edit') : t('page.pipeline.modal.new')}</ModalHeader>
        <ModalBody>
          {form && (
            <>
              <InputField name="title" label="page.pipeline.input.title" value={form.title} onChange={p.onFormChange} maxLength={100} feedbackText={errors.title} />
              <Row>
                <Colxx xxs="12" md="6">
                  <SearchSelect label="page.pipeline.input.customer" name="customerId" inputValue={form.customerId} options={customers} onChange={p.onCustomerChange} />
                </Colxx>
                <Colxx xxs="6" md="3"><InputField name="expectedValue" label="page.pipeline.input.value" value={form.expectedValue} onChange={p.onFormChange} type="number" min="0" feedbackText={errors.expectedValue} /></Colxx>
                <Colxx xxs="6" md="3"><DateCalendar name="expectedClose" label="page.pipeline.input.close" value={form.expectedClose} onChange={p.onFormChange} feedbackText={errors.expectedClose} /></Colxx>
              </Row>
              {!(Number(form.customerId) > 0) && (
                <Card className="mb-2"><CardBody>
                  <div className="small text-muted mb-2">{t('page.pipeline.prospect.hint')}</div>
                  <Row>
                    <Colxx xxs="12" md="6"><InputField name="prospectName" label="page.pipeline.input.prospectName" value={form.prospectName} onChange={p.onFormChange} maxLength={100} feedbackText={errors.prospectName} /></Colxx>
                    <Colxx xxs="12" md="6"><InputField name="prospectPhone" label="page.pipeline.input.prospectPhone" value={form.prospectPhone} onChange={p.onFormChange} maxLength={30} feedbackText={errors.prospectPhone} /></Colxx>
                    <Colxx xxs="12" md="6"><InputField name="prospectEmail" label="page.pipeline.input.prospectEmail" value={form.prospectEmail} onChange={p.onFormChange} maxLength={100} feedbackText={errors.prospectEmail} /></Colxx>
                    <Colxx xxs="12" md="6"><InputField name="prospectAddress" label="page.pipeline.input.prospectAddress" value={form.prospectAddress} onChange={p.onFormChange} maxLength={200} feedbackText={errors.prospectAddress} /></Colxx>
                  </Row>
                </CardBody></Card>
              )}
              <Row>
                <Colxx xxs="12" md="3"><InputField name="probability" label="page.pipeline.input.probability" value={form.probability} onChange={p.onFormChange} type="number" min="0" max="100" feedbackText={errors.probability} /></Colxx>
                <Colxx xxs="12" md="9"><SearchSelect label="page.pipeline.input.seller" name="sellerId" inputValue={form.sellerId} options={p.sellers} onChange={p.onSellerChange} isClearable /></Colxx>
                <Colxx xxs="12"><InputField name="notes" label="page.pipeline.input.notes" value={form.notes} onChange={p.onFormChange} type="textarea" rows="2" maxLength={500} feedbackText={errors.notes} /></Colxx>
              </Row>
            </>
          )}
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={p.closeForm}>{t('page.pipeline.button.back')}</Button>
          <Button color="primary" onClick={p.fnSaveOpportunity}>{t('page.pipeline.button.save')}</Button>
        </ModalFooter>
      </Modal>

      <Modal isOpen={Boolean(detail)} toggle={p.closeDetail} size="lg">
        <ModalHeader toggle={p.closeDetail}>{detail?.title}</ModalHeader>
        <ModalBody>
          {detail && (
            <>
              <div className="mb-2"><Badge color={stageColor(detail.stage)}>{t(stageId(detail.stage))}</Badge> <b>{money(detail.expectedValue)}</b> · {detail.probability} % · {displayName(detail)}</div>
              {detail.sellerName && <div className="small mb-2">{t('page.pipeline.input.seller')}: {detail.sellerName}</div>}
              {detail.customerId === 0 && <div className="small text-muted mb-2">{[detail.prospectPhone, detail.prospectEmail, detail.prospectAddress].filter(Boolean).join(' · ')}</div>}
              {detail.expectedClose && <div className="small mb-2">{t('page.pipeline.input.close')}: {detail.expectedClose}</div>}
              {detail.lostReason && <div className="small text-danger mb-2">{t('page.pipeline.input.lostReason')}: {detail.lostReason}</div>}
              {detail.notes && <div className="small mb-2">{detail.notes}</div>}
              <div className="mb-2">
                {t('page.pipeline.detail.quote')}: {detail.quote ? `#${detail.quote.id} · ${detail.quote.date} · ${money(detail.quote.total)}` : '-'}
                {canUpdate && detail.status === 'open' && detail.customerId > 0 && (
                  <span className="ms-2">
                    <Input type="select" bsSize="sm" className="d-inline-block w-auto" value={detail.quoteId} onChange={(e) => p.fnLinkQuote(e.target.value)}>
                      <option value="0">{t('page.pipeline.detail.noQuote')}</option>
                      {p.customerQuotes.map((q) => <option key={q.id} value={q.id}>{`#${q.id} · ${q.date} · ${money(q.total)}`}</option>)}
                    </Input>
                  </span>
                )}
              </div>
              <div className="mb-2 d-flex flex-wrap gap-1 align-items-center">
                {cycleSteps(detail.cycle).map((step, index) => (
                  <span key={step.key}>
                    {index > 0 && <span className="text-muted mx-1">›</span>}
                    <Badge color={step.done ? (step.current ? 'primary' : 'success') : 'light'} className={step.done ? '' : 'text-muted'}>{t(step.labelId)}</Badge>
                  </span>
                ))}
              </div>
              {hasCycleDetail(detail.cycle) ? (
                <div className="mb-3">
                  {normalizeCycle(detail.cycle).invoices.map((inv) => (
                    <div key={inv.id} className="small d-flex flex-wrap gap-2 align-items-center">
                      <span>{t('page.pipeline.detail.invoice')}: {inv.number}</span><span>{inv.date}</span><b>{money(inv.total)}</b>
                      <Badge color={invoiceStatusColor(inv.status)}>{t(invoiceStatusId(inv.status))}</Badge>
                      {inv.status !== 'unknown' && <span className="text-muted">{t('page.pipeline.cycle.collected')}: {money(inv.collected)} · {t('page.pipeline.cycle.balance')}: {money(inv.balance)}</span>}
                    </div>
                  ))}
                  <div className="small mt-1"><b>{t('page.pipeline.cycle.totals')}:</b> {money(detail.cycle.totals.invoiced)} · {t('page.pipeline.cycle.collected')}: {money(detail.cycle.totals.collected)} · {t('page.pipeline.cycle.balance')}: {money(detail.cycle.totals.balance)}</div>
                </div>
              ) : (detail.invoice && <div className="mb-2">{t('page.pipeline.detail.invoice')}: {detail.invoice.number} · {detail.invoice.date} · {money(detail.invoice.total)}</div>)}
              {canUpdate && (
                <div className="mb-3 d-flex flex-wrap gap-1">
                  {targetStages(detail.stage).map((to) => <Button key={to} size="xs" color={stageColor(to)} onClick={() => p.openStage(detail, to)}>{t(isClosed(detail) ? 'page.pipeline.button.reopen' : stageId(to))}</Button>)}
                  {detail.status === 'open' && <Button size="xs" color="secondary" onClick={() => p.openEdit(detail)}>{t('page.pipeline.button.edit')}</Button>}
                </div>
              )}
              <div className="fw-bold mb-1">{t('page.pipeline.reminder.title')}</div>
              <table className="table table-sm mb-2"><tbody>
                {detail.reminders.length === 0 && <tr><td className="text-muted">{t('page.pipeline.reminder.none')}</td></tr>}
                {detail.reminders.map((r) => {
                  const state = reminderState(r, p.today);
                  return (
                    <tr key={r.id} className={r.status === 'open' ? '' : 'text-muted'}>
                      <td className="text-nowrap">{r.dueDate} <Badge color={reminderColor(state)}>{t(reminderStateId(state))}</Badge></td>
                      <td>{r.note}</td><td className="small">{r.userName}</td>
                      <td className="text-end text-nowrap">
                        {canUpdate && r.status === 'open' && <i className="bi bi-check-circle text-success cursor-pointer me-2" title={t('page.pipeline.reminder.done')} onClick={() => p.fnCloseReminder(r, 'complete')} />}
                        {canUpdate && r.status === 'open' && <i className="bi bi-x-circle text-danger cursor-pointer" title={t('page.pipeline.reminder.cancel')} onClick={() => p.fnCloseReminder(r, 'cancel')} />}
                      </td>
                    </tr>
                  );
                })}
              </tbody></table>
              {canCreate && detail.status === 'open' && (
                <Row className="mb-3 align-items-end">
                  <Colxx xxs="12" md="3"><DateCalendar name="dueDate" label="page.pipeline.reminder.date" value={p.reminderForm.dueDate} onChange={p.onReminderChange} feedbackText={p.reminderErrors.dueDate} /></Colxx>
                  <Colxx xxs="12" md="4"><InputField name="note" label="page.pipeline.reminder.note" value={p.reminderForm.note} onChange={p.onReminderChange} maxLength={200} feedbackText={p.reminderErrors.note} /></Colxx>
                  <Colxx xxs="12" md="3"><SearchSelect label="page.pipeline.reminder.assignTo" name="userId" inputValue={p.reminderForm.userId} options={p.users} onChange={p.onReminderUserChange} isClearable /></Colxx>
                  <Colxx xxs="12" md="2"><Button color="primary" size="sm" onClick={p.fnAddReminder}>{t('page.pipeline.reminder.add')}</Button></Colxx>
                </Row>
              )}
              <div className="fw-bold mb-1">{t('page.pipeline.detail.history')}</div>
              <table className="table table-sm mb-0"><tbody>
                {detail.history.map((h) => (
                  <tr key={h.id}><td className="text-nowrap">{String(h.date).slice(0, 10)}</td><td>{h.fromStage ? `${t(stageId(h.fromStage))} → ` : ''}{t(stageId(h.toStage))}</td><td>{h.note}</td><td className="text-muted small">{h.userName}</td></tr>
                ))}
              </tbody></table>
            </>
          )}
        </ModalBody>
        <ModalFooter><Button color="secondary" onClick={p.closeDetail}>{t('page.pipeline.button.close')}</Button></ModalFooter>
      </Modal>

      <Modal isOpen={Boolean(stageForm)} toggle={p.closeStage}>
        <ModalHeader toggle={p.closeStage}>{stageForm ? `${t(stageId(stageForm.from))} → ${t(stageId(stageForm.to))}` : ''}</ModalHeader>
        <ModalBody>
          {stageForm && (
            <>
              {stageForm.to === 'lost' && <InputField name="lostReason" label="page.pipeline.input.lostReason" value={stageForm.lostReason} onChange={p.onStageChange} maxLength={200} feedbackText={stageErrors.lostReason} />}
              {stageForm.to === 'won' && <InputField name="invoiceId" label="page.pipeline.input.invoiceId" value={stageForm.invoiceId} onChange={p.onStageChange} type="number" min="0" />}
              <InputField name="note" label="page.pipeline.input.stageNote" value={stageForm.note} onChange={p.onStageChange} type="textarea" rows="2" maxLength={500} feedbackText={stageErrors.note || stageErrors.stage} />
            </>
          )}
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={p.closeStage}>{t('page.pipeline.button.back')}</Button>
          <Button color="primary" onClick={p.fnSaveStage}>{t('page.pipeline.button.move')}</Button>
        </ModalFooter>
      </Modal>
    </>
  );
};

export default Pipeline;
