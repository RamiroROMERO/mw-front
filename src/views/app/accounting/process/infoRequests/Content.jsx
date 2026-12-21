import { Badge, Button, Card, CardBody, Modal, ModalBody, ModalFooter, ModalHeader, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import DateCalendar from '@Components/dateCalendar';
import AttachmentsPanel from '@Components/attachments/AttachmentsPanel';
import { showDate } from '@Helpers/companyDate';
import { BOXES, STATES, situationColor } from './infoRequestRules';
import { useInfoRequests } from './useInfoRequests';

const Content = () => {
  const t = useIntl();
  const h = useInfoRequests();
  const tx = (id, values) => t.formatMessage({ id }, values);
  const f = h.form;
  const d = h.detail;
  const err = (key) => f?.errors[key]; // el campo traduce la clave
  const monthText = (key) => String(key || '').split('-').reverse().join('/');
  const boxes = h.settings.canViewAll ? [...BOXES, 'all'] : BOXES;
  const accountOpts = [{ value: '', label: tx('page.infoRequests.filter.all') }, ...h.accounts];
  const badge = (row) => <Badge color={situationColor(row.situation)}>{tx(`page.infoRequests.situation.${row.situation}`)}</Badge>;
  const isParticipant = d && [d.requesterId, d.assigneeId].includes(h.settings.userId);

  return (
    <Row>
      <Colxx xxs="12">
        <Card><CardBody>
          <Row className="align-items-end mb-2">
            <Colxx xxs="12" md="3"><SearchSelect label="page.infoRequests.filter.box" name="box" inputValue={h.filters.box} options={boxes.map((b) => ({ value: b, label: tx(`page.infoRequests.box.${b}`) }))} onChange={(ev) => h.changeFilter('box', ev.target.value)} /></Colxx>
            <Colxx xxs="12" md="2"><SearchSelect label="page.infoRequests.filter.state" name="state" inputValue={h.filters.state} options={[{ value: '', label: tx('page.infoRequests.filter.all') }, ...STATES.map((s) => ({ value: s, label: tx(`page.infoRequests.state.${s}`) }))]} onChange={(ev) => h.changeFilter('state', ev.target.value)} /></Colxx>
            <Colxx xxs="12" md="2"><InputField label="page.infoRequests.field.period" name="periodKey" type="month" value={h.filters.periodKey} onChange={(ev) => h.changeFilter('periodKey', ev.target.value)} /></Colxx>
            <Colxx xxs="12" md="3"><SearchSelect label="page.infoRequests.field.account" name="accountNumber" inputValue={h.filters.accountNumber} options={accountOpts} onChange={(ev) => h.changeFilter('accountNumber', ev.target.value)} /></Colxx>
            <Colxx xxs="12" md="2"><InputField label="page.infoRequests.filter.search" name="search" value={h.filters.search} onChange={(ev) => h.changeFilter('search', ev.target.value)} /></Colxx>
          </Row>
          <div className="text-end mb-2"><Button color="primary" onClick={h.openNew}>{tx('page.infoRequests.button.new')}</Button></div>
          <Table responsive hover size="sm">
            <thead><tr>
              <th>{tx('page.infoRequests.field.subject')}</th><th>{tx('page.infoRequests.col.requester')}</th><th>{tx('page.infoRequests.field.assignee')}</th>
              <th>{tx('page.infoRequests.field.dueDate')}</th><th>{tx('page.infoRequests.col.situation')}</th><th />
            </tr></thead>
            <tbody>
              {h.rows.length === 0 && <tr><td colSpan={6} className="text-muted">{tx('page.infoRequests.empty')}</td></tr>}
              {h.rows.map((row) => (
                <tr key={row.id}>
                  <td><div>{row.subject}</div>{row.reference && <div className="small text-muted">{row.reference}</div>}</td>
                  <td>{row.requesterName}</td>
                  <td>{row.assigneeName}</td>
                  <td className={row.situation === 'OVERDUE' ? 'text-danger fw-bold' : ''}>{showDate(row.dueDate)}</td>
                  <td>{badge(row)}</td>
                  <td className="text-end"><Button size="xs" outline onClick={() => h.openDetail(row.id)}>{tx('page.infoRequests.button.open')}</Button></td>
                </tr>
              ))}
            </tbody>
          </Table>
        </CardBody></Card>
      </Colxx>

      {f && (
        <Modal isOpen toggle={() => h.setForm(null)} size="lg">
          <ModalHeader>{tx(f.form.id ? 'page.infoRequests.title.edit' : 'page.infoRequests.title.new')}</ModalHeader>
          <ModalBody>
            <Row>
              <Colxx xxs="12"><InputField label="page.infoRequests.field.subject" name="subject" value={f.form.subject} maxLength={120} onChange={(ev) => h.changeForm('subject', ev.target.value)} feedbackText={err('subject')} /></Colxx>
              <Colxx xxs="12" md="8"><SearchSelect label="page.infoRequests.field.assignee" name="assigneeId" inputValue={f.form.assigneeId} options={h.users} onChange={(ev) => h.changeForm('assigneeId', ev.target.value)} feedbackText={err('assigneeId')} /></Colxx>
              <Colxx xxs="12" md="4"><DateCalendar label="page.infoRequests.field.dueDate" name="dueDate" value={f.form.dueDate} onChange={(ev) => h.changeForm('dueDate', ev.target.value)} feedbackText={err('dueDate')} /></Colxx>
              <Colxx xxs="12"><InputField label="page.infoRequests.field.detail" name="detail" type="textarea" rows={3} value={f.form.detail} maxLength={1000} onChange={(ev) => h.changeForm('detail', ev.target.value)} /></Colxx>
              <Colxx xxs="12"><InputField label="page.infoRequests.field.reference" name="reference" value={f.form.reference} maxLength={80} onChange={(ev) => h.changeForm('reference', ev.target.value)} /></Colxx>
              <Colxx xxs="12" md="8"><SearchSelect label="page.infoRequests.field.account" name="accountNumber" inputValue={f.form.accountNumber} options={[{ value: '', label: '—' }, ...h.accounts]} onChange={(ev) => h.changeForm('accountNumber', ev.target.value)} /></Colxx>
              <Colxx xxs="12" md="4"><InputField label="page.infoRequests.field.period" name="periodKey" type="month" value={f.form.periodKey} onChange={(ev) => h.changeForm('periodKey', ev.target.value)} feedbackText={err('periodKey')} /></Colxx>
            </Row>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" outline onClick={() => h.setForm(null)}>{tx('page.infoRequests.button.cancel')}</Button>
            <Button color="primary" onClick={h.save}>{tx('page.infoRequests.button.save')}</Button>
          </ModalFooter>
        </Modal>
      )}

      {d && (
        <Modal isOpen toggle={() => h.setDetail(null)} size="lg">
          <ModalHeader>{d.subject}</ModalHeader>
          <ModalBody>
            <p className="mb-2">{badge(d)} <span className="ms-2">{d.requesterName} → {d.assigneeName} · {showDate(d.dueDate)}</span></p>
            {d.detail && <p style={{ whiteSpace: 'pre-wrap' }}>{d.detail}</p>}
            {(d.reference || d.accountNumber || d.periodKey) && <p className="small text-muted">{[d.reference, d.accountNumber, monthText(d.periodKey)].filter(Boolean).join(' · ')}</p>}
            <h6>{tx('page.infoRequests.messages.title')}</h6>
            {d.messages.length === 0 && <p className="text-muted small">{tx('page.infoRequests.messages.empty')}</p>}
            {d.messages.map((m) => (
              <div key={m.id} className="border-bottom pb-2 mb-2">
                <div className="small text-muted">{m.userName} · {showDate(m.createdAt)}{m.kind === 'RETURN' ? ` · ${tx('page.infoRequests.messages.returned')}` : ''}</div>
                <div style={{ whiteSpace: 'pre-wrap' }}>{m.message}</div>
              </div>
            ))}
            {d.can.reply && <InputField label="page.infoRequests.field.message" name="message" type="textarea" rows={2} value={h.message} maxLength={1000} onChange={(ev) => h.setMessage(ev.target.value)} />}
            <AttachmentsPanel documentType="INFO_REQUEST" documentId={d.id} canUpload={isParticipant && h.attachAccess.canUpload} canDelete={isParticipant && h.attachAccess.canDelete} />
          </ModalBody>
          <ModalFooter>
            {d.can.cancel && <Button color="danger" outline onClick={() => h.act('cancel')}>{tx('page.infoRequests.button.cancelRequest')}</Button>}
            {d.can.edit && <Button outline onClick={() => h.openEdit(d)}>{tx('page.infoRequests.button.edit')}</Button>}
            {d.can.giveBack && <Button color="warning" outline onClick={() => h.act('return', true)}>{tx('page.infoRequests.button.giveBack')}</Button>}
            {d.can.reply && <Button color="primary" onClick={() => h.act('reply', true)}>{tx('page.infoRequests.button.reply')}</Button>}
            {d.can.close && <Button color="success" onClick={() => h.act('close')}>{tx('page.infoRequests.button.closeRequest')}</Button>}
            <Button color="secondary" outline onClick={() => h.setDetail(null)}>{tx('page.infoRequests.button.exit')}</Button>
          </ModalFooter>
        </Modal>
      )}
    </Row>
  );
};

export default Content;
