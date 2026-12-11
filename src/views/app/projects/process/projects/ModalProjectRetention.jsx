import { useEffect, useMemo, useState } from 'react';
import { Button, ModalBody, ModalFooter, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import DateCalendar from '@Components/dateCalendar';
import Confirmation from '@Containers/ui/confirmationMsg';
import { request } from '@Helpers/core';
import { formatNumber } from '@Helpers/Utils';
import { localToday } from './projectRules';
import { companyDateCode, formatCompanyDate } from '@Helpers/companyDate';
import { buildReleasePayload, canRelease, normalizeRetention, releasePath, retentionPath, undoPath, validateRelease } from './retentionRules';

const money = (value) => formatNumber(Number(value) || 0, 'L. ');

// Retención de garantía del proyecto externo cerrado: resumen, liberar (pasa a cobrarse al cliente) y deshacer. Validación local sin llamar al back; el back manda.
const ModalProjectRetention = ({ data: props, setOpen }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const [data, setData] = useState(normalizeRetention());
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ date: localToday(), dueDate: '' });
  const [undo, setUndo] = useState(null);
  const errors = useMemo(() => validateRelease(form, localToday(), props.closeDate), [form, props.closeDate]);

  const load = () => {
    setBusy(true);
    request.GET(retentionPath(props.projectId), (resp) => { setData(normalizeRetention(resp.data)); setBusy(false); }, () => setBusy(false));
  };
  useEffect(() => { load(); }, [props.projectId]); // eslint-disable-line react-hooks/exhaustive-deps

  const done = () => { setSent(false); load(); if (props.onChanged) props.onChanged(); };
  const release = () => {
    setSent(true);
    if (Object.keys(errors).length > 0) return;
    setBusy(true);
    request.POST(releasePath(props.projectId), buildReleasePayload(form), done, () => setBusy(false));
  };
  const runUndo = () => {
    const id = undo;
    setUndo(null);
    setBusy(true);
    request.DELETE(undoPath(props.projectId, id), done, () => setBusy(false));
  };

  return (
    <>
      <ModalBody>
        <Row className="mb-3 text-center">
          {[['held', data.held], ['released', data.released]].map(([key, value]) => (
            <Colxx xxs={6} key={key}>
              <div className="small text-muted">{t(`page.accProjects.retention.${key}`)}</div>
              <strong>{money(value)}</strong>
            </Colxx>
          ))}
        </Row>
        {props.phase === 'CERRADO' && (
          <div className={`small mb-2 ${data.mayRelease ? 'text-success' : 'text-warning'}`}>
            {data.warrantyMonths > 0
              ? `${t('page.accProjects.retention.warranty')}: ${data.warrantyMonths} ${t('page.accProjects.retention.months')} · ${t('page.accProjects.retention.planned')} ${data.plannedDate}${data.daysLeft === null ? '' : ` (${data.daysLeft >= 0 ? `${data.daysLeft} ${t('page.accProjects.retention.daysLeft')}` : t('page.accProjects.retention.due')})`}`
              : t('page.accProjects.retention.atClose')}
          </div>
        )}
        {canRelease(props.phase, data.held) ? (
          <Row className="mb-3">
            <Colxx xxs={12} sm={6}>
              <DateCalendar name="date" label="page.accProjects.retention.date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })}
                maxDate={localToday()} invalid={sent && !!errors.date} feedbackText={errors.date} />
            </Colxx>
            <Colxx xxs={12} sm={6}>
              <DateCalendar name="dueDate" label="page.accProjects.retention.dueDate" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                invalid={sent && !!errors.dueDate} feedbackText={errors.dueDate} />
            </Colxx>
          </Row>
        ) : (
          <div className="small text-muted mb-3">{t(props.phase === 'CERRADO' ? 'page.accProjects.retention.none' : 'page.accProjects.retention.notClosed')}</div>
        )}
        <Table size="sm" responsive>
          <thead>
            <tr><th>{t('page.accProjects.retention.col.document')}</th><th>{t('page.accProjects.retention.date')}</th><th className="text-end">{t('page.accProjects.retention.col.amount')}</th><th /></tr>
          </thead>
          <tbody>
            {data.releases.map((r) => (
              <tr key={r.id}>
                <td>{r.documentCode}</td>
                <td>{formatCompanyDate(r.date, companyDateCode())}</td>
                <td className="text-end">{money(r.amount)}</td>
                <td className="text-end"><Button size="xs" color="danger" disabled={busy} title={t('page.accProjects.retention.undo')} onClick={() => setUndo(r.id)}><i className="bi bi-arrow-counterclockwise" /></Button></td>
              </tr>
            ))}
          </tbody>
        </Table>
      </ModalBody>
      <ModalFooter>
        {canRelease(props.phase, data.held) && <Button color="primary" disabled={busy} onClick={release}><i className="bi bi-unlock" /> {t('page.accProjects.retention.release')}</Button>}
        <Button color="secondary" onClick={() => setOpen(false)}>{t('button.exit')}</Button>
      </ModalFooter>
      <Confirmation open={undo !== null} setOpen={(v) => { if (!v) setUndo(null); }} fnOnOk={runUndo} title="page.accProjects.retention.confirmUndo" />
    </>
  );
};

export default ModalProjectRetention;
