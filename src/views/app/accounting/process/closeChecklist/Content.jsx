import { Badge, Button, Card, CardBody, Modal, ModalBody, ModalFooter, ModalHeader, Nav, NavItem, NavLink, Progress, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import DateCalendar from '@Components/dateCalendar';
import ViewModal from '@Components/modal';
import Confirmation from '@Containers/ui/confirmationMsg';
import { showDate } from '@Helpers/companyDate';
import { CHECK_CODES, actionKey, stateColor, taskActions } from './closeChecklistRules';
import { useCloseChecklist } from './useCloseChecklist';

const Content = ({ setLoading }) => {
  const t = useIntl();
  const h = useCloseChecklist({ setLoading });
  const tx = (id) => t.formatMessage({ id });
  const s = h.data.summary;
  const userName = (id) => h.users.find((u) => u.value === Number(id))?.label || (Number(id) ? `#${id}` : '—');
  const who = { userId: h.userId, isManager: h.isManager, canReopen: h.canReopen };
  const checkBadge = (task) => {
    if (!task.checkCode) return null;
    const c = task.check;
    const color = c?.ok === true ? 'success' : c?.ok === false ? 'danger' : 'secondary';
    return <Badge color={color} title={c?.detail || ''}>{c?.ok === true ? tx('page.closeChecklist.check.ok') : c?.ok === false ? tx('page.closeChecklist.check.fail') : tx('page.closeChecklist.check.unknown')}</Badge>;
  };
  const tf = h.taskForm;
  const pf = h.tplForm;
  const userOpts = [{ value: 0, label: '—' }, ...h.users];

  return (
    <Row>
      <Colxx xxs="12">
        <Card className="mb-3"><CardBody>
          <div className="d-flex flex-wrap align-items-end gap-2">
            <Button outline size="sm" onClick={() => h.move(-1)}>‹</Button>
            <div style={{ width: 130 }}><InputField label="page.closeChecklist.field.period" name="period" value={h.period} maxLength={7} onChange={(ev) => h.changePeriod(ev.target.value)} /></div>
            <Button outline size="sm" onClick={() => h.move(1)}>›</Button>
            {!h.data.exists && <Button color="primary" onClick={h.generate}>{tx('page.closeChecklist.button.generate')}</Button>}
            <div className="ms-auto d-flex gap-2">
              <Button outline onClick={() => h.exportReport('pdf')}>PDF</Button>
              <Button outline onClick={() => h.exportReport('xlsx')}>Excel</Button>
            </div>
          </div>
          {h.data.exists && (
            <div className="mt-3">
              <div className="d-flex justify-content-between"><span>{tx('page.closeChecklist.summary.progress')}: {s.progress}% ({s.reviewed}/{s.total})</span><span className={s.overdue ? 'text-danger' : ''}>{tx('page.closeChecklist.summary.overdue')}: {s.overdue}</span></div>
              <Progress value={s.progress} color={s.overdue ? 'warning' : 'success'} />
              <div className="mt-2 small">
                {(s.byResponsible || []).map((r) => <Badge key={r.responsibleId} color={r.overdue ? 'danger' : 'light'} className="me-2 text-dark">{userName(r.responsibleId)}: {r.closed}/{r.total}</Badge>)}
              </div>
            </div>
          )}
        </CardBody></Card>

        <Nav tabs className="mb-2">
          {['tasks', 'log', ...(h.isManager ? ['template'] : [])].map((k) => <NavItem key={k}><NavLink active={h.tab === k} onClick={() => h.setTab(k)} style={{ cursor: 'pointer' }}>{tx(`page.closeChecklist.tab.${k}`)}</NavLink></NavItem>)}
        </Nav>

        {h.tab === 'tasks' && (
          <Card><CardBody>
            {!h.data.exists ? <p className="text-muted mb-0">{tx('page.closeChecklist.empty')}</p> : (
              <Table responsive hover size="sm">
                <thead><tr><th>#</th><th>{tx('page.closeChecklist.col.task')}</th><th>{tx('page.closeChecklist.col.responsible')}</th><th>{tx('page.closeChecklist.col.reviewer')}</th><th>{tx('page.closeChecklist.col.due')}</th><th>{tx('page.closeChecklist.col.state')}</th><th>{tx('page.closeChecklist.col.check')}</th><th /></tr></thead>
                <tbody>
                  {h.data.tasks.map((task, i) => (
                    <tr key={task.id}>
                      <td>{i + 1}</td>
                      <td><div>{task.name}</div>{task.note && <div className="small text-muted">{task.note}</div>}</td>
                      <td>{userName(task.responsibleId)}</td>
                      <td>{userName(task.reviewerId)}</td>
                      <td className={task.overdue ? 'text-danger fw-bold' : ''}>{task.dueDate ? showDate(task.dueDate) : '—'}</td>
                      <td><Badge color={stateColor(task.state)}>{tx(`page.closeChecklist.state.${task.state}`)}</Badge></td>
                      <td>{checkBadge(task)}</td>
                      <td className="text-end text-nowrap">
                        {taskActions(task, who).map((to) => <Button key={to} size="xs" color={to === 'REVIEWED' ? 'success' : 'primary'} outline className="me-1" onClick={() => h.setState(task, to)}>{tx(`page.closeChecklist.action.${actionKey(task, to)}`)}</Button>)}
                        <Button size="xs" outline color="secondary" onClick={() => h.openTask(task)}>{tx('page.closeChecklist.button.edit')}</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </CardBody></Card>
        )}

        {h.tab === 'log' && (
          <Card><CardBody>
            <Table responsive size="sm">
              <thead><tr><th>{tx('page.closeChecklist.log.date')}</th><th>{tx('page.closeChecklist.log.module')}</th><th>{tx('page.closeChecklist.log.change')}</th><th>{tx('page.closeChecklist.log.user')}</th></tr></thead>
              <tbody>
                {h.moduleLog.length === 0 && <tr><td colSpan={4} className="text-muted">{tx('page.closeChecklist.log.empty')}</td></tr>}
                {h.moduleLog.map((r) => (
                  <tr key={r.id}><td>{showDate(r.date)} {String(r.date || '').slice(11, 16)}</td><td>{r.moduleName}</td><td>{tx(r.newStatus === 1 ? 'page.closeChecklist.log.opened' : 'page.closeChecklist.log.closed')}</td><td>{r.userName}</td></tr>
                ))}
              </tbody>
            </Table>
          </CardBody></Card>
        )}

        {h.tab === 'template' && (
          <Card><CardBody>
            <div className="mb-2 text-end"><Button color="primary" size="sm" onClick={() => h.openTemplate(null)}>{tx('page.closeChecklist.button.newTemplate')}</Button></div>
            <Table responsive size="sm">
              <thead><tr><th>{tx('page.closeChecklist.col.task')}</th><th>{tx('page.closeChecklist.col.responsible')}</th><th>{tx('page.closeChecklist.col.reviewer')}</th><th>{tx('page.closeChecklist.field.dueDays')}</th><th>{tx('page.closeChecklist.col.check')}</th><th /></tr></thead>
              <tbody>
                {h.template.map((r) => (
                  <tr key={r.id}><td>{r.name}</td><td>{userName(r.responsibleId)}</td><td>{userName(r.reviewerId)}</td><td>{r.dueDays}</td><td>{r.checkCode ? tx(`page.closeChecklist.checkCode.${r.checkCode}`) : '—'}</td>
                    <td className="text-end text-nowrap"><Button size="xs" outline className="me-1" onClick={() => h.openTemplate(r)}>{tx('page.closeChecklist.button.edit')}</Button><Button size="xs" outline color="danger" onClick={() => h.setTemplateToDelete(r)}>{tx('page.closeChecklist.button.delete')}</Button></td></tr>
                ))}
              </tbody>
            </Table>
          </CardBody></Card>
        )}
      </Colxx>

      {tf && (
        <Modal isOpen toggle={() => h.setTaskForm(null)}>
          <ModalHeader>{tf.form.name}</ModalHeader>
          <ModalBody>
            <Row>
              {h.isManager && (
                <>
                  <Colxx xxs="12" md="6"><SearchSelect label="page.closeChecklist.col.responsible" name="responsibleId" inputValue={tf.form.responsibleId} options={userOpts} onChange={(ev) => h.changeTask('responsibleId', ev.target.value)} disabled={tf.form.locked} /></Colxx>
                  <Colxx xxs="12" md="6"><SearchSelect label="page.closeChecklist.col.reviewer" name="reviewerId" inputValue={tf.form.reviewerId} options={userOpts} onChange={(ev) => h.changeTask('reviewerId', ev.target.value)} disabled={tf.form.locked} feedbackText={tf.errors.reviewerId} /></Colxx>
                  <Colxx xxs="12" md="6"><DateCalendar label="page.closeChecklist.col.due" name="dueDate" value={tf.form.dueDate} onChange={(ev) => h.changeTask('dueDate', ev.target.value)} disabled={tf.form.locked} /></Colxx>
                </>
              )}
              <Colxx xxs="12"><InputField label="page.closeChecklist.field.note" name="note" value={tf.form.note} maxLength={300} onChange={(ev) => h.changeTask('note', ev.target.value)} disabled={tf.form.locked} feedbackText={tf.errors.note} /></Colxx>
            </Row>
          </ModalBody>
          <ModalFooter><Button color="secondary" outline onClick={() => h.setTaskForm(null)}>{tx('page.closeChecklist.button.cancel')}</Button>{!tf.form.locked && <Button color="primary" onClick={h.saveTask}>{tx('page.closeChecklist.button.save')}</Button>}</ModalFooter>
        </Modal>
      )}

      {pf && (
        <Modal isOpen toggle={() => h.setTplForm(null)}>
          <ModalHeader>{tx('page.closeChecklist.tab.template')}</ModalHeader>
          <ModalBody>
            <Row>
              <Colxx xxs="12"><InputField label="page.closeChecklist.col.task" name="name" value={pf.form.name} maxLength={120} onChange={(ev) => h.changeTemplate('name', ev.target.value)} feedbackText={pf.errors.name} /></Colxx>
              <Colxx xxs="12"><InputField label="page.closeChecklist.field.description" name="description" value={pf.form.description} maxLength={300} onChange={(ev) => h.changeTemplate('description', ev.target.value)} feedbackText={pf.errors.description} /></Colxx>
              <Colxx xxs="12" md="6"><SearchSelect label="page.closeChecklist.col.responsible" name="responsibleId" inputValue={pf.form.responsibleId} options={userOpts} onChange={(ev) => h.changeTemplate('responsibleId', ev.target.value)} /></Colxx>
              <Colxx xxs="12" md="6"><SearchSelect label="page.closeChecklist.col.reviewer" name="reviewerId" inputValue={pf.form.reviewerId} options={userOpts} onChange={(ev) => h.changeTemplate('reviewerId', ev.target.value)} feedbackText={pf.errors.reviewerId} /></Colxx>
              <Colxx xxs="12" md="6"><InputField label="page.closeChecklist.field.dueDays" name="dueDays" type="number" value={pf.form.dueDays} onChange={(ev) => h.changeTemplate('dueDays', ev.target.value)} feedbackText={pf.errors.dueDays} /></Colxx>
              <Colxx xxs="12" md="6"><SearchSelect label="page.closeChecklist.col.check" name="checkCode" inputValue={pf.form.checkCode} options={CHECK_CODES.map((c) => ({ value: c, label: c ? tx(`page.closeChecklist.checkCode.${c}`) : '—' }))} onChange={(ev) => h.changeTemplate('checkCode', ev.target.value)} /></Colxx>
            </Row>
          </ModalBody>
          <ModalFooter><Button color="secondary" outline onClick={() => h.setTplForm(null)}>{tx('page.closeChecklist.button.cancel')}</Button><Button color="primary" onClick={h.saveTemplate}>{tx('page.closeChecklist.button.save')}</Button></ModalFooter>
        </Modal>
      )}
      <Confirmation open={Boolean(h.templateToDelete)} setOpen={(value) => { if (!value) h.setTemplateToDelete(null); }} textLegend={h.templateToDelete ? h.templateToDelete.name : ''} fnOnOk={h.confirmRemoveTemplate} />
      <ViewModal {...h.propsToModalViewPdf} />
    </Row>
  );
};

export default Content;
