import { Badge, Button, Card, CardBody, Modal, ModalBody, ModalFooter, ModalHeader, Nav, NavItem, NavLink, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import DateCalendar from '@Components/dateCalendar';
import AttachmentsPanel from '@Components/attachments/AttachmentsPanel';
import Confirmation from '@Containers/ui/confirmationMsg';
import { showDate } from '@Helpers/companyDate';
import { formatNumber } from '@Helpers/Utils';
import { CATEGORIES, RECURRENCES, SITUATIONS, daysText, situationColor, todayText } from './obligationRules';
import { useObligations } from './useObligations';

const WEEK_DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

const Content = ({ setLoading }) => {
  const t = useIntl();
  const h = useObligations({ setLoading });
  const tx = (id, values) => t.formatMessage({ id }, values);
  const f = h.form;
  const fl = h.fulfill;
  const userOpts = [{ value: 0, label: tx('page.obligations.field.noResponsible') }, ...h.users];
  const userName = (id) => h.users.find((u) => u.value === Number(id))?.label || '';
  const catOpts = CATEGORIES.map((c) => ({ value: c, label: tx(`page.obligations.category.${c}`) }));
  const recOpts = RECURRENCES.map((r) => ({ value: r, label: tx(`page.obligations.recurrence.${r}`) }));
  const situationBadge = (row) => <Badge color={situationColor(row.situation)}>{tx(`page.obligations.situation.${row.situation}`)}</Badge>;
  const dueText = (row) => { const d = daysText(row.daysLeft); return tx(d.id, d.values); };
  const [yy, mm] = h.month.split('-').map(Number);
  const rawMonthTitle = new Date(yy, mm - 1, 1).toLocaleDateString(t.locale, { month: 'long', year: 'numeric' });
  const monthTitle = rawMonthTitle.charAt(0).toUpperCase() + rawMonthTitle.slice(1);
  const todayKey = todayText();

  return (
    <Row>
      <Colxx xxs="12">
        <Row className="mb-3">
          {SITUATIONS.filter((s) => s !== 'CLOSED').map((s) => (
            <Colxx key={s} xxs="6" md="3" className="mb-2">
              <Card className={h.filters.situation === s ? 'border border-primary' : ''} style={{ cursor: 'pointer' }} onClick={() => { h.setTab('list'); h.changeFilter('situation', h.filters.situation === s ? '' : s); }}>
                <CardBody className="py-2 text-center">
                  <div className="h3 mb-0">{h.summary[s === 'TODAY' ? 'today' : s.toLowerCase()] ?? 0}</div>
                  <Badge color={situationColor(s)}>{tx(`page.obligations.situation.${s}`)}</Badge>
                </CardBody>
              </Card>
            </Colxx>
          ))}
        </Row>

        <Nav tabs className="mb-2">
          {['list', 'calendar'].map((k) => <NavItem key={k}><NavLink active={h.tab === k} onClick={() => h.setTab(k)} style={{ cursor: 'pointer' }}>{tx(`page.obligations.tab.${k}`)}</NavLink></NavItem>)}
        </Nav>

        {h.tab === 'list' && (
          <Card><CardBody>
            <Row className="align-items-end mb-2">
              <Colxx xxs="12" md="4"><InputField label="page.obligations.field.search" name="search" value={h.filters.search} onChange={(ev) => h.changeFilter('search', ev.target.value)} /></Colxx>
              <Colxx xxs="12" md="3"><SearchSelect label="page.obligations.field.category" name="category" inputValue={h.filters.category} options={[{ value: '', label: tx('page.obligations.filter.all') }, ...catOpts]} onChange={(ev) => h.changeFilter('category', ev.target.value)} /></Colxx>
              <Colxx xxs="12" md="3"><SearchSelect label="page.obligations.field.situation" name="situation" inputValue={h.filters.situation} options={[{ value: '', label: tx('page.obligations.filter.all') }, ...SITUATIONS.map((s) => ({ value: s, label: tx(`page.obligations.situation.${s}`) }))]} onChange={(ev) => h.changeFilter('situation', ev.target.value)} /></Colxx>
              <Colxx xxs="12" md="2" className="text-end"><Button color="primary" onClick={h.openNew}>{tx('page.obligations.button.new')}</Button></Colxx>
            </Row>
            <Table responsive hover size="sm">
              <thead><tr>
                <th>{tx('page.obligations.col.name')}</th><th>{tx('page.obligations.col.category')}</th><th>{tx('page.obligations.col.due')}</th><th>{tx('page.obligations.col.situation')}</th>
                <th>{tx('page.obligations.col.responsible')}</th><th className="text-end">{tx('page.obligations.col.amount')}</th><th />
              </tr></thead>
              <tbody>
                {h.rows.length === 0 && <tr><td colSpan={7} className="text-muted">{tx('page.obligations.empty')}</td></tr>}
                {h.rows.map((row) => (
                  <tr key={row.id}>
                    <td><div>{row.name}</div>{row.counterparty && <div className="small text-muted">{row.counterparty}{row.reference ? ` · ${row.reference}` : ''}</div>}</td>
                    <td>{tx(`page.obligations.category.${row.category}`)}</td>
                    <td className={row.situation === 'OVERDUE' ? 'text-danger fw-bold' : ''}>{showDate(row.dueDate)}<div className="small">{row.state === 'ACTIVE' ? dueText(row) : ''}</div></td>
                    <td>{situationBadge(row)}</td>
                    <td>{row.responsibleName || userName(row.responsibleId) || '—'}</td>
                    <td className="text-end">{row.amount === null ? '—' : formatNumber(row.amount)}</td>
                    <td className="text-end text-nowrap">
                      {row.state === 'ACTIVE' && <Button size="xs" color="success" outline className="me-1" onClick={() => h.openFulfill(row)}>{tx('page.obligations.button.fulfill')}</Button>}
                      {row.state === 'CLOSED' && <Button size="xs" color="primary" outline className="me-1" onClick={() => h.reopen(row)}>{tx('page.obligations.button.reopen')}</Button>}
                      <Button size="xs" outline className="me-1" onClick={() => h.openDetail(row)}>{tx('page.obligations.button.detail')}</Button>
                      <Button size="xs" outline className="me-1" onClick={() => h.openEdit(row)}>{tx('page.obligations.button.edit')}</Button>
                      <Button size="xs" outline color="danger" onClick={() => h.setToDelete(row)}>{tx('page.obligations.button.delete')}</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardBody></Card>
        )}

        {h.tab === 'calendar' && (
          <Card><CardBody>
            <div className="d-flex align-items-center gap-2 mb-2">
              <Button outline size="sm" onClick={() => h.moveMonth(-1)}>‹</Button>
              <strong style={{ minWidth: 170, textAlign: 'center' }}>{monthTitle}</strong>
              <Button outline size="sm" onClick={() => h.moveMonth(1)}>›</Button>
              <Button outline size="sm" onClick={h.goToday}>{tx('page.obligations.button.today')}</Button>
            </div>
            <Table bordered size="sm" className="mb-0" style={{ tableLayout: 'fixed' }}>
              <thead><tr>{WEEK_DAYS.map((d) => <th key={d} className="text-center">{tx(`page.obligations.weekday.${d}`)}</th>)}</tr></thead>
              <tbody>
                {h.grid.map((week) => (
                  <tr key={week[0].date}>
                    {week.map((cell) => (
                      <td key={cell.date} style={{ height: 96, verticalAlign: 'top', opacity: cell.inMonth ? 1 : 0.45, background: cell.date === todayKey ? 'rgba(13,110,253,0.08)' : undefined }}>
                        <div className={`small ${cell.date === todayKey ? 'fw-bold text-primary' : 'text-muted'}`}>{cell.day}</div>
                        {(h.byDate[cell.date] || []).map((e) => (
                          <div key={`${e.id}-${e.date}`} className="small mb-1" title={`${e.name}${e.counterparty ? ` · ${e.counterparty}` : ''}`}>
                            <Badge color={e.projected ? 'light' : situationColor(e.situation)} className={e.projected ? 'text-dark border' : ''} style={{ whiteSpace: 'normal', textAlign: 'left' }}>{e.name}</Badge>
                          </div>
                        ))}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </Table>
            <div className="small text-muted mt-2">{tx('page.obligations.calendar.legend')}</div>
          </CardBody></Card>
        )}
      </Colxx>

      {f && (
        <Modal isOpen toggle={() => h.setForm(null)} size="lg">
          <ModalHeader>{tx(f.form.id ? 'page.obligations.title.edit' : 'page.obligations.title.new')}</ModalHeader>
          <ModalBody>
            <Row>
              <Colxx xxs="12" md="8"><InputField label="page.obligations.field.name" name="name" value={f.form.name} maxLength={120} onChange={(ev) => h.changeForm('name', ev.target.value)} feedbackText={f.errors.name} /></Colxx>
              <Colxx xxs="12" md="4"><SearchSelect label="page.obligations.field.category" name="category" inputValue={f.form.category} options={catOpts} onChange={(ev) => h.changeForm('category', ev.target.value)} /></Colxx>
              <Colxx xxs="12" md="8"><InputField label="page.obligations.field.counterparty" name="counterparty" value={f.form.counterparty} maxLength={120} onChange={(ev) => h.changeForm('counterparty', ev.target.value)} feedbackText={f.errors.counterparty} /></Colxx>
              <Colxx xxs="12" md="4"><InputField label="page.obligations.field.reference" name="reference" value={f.form.reference} maxLength={60} onChange={(ev) => h.changeForm('reference', ev.target.value)} feedbackText={f.errors.reference} /></Colxx>
              <Colxx xxs="12" md="4"><DateCalendar label="page.obligations.field.dueDate" name="dueDate" value={f.form.dueDate} onChange={(ev) => h.changeForm('dueDate', ev.target.value)} feedbackText={f.errors.dueDate} /></Colxx>
              <Colxx xxs="12" md="4"><SearchSelect label="page.obligations.field.recurrence" name="recurrence" inputValue={f.form.recurrence} options={recOpts} onChange={(ev) => h.changeForm('recurrence', ev.target.value)} /></Colxx>
              <Colxx xxs="12" md="4"><InputField label="page.obligations.field.alertDays" name="alertDays" type="number" value={f.form.alertDays} onChange={(ev) => h.changeForm('alertDays', ev.target.value)} feedbackText={f.errors.alertDays} /></Colxx>
              <Colxx xxs="12" md="4"><InputField label="page.obligations.field.amount" name="amount" type="number" value={f.form.amount} onChange={(ev) => h.changeForm('amount', ev.target.value)} feedbackText={f.errors.amount} /></Colxx>
              <Colxx xxs="12" md="8"><SearchSelect label="page.obligations.field.responsible" name="responsibleId" inputValue={f.form.responsibleId} options={userOpts} onChange={(ev) => h.changeForm('responsibleId', ev.target.value)} /></Colxx>
              <Colxx xxs="12"><InputField label="page.obligations.field.notes" name="notes" value={f.form.notes} maxLength={500} onChange={(ev) => h.changeForm('notes', ev.target.value)} feedbackText={f.errors.notes} /></Colxx>
            </Row>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" outline onClick={() => h.setForm(null)}>{tx('page.obligations.button.cancel')}</Button>
            <Button color="primary" onClick={h.save}>{tx('page.obligations.button.save')}</Button>
          </ModalFooter>
        </Modal>
      )}

      {fl && (
        <Modal isOpen toggle={() => h.setFulfill(null)}>
          <ModalHeader>{tx('page.obligations.title.fulfill')}: {fl.row.name}</ModalHeader>
          <ModalBody>
            <p className="small text-muted">{tx('page.obligations.fulfill.help', { date: showDate(fl.row.dueDate) })}</p>
            <Row>
              <Colxx xxs="12" md="6"><DateCalendar label="page.obligations.field.doneDate" name="doneDate" value={fl.form.doneDate} onChange={(ev) => h.changeFulfill('doneDate', ev.target.value)} feedbackText={fl.errors.doneDate} /></Colxx>
              <Colxx xxs="12" md="6"><InputField label="page.obligations.field.amountPaid" name="amountPaid" type="number" value={fl.form.amountPaid} onChange={(ev) => h.changeFulfill('amountPaid', ev.target.value)} feedbackText={fl.errors.amountPaid} /></Colxx>
              <Colxx xxs="12"><InputField label="page.obligations.field.fulfillNotes" name="notes" value={fl.form.notes} maxLength={300} onChange={(ev) => h.changeFulfill('notes', ev.target.value)} feedbackText={fl.errors.notes} /></Colxx>
            </Row>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" outline onClick={() => h.setFulfill(null)}>{tx('page.obligations.button.cancel')}</Button>
            <Button color="success" onClick={h.saveFulfill}>{tx('page.obligations.button.confirmFulfill')}</Button>
          </ModalFooter>
        </Modal>
      )}

      {h.detail && (
        <Modal isOpen toggle={() => h.setDetail(null)} size="lg">
          <ModalHeader>{h.detail.name}</ModalHeader>
          <ModalBody>
            <p className="mb-2">{situationBadge(h.detail)} <span className="ms-2">{tx(`page.obligations.category.${h.detail.category}`)} · {tx(`page.obligations.recurrence.${h.detail.recurrence}`)} · {showDate(h.detail.dueDate)}</span></p>
            {h.detail.notes && <p className="text-muted">{h.detail.notes}</p>}
            <h6>{tx('page.obligations.history.title')}</h6>
            <Table size="sm" responsive>
              <thead><tr><th>{tx('page.obligations.history.due')}</th><th>{tx('page.obligations.history.done')}</th><th className="text-end">{tx('page.obligations.col.amount')}</th><th>{tx('page.obligations.history.by')}</th><th>{tx('page.obligations.field.fulfillNotes')}</th></tr></thead>
              <tbody>
                {h.detail.history.length === 0 && <tr><td colSpan={5} className="text-muted">{tx('page.obligations.history.empty')}</td></tr>}
                {h.detail.history.map((r) => <tr key={r.id}><td>{showDate(r.dueDate)}</td><td>{showDate(r.doneDate)}</td><td className="text-end">{r.amountPaid === null ? '—' : formatNumber(r.amountPaid)}</td><td>{r.doneByName || '—'}</td><td>{r.notes}</td></tr>)}
              </tbody>
            </Table>
            <AttachmentsPanel documentType="OBLIGATION" documentId={h.detail.id} canUpload={h.attachAccess.canUpload} canDelete={h.attachAccess.canDelete} />
          </ModalBody>
          <ModalFooter><Button color="secondary" outline onClick={() => h.setDetail(null)}>{tx('page.obligations.button.close')}</Button></ModalFooter>
        </Modal>
      )}

      <Confirmation open={Boolean(h.toDelete)} setOpen={(value) => { if (!value) h.setToDelete(null); }} textLegend={h.toDelete ? h.toDelete.name : ''} fnOnOk={h.confirmRemove} />
    </Row>
  );
};

export default Content;
