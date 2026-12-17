import { useIntl } from 'react-intl';
import { Button, Card, CardBody, Input, Modal, ModalBody, ModalFooter, ModalHeader, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import { getPrivilegeData } from '@Helpers/Utils';
import { showDate } from '@Helpers/companyDate';
import { reasonId } from './reminderRules';

// Recordatorios de cobro por correo y DSO (SPEC v2-205-sr). Un solo `useIntl`: los textos nunca se piden dentro de condiciones.
const RemindersPanel = ({ r, money }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const canChange = Boolean(getPrivilegeData('01.02.014')?.fnUpdate);
  const canRun = Boolean(getPrivilegeData('99.01.007')?.active);
  const { editing, errors } = r;
  const pending = r.preview.rows.filter((row) => row.action === 'send');

  return (
    <>
      <Row className="mb-3">
        <Colxx xxs="6" md="3"><Card><CardBody className="py-2 text-center"><div className="small text-muted">{t('page.collections.reminders.dso')}</div><div className="fw-bold fs-5">{r.dso.dso}</div></CardBody></Card></Colxx>
        <Colxx xxs="6" md="3"><Card><CardBody className="py-2 text-center"><div className="small text-muted">{t('page.collections.reminders.overdueDso')}</div><div className="fw-bold fs-5">{r.dso.overdueDso}</div></CardBody></Card></Colxx>
        <Colxx xxs="12" md="6" className="d-flex align-items-center justify-content-end">
          <Button color="info" size="sm" onClick={r.openPanel}><i className="bi bi-envelope-at" /> {t('page.collections.reminders.open')}</Button>
        </Colxx>
      </Row>

      <Modal isOpen={r.open} toggle={r.closePanel} size="xl">
        <ModalHeader toggle={r.closePanel}>{t('page.collections.reminders.title')}</ModalHeader>
        <ModalBody>
          <div className="d-flex flex-wrap align-items-center mb-3 gap-3">
            <label className="mb-0"><Input type="checkbox" disabled={!canChange} checked={r.settings.enabled} onChange={(e) => r.saveSettings({ enabled: e.target.checked })} /> {t('page.collections.reminders.enabled')}</label>
            <label className="mb-0"><Input type="checkbox" disabled={!canChange} checked={r.settings.ccSeller} onChange={(e) => r.saveSettings({ ccSeller: e.target.checked })} /> {t('page.collections.reminders.ccSeller')}</label>
            {canRun && <Button color="primary" size="sm" disabled={!r.settings.enabled || pending.length === 0} onClick={r.runNow}><i className="bi bi-send" /> {t('page.collections.reminders.runNow', { n: pending.length })}</Button>}
          </div>
          {r.lastRun && <div className="alert alert-info py-1">{t('page.collections.reminders.lastRun', { sent: r.lastRun.sent, failed: r.lastRun.failed?.length || 0 })}</div>}

          <h6>{t('page.collections.reminders.levels')}</h6>
          <table className="table table-sm mb-3">
            <thead><tr><th>{t('page.collections.reminders.level')}</th><th>{t('page.collections.reminders.minDays')}</th><th>{t('page.collections.reminders.minBalance')}</th><th>{t('page.collections.reminders.repeatDays')}</th><th>{t('page.collections.reminders.active')}</th><th /></tr></thead>
            <tbody>
              {r.levels.map((lv) => (
                <tr key={lv.level}>
                  <td>{lv.level} · {lv.name}</td><td>{lv.minDays}</td><td>{money(lv.minBalance)}</td><td>{lv.repeatDays}</td>
                  <td>{lv.active ? <span className="badge bg-success">{t('page.collections.reminders.yes')}</span> : <span className="badge bg-secondary">{t('page.collections.reminders.no')}</span>}</td>
                  <td className="text-end">{canChange && <i className="bi bi-pencil cursor-pointer" onClick={() => r.editLevel(lv)} />}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h6>{t('page.collections.reminders.preview')} <small className="text-muted">({r.preview.date ? showDate(r.preview.date) : ''})</small></h6>
          <div className="table-responsive mb-3" style={{ maxHeight: '260px', overflowY: 'auto' }}>
            <table className="table table-sm mb-0">
              <thead><tr><th>{t('page.collections.table.customer')}</th><th>{t('page.collections.reminders.email')}</th><th className="text-end">{t('page.collections.table.overdue')}</th><th className="text-end">{t('page.collections.table.days')}</th><th>{t('page.collections.reminders.decision')}</th><th /></tr></thead>
              <tbody>
                {r.preview.rows.map((row) => (
                  <tr key={row.customerId}>
                    <td>{row.customerName}</td><td>{row.email}</td><td className="text-end">{money(row.overdueTotal)}</td><td className="text-end">{row.maxDays}</td>
                    <td>{row.action === 'send' ? <span className="badge bg-success">{t('page.collections.reminders.willSend', { level: row.level })}</span> : <span className="text-muted small">{t(reasonId(row.reason))}</span>}</td>
                    <td className="text-end">{canChange && <Button size="xs" color={row.optOut ? 'warning' : 'light'} onClick={() => r.toggleOptOut(row)}>{row.optOut ? t('page.collections.reminders.optIn') : t('page.collections.reminders.optOut')}</Button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h6>{t('page.collections.reminders.log')}</h6>
          <table className="table table-sm mb-0">
            <tbody>
              {r.log.length === 0 && <tr><td className="text-muted">{t('page.collections.empty')}</td></tr>}
              {r.log.map((l) => <tr key={l.id}><td>{l.customerName}</td><td>{l.emailTo}</td><td>{l.level}</td><td className="text-end">{money(l.overdueTotal)}</td><td>{l.state}{l.reason ? ` · ${l.reason}` : ''}</td></tr>)}
            </tbody>
          </table>
        </ModalBody>
        <ModalFooter><Button color="secondary" onClick={r.closePanel}>{t('page.collections.button.close')}</Button></ModalFooter>
      </Modal>

      <Modal isOpen={Boolean(editing)} toggle={() => r.setEditing(null)}>
        <ModalHeader toggle={() => r.setEditing(null)}>{t('page.collections.reminders.editLevel')}</ModalHeader>
        <ModalBody>
          {editing && (<>
            <InputField name="name" label="page.collections.reminders.input.name" value={editing.name} onChange={r.onEditChange} maxLength={60} feedbackText={errors.name} />
            <Row>
              <Colxx xxs="4"><InputField name="minDays" label="page.collections.reminders.minDays" value={editing.minDays} onChange={r.onEditChange} type="number" min="1" feedbackText={errors.minDays} /></Colxx>
              <Colxx xxs="4"><InputField name="repeatDays" label="page.collections.reminders.repeatDays" value={editing.repeatDays} onChange={r.onEditChange} type="number" min="1" feedbackText={errors.repeatDays} /></Colxx>
              <Colxx xxs="4"><InputField name="minBalance" label="page.collections.reminders.minBalance" value={editing.minBalance} onChange={r.onEditChange} type="number" min="0" feedbackText={errors.minBalance} /></Colxx>
            </Row>
            <InputField name="subject" label="page.collections.reminders.input.subject" value={editing.subject} onChange={r.onEditChange} maxLength={120} feedbackText={errors.subject} />
            <InputField name="introText" label="page.collections.reminders.input.introText" value={editing.introText} onChange={r.onEditChange} type="textarea" rows="3" maxLength={500} feedbackText={errors.introText} />
            <label><Input type="checkbox" name="active" checked={Boolean(editing.active)} onChange={r.onEditChange} /> {t('page.collections.reminders.active')}</label>
          </>)}
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => r.setEditing(null)}>{t('page.collections.button.back')}</Button>
          <Button color="primary" onClick={r.saveLevel}>{t('page.collections.reminders.save')}</Button>
        </ModalFooter>
      </Modal>
    </>
  );
};

export default RemindersPanel;
