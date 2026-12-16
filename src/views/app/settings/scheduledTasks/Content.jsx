import { Badge, Button, Card, CardBody, Col, FormGroup, Input, Label, Modal, ModalBody, ModalFooter, ModalHeader, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { createPortal } from 'react-dom';
import ReactDatePicker from 'react-datepicker';
import DateCalendar from '@Components/dateCalendar';
import { localToday } from '../../billing/process/pointSales/posSessionRules';
import { Colxx } from '@Components/common/CustomBootstrap';
import { useScheduledTasks } from './useScheduledTasks';
import { companyDateCode } from '@Helpers/companyDate';
import { PAGE_SIZE, stateColor, hourLabel, formatDateTime, formatPeriodKey } from './scheduledTasksRules';

const renderInBody = ({ children }) => createPortal(children, document.body);

const ScheduledTasks = ({ setLoading }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const h = useScheduledTasks({ setLoading });
  const { editing, running, history } = h;
  const stateText = (state) => t(`page.scheduledTasks.state.${state}`);
  const when = (value) => formatDateTime(value, companyDateCode());
  const period = (key) => formatPeriodKey(key, companyDateCode());

  return (
    <>
      <Row>
        <Colxx xxs="12" className="mb-3">
          <Card>
            <CardBody>
              <Table responsive hover className="mb-0">
                <thead>
                  <tr>
                    <th>{t('page.scheduledTasks.col.task')}</th>
                    <th>{t('page.scheduledTasks.col.schedule')}</th>
                    <th>{t('page.scheduledTasks.col.state')}</th>
                    <th>{t('page.scheduledTasks.col.nextRun')}</th>
                    <th>{t('page.scheduledTasks.col.lastRun')}</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {h.tasks.map((task) => (
                    <tr key={task.code}>
                      <td>
                        <strong>{task.name}</strong>
                        {!task.enabled && <Badge color="secondary" className="ml-2">{t('page.scheduledTasks.disabled')}</Badge>}
                      </td>
                      <td>{t(`page.scheduledTasks.schedule.${task.schedule}`)} · {hourLabel(task.runHour)}{task.schedule === 'MONTHLY' ? ` · ${t('page.scheduledTasks.dayN', { day: task.runDay })}` : ''}</td>
                      <td><Badge color={stateColor(task.currentState)}>{stateText(task.currentState)}</Badge> <small className="text-muted">{period(task.currentPeriod)}</small></td>
                      <td>{task.enabled ? when(task.nextRun) : '-'}</td>
                      <td>{task.lastRun ? <><Badge color={stateColor(task.lastRun.state)}>{stateText(task.lastRun.state)}</Badge> <small>{when(task.lastRun.startedAt)}</small></> : '-'}</td>
                      <td className="text-right text-nowrap">
                        <Button size="xs" color="primary" outline className="mr-1" onClick={() => h.openRun(task)}>{t('page.scheduledTasks.button.run')}</Button>
                        <Button size="xs" color="secondary" outline className="mr-1" onClick={() => h.loadHistory(task, 0)}>{t('page.scheduledTasks.button.history')}</Button>
                        <Button size="xs" color="secondary" outline onClick={() => h.openEdit(task)}>{t('page.scheduledTasks.button.edit')}</Button>
                      </td>
                    </tr>
                  ))}
                  {h.tasks.length === 0 && <tr><td colSpan="6" className="text-center text-muted">{t('page.scheduledTasks.empty')}</td></tr>}
                </tbody>
              </Table>
            </CardBody>
          </Card>
        </Colxx>
      </Row>

      {editing && (
        <Modal isOpen toggle={() => h.setEditing(null)}>
          <ModalHeader toggle={() => h.setEditing(null)}>{editing.task.name}</ModalHeader>
          <ModalBody>
            <FormGroup check className="mb-3">
              <Label check>
                <Input type="checkbox" checked={editing.form.enabled} onChange={(e) => h.changeEdit('enabled', e.target.checked)} /> {t('page.scheduledTasks.field.enabled')}
              </Label>
            </FormGroup>
            {[['runHour', 0, 23], ...(editing.task.schedule === 'MONTHLY' ? [['runDay', 1, 28]] : []), ['maxAttempts', 1, 10], ['retryMinutes', 1, 1440]].map(([name, min, max]) => (
              <FormGroup key={name}>
                <Label>{t(`page.scheduledTasks.field.${name}`)} *</Label>
                <Input type="number" min={min} max={max} value={editing.form[name]} invalid={!!editing.errors[name]} onChange={(e) => h.changeEdit(name, e.target.value)} />
                {editing.errors[name] && <div className="invalid-feedback d-block">{t(editing.errors[name])}</div>}
              </FormGroup>
            ))}
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" outline onClick={() => h.setEditing(null)}>{t('button.cancel')}</Button>
            <Button color="primary" onClick={h.saveEdit}>{t('button.save')}</Button>
          </ModalFooter>
        </Modal>
      )}

      {running && (
        <Modal isOpen toggle={() => h.setRunning(null)}>
          <ModalHeader toggle={() => h.setRunning(null)}>{t('page.scheduledTasks.run.title', { name: running.task.name })}</ModalHeader>
          <ModalBody>
            <p>{t('page.scheduledTasks.run.confirm')}</p>
            {running.task.schedule === 'MONTHLY' ? (
              <FormGroup>
                <Label>{t('page.scheduledTasks.field.period')}</Label>
                <div>
                  <ReactDatePicker selected={running.periodKey ? new Date(`${running.periodKey}-15T12:00:00`) : null} onChange={(d) => h.changeRun('periodKey', d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` : '')}
                    dateFormat="MM/yyyy" showMonthYearPicker maxDate={new Date()} isClearable placeholderText={running.task.currentPeriod} className={`form-control${running.error ? ' is-invalid' : ''}`} popperContainer={renderInBody} />
                </div>
                {running.error && <div className="invalid-feedback d-block">{t(running.error)}</div>}
              </FormGroup>
            ) : (
              <DateCalendar name="periodKey" label="page.scheduledTasks.field.period" value={running.periodKey} maxDate={localToday()} onChange={(e) => h.changeRun('periodKey', e.target.value)} feedbackText={running.error || undefined} />
            )}
            {h.canForce && (
              <FormGroup check>
                <Label check><Input type="checkbox" checked={running.force} onChange={(e) => h.changeRun('force', e.target.checked)} /> {t('page.scheduledTasks.field.force')}</Label>
              </FormGroup>
            )}
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" outline onClick={() => h.setRunning(null)}>{t('button.cancel')}</Button>
            <Button color="primary" onClick={h.confirmRun}>{t('page.scheduledTasks.button.run')}</Button>
          </ModalFooter>
        </Modal>
      )}

      {history && (
        <Modal isOpen size="lg" toggle={() => h.setHistory(null)}>
          <ModalHeader toggle={() => h.setHistory(null)}>{t('page.scheduledTasks.history.title', { name: history.task.name })}</ModalHeader>
          <ModalBody>
            <Table responsive size="sm">
              <thead>
                <tr>
                  <th>{t('page.scheduledTasks.col.period')}</th><th>#</th><th>{t('page.scheduledTasks.col.state')}</th><th>{t('page.scheduledTasks.col.trigger')}</th><th>{t('page.scheduledTasks.col.started')}</th><th>{t('page.scheduledTasks.col.finished')}</th><th>{t('page.scheduledTasks.col.detail')}</th>
                </tr>
              </thead>
              <tbody>
                {history.rows.map((run) => (
                  <tr key={run.id}>
                    <td>{period(run.periodKey)}</td><td>{run.attempt}</td>
                    <td><Badge color={stateColor(run.state)}>{stateText(run.state)}</Badge></td>
                    <td>{t(`page.scheduledTasks.trigger.${run.trigger}`)}</td>
                    <td>{when(run.startedAt)}</td><td>{when(run.finishedAt)}</td>
                    <td className="text-break">{run.error || (run.result ? JSON.stringify(run.result) : '')}</td>
                  </tr>
                ))}
                {history.rows.length === 0 && <tr><td colSpan="7" className="text-center text-muted">{t('page.scheduledTasks.history.empty')}</td></tr>}
              </tbody>
            </Table>
          </ModalBody>
          <ModalFooter>
            <Col className="text-muted">{history.totalRecords ? `${history.offset + 1}-${Math.min(history.offset + PAGE_SIZE, history.totalRecords)} / ${history.totalRecords}` : ''}</Col>
            <Button color="secondary" outline disabled={history.offset === 0} onClick={() => h.loadHistory(history.task, Math.max(0, history.offset - PAGE_SIZE))}>‹</Button>
            <Button color="secondary" outline disabled={history.offset + PAGE_SIZE >= history.totalRecords} onClick={() => h.loadHistory(history.task, history.offset + PAGE_SIZE)}>›</Button>
          </ModalFooter>
        </Modal>
      )}
    </>
  );
};
export default ScheduledTasks;
