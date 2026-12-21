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
import { SITUATIONS, STATES, daysText, fieldsOf, reconcileColor, situationColor, stateColor, todayText, yearOptions } from './declarationRules';
import { useDeclarations } from './useDeclarations';

const WEEK_DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const money = (v) => (v === null || v === undefined ? '—' : formatNumber(v));

const Content = ({ setLoading }) => {
  const t = useIntl();
  const h = useDeclarations({ setLoading });
  const tx = (id, values) => t.formatMessage({ id }, values);
  const f = h.form;
  const fi = h.filing;
  const pa = h.paying;
  const ge = h.generate;
  const typeOpts = h.types.map((x) => ({ value: x.id, label: x.name }));
  const stateOpts = STATES.map((s) => ({ value: s, label: tx(`page.declarations.state.${s}`) }));
  const yearOpts = yearOptions().map((y) => ({ value: String(y), label: String(y) }));
  const all = { value: '', label: tx('page.declarations.filter.all') };
  const situationBadge = (row) => (row.state === 'PENDING' ? <Badge color={situationColor(row.situation)}>{tx(`page.declarations.situation.${row.situation}`)}</Badge> : <span className="text-muted">—</span>);
  const stateBadge = (row) => <Badge color={stateColor(row.state)}>{tx(`page.declarations.state.${row.state}`)}</Badge>;
  const period = (row) => `${showDate(row.periodStart)} - ${showDate(row.periodEnd)}`;
  const [yy, mm] = h.month.split('-').map(Number);
  const rawMonthTitle = new Date(yy, mm - 1, 1).toLocaleDateString(t.locale, { month: 'long', year: 'numeric' });
  const monthTitle = rawMonthTitle.charAt(0).toUpperCase() + rawMonthTitle.slice(1);
  const todayKey = todayText();
  const amountFields = (fields, values, errors, onChange, prefix) => fields.map((k) => (
    <Colxx xxs="12" md="4" key={k}>
      <InputField label={`page.declarations.field.${k}`} name={k} type="number" value={values[k]} onChange={(ev) => onChange(`${prefix}${k}`, ev.target.value)} feedbackText={errors[k]} />
    </Colxx>
  ));

  return (
    <Row>
      <Colxx xxs="12">
        <Row className="mb-3">
          {SITUATIONS.filter((s) => s !== 'CLOSED').map((s) => (
            <Colxx key={s} xxs="6" md="3" className="mb-2">
              <Card className={h.filters.situation === s ? 'border border-primary' : ''} style={{ cursor: 'pointer' }} onClick={() => { h.setTab('list'); h.changeFilter('situation', h.filters.situation === s ? '' : s); }}>
                <CardBody className="py-2 text-center">
                  <div className="h3 mb-0">{h.summary[s === 'TODAY' ? 'today' : s.toLowerCase()] ?? 0}</div>
                  <Badge color={situationColor(s)}>{tx(`page.declarations.situation.${s}`)}</Badge>
                </CardBody>
              </Card>
            </Colxx>
          ))}
        </Row>

        <Nav tabs className="mb-2">
          {['list', 'calendar'].map((k) => <NavItem key={k}><NavLink active={h.tab === k} onClick={() => h.setTab(k)} style={{ cursor: 'pointer' }}>{tx(`page.declarations.tab.${k}`)}</NavLink></NavItem>)}
        </Nav>

        {h.tab === 'list' && (
          <Card><CardBody>
            <Row className="align-items-end mb-2">
              <Colxx xxs="6" md="2"><SearchSelect label="page.declarations.field.year" name="year" inputValue={h.filters.year} options={[all, ...yearOpts]} onChange={(ev) => h.changeFilter('year', ev.target.value)} /></Colxx>
              <Colxx xxs="6" md="3"><SearchSelect label="page.declarations.field.type" name="typeId" inputValue={h.filters.typeId} options={[all, ...typeOpts]} onChange={(ev) => h.changeFilter('typeId', ev.target.value)} /></Colxx>
              <Colxx xxs="6" md="2"><SearchSelect label="page.declarations.field.state" name="state" inputValue={h.filters.state} options={[all, ...stateOpts]} onChange={(ev) => h.changeFilter('state', ev.target.value)} /></Colxx>
              <Colxx xxs="6" md="2"><InputField label="page.declarations.field.search" name="search" value={h.filters.search} onChange={(ev) => h.changeFilter('search', ev.target.value)} /></Colxx>
              <Colxx xxs="12" md="3" className="text-end">
                <Button color="primary" outline className="me-1" onClick={h.openGenerate}>{tx('page.declarations.button.generate')}</Button>
                <Button color="primary" onClick={h.openNew}>{tx('page.declarations.button.new')}</Button>
              </Colxx>
            </Row>
            <Table responsive hover size="sm">
              <thead><tr>
                <th>{tx('page.declarations.col.type')}</th><th>{tx('page.declarations.col.period')}</th><th>{tx('page.declarations.col.due')}</th><th>{tx('page.declarations.col.state')}</th>
                <th>{tx('page.declarations.col.situation')}</th><th className="text-end">{tx('page.declarations.col.payable')}</th><th />
              </tr></thead>
              <tbody>
                {h.rows.length === 0 && <tr><td colSpan={7} className="text-muted">{tx('page.declarations.empty')}</td></tr>}
                {h.rows.map((row) => {
                  const d = daysText(row.daysLeft);
                  return (
                    <tr key={row.id}>
                      <td><div>{row.typeName}</div>{row.receiptNumber && <div className="small text-muted">{tx('page.declarations.field.receiptNumber')}: {row.receiptNumber}</div>}</td>
                      <td>{period(row)}</td>
                      <td className={row.situation === 'OVERDUE' ? 'text-danger fw-bold' : ''}>{showDate(row.dueDate)}<div className="small">{row.state === 'PENDING' ? tx(d.id, d.values) : ''}</div></td>
                      <td>{stateBadge(row)}</td>
                      <td>{situationBadge(row)}</td>
                      <td className="text-end">{money(row.amountPayable)}</td>
                      <td className="text-end text-nowrap">
                        {row.state === 'PENDING' && <Button size="xs" color="success" outline className="me-1" onClick={() => h.openFile(row)}>{tx('page.declarations.button.file')}</Button>}
                        {row.state === 'FILED' && <Button size="xs" color="success" outline className="me-1" onClick={() => h.openPay(row)}>{tx('page.declarations.button.pay')}</Button>}
                        {row.state !== 'PENDING' && <Button size="xs" color="primary" outline className="me-1" onClick={() => h.reopen(row)}>{tx('page.declarations.button.reopen')}</Button>}
                        <Button size="xs" outline className="me-1" onClick={() => h.openDetail(row)}>{tx('page.declarations.button.detail')}</Button>
                        <Button size="xs" outline className="me-1" onClick={() => h.openEdit(row)}>{tx('page.declarations.button.edit')}</Button>
                        {row.state === 'PENDING' && <Button size="xs" outline color="danger" onClick={() => h.setToDelete(row)}>{tx('page.declarations.button.delete')}</Button>}
                      </td>
                    </tr>
                  );
                })}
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
              <Button outline size="sm" onClick={h.goToday}>{tx('page.declarations.button.today')}</Button>
            </div>
            <Table bordered size="sm" className="mb-0" style={{ tableLayout: 'fixed' }}>
              <thead><tr>{WEEK_DAYS.map((d) => <th key={d} className="text-center">{tx(`page.declarations.weekday.${d}`)}</th>)}</tr></thead>
              <tbody>
                {h.grid.map((week) => (
                  <tr key={week[0].date}>
                    {week.map((cell) => (
                      <td key={cell.date} style={{ height: 96, verticalAlign: 'top', opacity: cell.inMonth ? 1 : 0.45, background: cell.date === todayKey ? 'rgba(13,110,253,0.08)' : undefined }}>
                        <div className={`small ${cell.date === todayKey ? 'fw-bold text-primary' : 'text-muted'}`}>{cell.day}</div>
                        {(h.byDate[cell.date] || []).map((e) => (
                          <div key={e.id} className="small mb-1" title={`${e.name} · ${showDate(e.periodStart)} - ${showDate(e.periodEnd)}`}>
                            <Badge color={situationColor(e.situation)} style={{ whiteSpace: 'normal', textAlign: 'left' }}>{e.name}</Badge>
                          </div>
                        ))}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </Table>
            <div className="small text-muted mt-2">{tx('page.declarations.calendar.legend')}</div>
          </CardBody></Card>
        )}
      </Colxx>

      {ge && (
        <Modal isOpen toggle={() => h.setGenerate(null)}>
          <ModalHeader>{tx('page.declarations.title.generate')}</ModalHeader>
          <ModalBody>
            <p className="small text-muted">{tx('page.declarations.generate.help')}</p>
            <Row>
              <Colxx xxs="12" md="4"><InputField label="page.declarations.field.year" name="year" type="number" value={ge.form.year} onChange={(ev) => h.changeGenerate('year', ev.target.value)} feedbackText={ge.errors.year} /></Colxx>
              <Colxx xxs="12" md="8"><SearchSelect label="page.declarations.field.type" name="typeId" inputValue={ge.form.typeId} options={[{ value: '', label: tx('page.declarations.generate.allTypes') }, ...typeOpts]} onChange={(ev) => h.changeGenerate('typeId', ev.target.value)} /></Colxx>
            </Row>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" outline onClick={() => h.setGenerate(null)}>{tx('page.declarations.button.cancel')}</Button>
            <Button color="primary" onClick={h.saveGenerate}>{tx('page.declarations.button.generateConfirm')}</Button>
          </ModalFooter>
        </Modal>
      )}

      {f && (
        <Modal isOpen toggle={() => h.setForm(null)} size="lg">
          <ModalHeader>{tx(f.form.id ? 'page.declarations.title.edit' : 'page.declarations.title.new')}</ModalHeader>
          <ModalBody>
            {f.locked && <p className="small text-muted">{tx('page.declarations.edit.locked')}</p>}
            <Row>
              <Colxx xxs="12" md="12"><SearchSelect label="page.declarations.field.type" name="typeId" inputValue={f.form.typeId} options={typeOpts} isDisabled={f.locked} onChange={(ev) => h.changeForm('typeId', ev.target.value)} feedbackText={f.errors.typeId} /></Colxx>
              <Colxx xxs="12" md="4"><DateCalendar label="page.declarations.field.periodStart" name="periodStart" value={f.form.periodStart} disabled={f.locked} onChange={(ev) => h.changeForm('periodStart', ev.target.value)} feedbackText={f.errors.periodStart} /></Colxx>
              <Colxx xxs="12" md="4"><DateCalendar label="page.declarations.field.periodEnd" name="periodEnd" value={f.form.periodEnd} disabled={f.locked} onChange={(ev) => h.changeForm('periodEnd', ev.target.value)} feedbackText={f.errors.periodEnd} /></Colxx>
              <Colxx xxs="12" md="4"><DateCalendar label="page.declarations.field.dueDate" name="dueDate" value={f.form.dueDate} disabled={f.locked} onChange={(ev) => h.changeForm('dueDate', ev.target.value)} feedbackText={f.errors.dueDate} /></Colxx>
              <Colxx xxs="12"><InputField label="page.declarations.field.notes" name="notes" value={f.form.notes} maxLength={500} onChange={(ev) => h.changeForm('notes', ev.target.value)} feedbackText={f.errors.notes} /></Colxx>
            </Row>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" outline onClick={() => h.setForm(null)}>{tx('page.declarations.button.cancel')}</Button>
            <Button color="primary" onClick={h.save}>{tx('page.declarations.button.save')}</Button>
          </ModalFooter>
        </Modal>
      )}

      {fi && (
        <Modal isOpen toggle={() => h.setFiling(null)} size="lg">
          <ModalHeader>{tx('page.declarations.title.file')}: {fi.row.typeName} ({period(fi.row)})</ModalHeader>
          <ModalBody>
            <p className="small text-muted">{tx('page.declarations.file.help')}</p>
            <Row>
              <Colxx xxs="12" md="4"><DateCalendar label="page.declarations.field.filedDate" name="filedDate" value={fi.form.filedDate} onChange={(ev) => h.changeFile('filedDate', ev.target.value)} feedbackText={fi.errors.filedDate} /></Colxx>
              <Colxx xxs="12" md="4"><InputField label="page.declarations.field.receiptNumber" name="receiptNumber" value={fi.form.receiptNumber} maxLength={40} onChange={(ev) => h.changeFile('receiptNumber', ev.target.value)} feedbackText={fi.errors.receiptNumber} /></Colxx>
              <Colxx xxs="12" md="4"><InputField label="page.declarations.field.amountPayable" name="amountPayable" type="number" value={fi.form.amountPayable} onChange={(ev) => h.changeFile('amountPayable', ev.target.value)} feedbackText={fi.errors.amountPayable} /></Colxx>
            </Row>
            {fieldsOf(fi.row.source).length > 0 && (
              <>
                <div className="d-flex align-items-center justify-content-between mt-2 mb-1">
                  <h6 className="mb-0">{tx('page.declarations.file.figures')}</h6>
                  <Button size="xs" outline color="primary" onClick={h.loadFilingDraft}>{tx('page.declarations.button.useDraft')}</Button>
                </div>
                <Row>{amountFields(fieldsOf(fi.row.source), fi.form.declared, fi.errors, h.changeFile, 'declared.')}</Row>
              </>
            )}
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" outline onClick={() => h.setFiling(null)}>{tx('page.declarations.button.cancel')}</Button>
            <Button color="success" onClick={h.saveFile}>{tx('page.declarations.button.confirmFile')}</Button>
          </ModalFooter>
        </Modal>
      )}

      {pa && (
        <Modal isOpen toggle={() => h.setPaying(null)}>
          <ModalHeader>{tx('page.declarations.title.pay')}: {pa.row.typeName}</ModalHeader>
          <ModalBody>
            <Row>
              <Colxx xxs="12" md="6"><DateCalendar label="page.declarations.field.paidDate" name="paidDate" value={pa.form.paidDate} onChange={(ev) => h.changePay('paidDate', ev.target.value)} feedbackText={pa.errors.paidDate} /></Colxx>
              <Colxx xxs="12" md="6"><InputField label="page.declarations.field.amountPaid" name="amountPaid" type="number" value={pa.form.amountPaid} onChange={(ev) => h.changePay('amountPaid', ev.target.value)} feedbackText={pa.errors.amountPaid} /></Colxx>
            </Row>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" outline onClick={() => h.setPaying(null)}>{tx('page.declarations.button.cancel')}</Button>
            <Button color="success" onClick={h.savePay}>{tx('page.declarations.button.confirmPay')}</Button>
          </ModalFooter>
        </Modal>
      )}

      {h.detail && (
        <Modal isOpen toggle={() => h.setDetail(null)} size="lg">
          <ModalHeader>{h.detail.row.typeName} · {period(h.detail.row)}</ModalHeader>
          <ModalBody>
            <p className="mb-2">{stateBadge(h.detail.row)} {situationBadge(h.detail.row)} <span className="ms-2">{tx('page.declarations.col.due')}: {showDate(h.detail.row.dueDate)}</span></p>
            {h.detail.row.filedDate && <p className="mb-1 small">{tx('page.declarations.field.filedDate')}: {showDate(h.detail.row.filedDate)}{h.detail.row.receiptNumber ? ` · ${tx('page.declarations.field.receiptNumber')}: ${h.detail.row.receiptNumber}` : ''}</p>}
            {h.detail.row.paidDate && <p className="mb-1 small">{tx('page.declarations.field.paidDate')}: {showDate(h.detail.row.paidDate)} · {tx('page.declarations.field.amountPaid')}: {money(h.detail.row.amountPaid)}</p>}
            {h.detail.row.notes && <p className="text-muted">{h.detail.row.notes}</p>}
            {fieldsOf(h.detail.row.source).length > 0 && (
              <>
                <h6 className="mt-3">{tx('page.declarations.draft.title')}</h6>
                <p className="small text-muted">{tx('page.declarations.draft.help')}</p>
                <Table size="sm" responsive>
                  <thead><tr><th /><th className="text-end">{tx('page.declarations.draft.declared')}</th><th className="text-end">{tx('page.declarations.draft.books')}</th><th className="text-end">{tx('page.declarations.draft.difference')}</th></tr></thead>
                  <tbody>
                    {h.detail.loading && <tr><td colSpan={4} className="text-muted">{tx('page.declarations.draft.loading')}</td></tr>}
                    {fieldsOf(h.detail.row.source).map((k) => {
                      const diff = h.detail.draft?.differences?.[k];
                      return (
                        <tr key={k}>
                          <td>{tx(`page.declarations.field.${k}`)}</td>
                          <td className="text-end">{money(h.detail.row[k])}</td>
                          <td className="text-end">{money(h.detail.draft?.draft?.[k])}</td>
                          <td className={`text-end ${diff ? 'text-danger fw-bold' : ''}`}>{diff === undefined ? '—' : money(diff)}</td>
                        </tr>
                      );
                    })}
                    {h.detail.row.source === 'ISV' && h.detail.draft?.draft && (
                      <tr><td>{tx('page.declarations.draft.balance')}</td><td /><td className="text-end fw-bold">{money(h.detail.draft.draft.balance)}</td><td /></tr>
                    )}
                  </tbody>
                </Table>
                {h.detail.row.source === 'WITHHOLDING' && (h.detail.draft?.draft?.detail || []).length > 0 && (
                  <Table size="sm" responsive>
                    <thead><tr><th>{tx('page.declarations.draft.tax')}</th><th className="text-end">{tx('page.declarations.draft.base')}</th><th className="text-end">{tx('page.declarations.draft.withheld')}</th></tr></thead>
                    <tbody>{h.detail.draft.draft.detail.map((d) => <tr key={d.taxName}><td>{d.taxName}</td><td className="text-end">{money(d.base)}</td><td className="text-end">{money(d.total)}</td></tr>)}</tbody>
                  </Table>
                )}
              </>
            )}
            {h.detail.reconcile?.reconcilable && (
              <>
                <h6 className="mt-3">{tx('page.declarations.reconcile.title')} {h.detail.reconcile.balanced && <Badge color="success">{tx('page.declarations.reconcile.balanced')}</Badge>}</h6>
                <p className="small text-muted">{tx('page.declarations.reconcile.help')}</p>
                <Table size="sm" responsive>
                  <thead><tr>
                    <th /><th className="text-end">{tx('page.declarations.draft.books')}</th><th className="text-end">{tx('page.declarations.reconcile.ledger')}</th><th className="text-end">{tx('page.declarations.draft.declared')}</th>
                    <th className="text-end">{tx('page.declarations.reconcile.diffLedger')}</th><th className="text-end">{tx('page.declarations.reconcile.diffDeclared')}</th><th />
                  </tr></thead>
                  <tbody>
                    {h.detail.reconcile.rows.map((r) => (
                      <tr key={r.key}>
                        <td>{tx(`page.declarations.field.${r.key}`)}</td>
                        <td className="text-end">{money(r.books)}</td>
                        <td className="text-end">{money(r.ledger)}{r.ledgerOther ? <div className="small text-muted">{tx(`page.declarations.reconcile.other.${r.role === 'ISV_PURCHASES' ? 'credit' : 'debit'}`)}: {money(r.ledgerOther)}</div> : null}</td>
                        <td className="text-end">{money(r.declared)}</td>
                        <td className={`text-end ${r.diffBooksLedger ? 'text-danger fw-bold' : ''}`}>{money(r.diffBooksLedger)}</td>
                        <td className={`text-end ${r.diffBooksDeclared ? 'text-danger fw-bold' : ''}`}>{money(r.diffBooksDeclared)}</td>
                        <td><Badge color={reconcileColor(r.state)}>{tx(`page.declarations.reconcile.state.${r.state}`)}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                {h.detail.reconcile.rows.some((r) => r.state === 'NO_ACCOUNTS') && <p className="small text-muted">{tx('page.declarations.reconcile.noAccounts')}</p>}
              </>
            )}
            <AttachmentsPanel documentType="TAX_DECLARATION" documentId={h.detail.row.id} canUpload={h.attachAccess.canUpload} canDelete={h.attachAccess.canDelete} />
          </ModalBody>
          <ModalFooter><Button color="secondary" outline onClick={() => h.setDetail(null)}>{tx('page.declarations.button.close')}</Button></ModalFooter>
        </Modal>
      )}

      <Confirmation open={Boolean(h.toDelete)} setOpen={(value) => { if (!value) h.setToDelete(null); }} textLegend={h.toDelete ? `${h.toDelete.typeName} ${period(h.toDelete)}` : ''} fnOnOk={h.confirmRemove} />
    </Row>
  );
};

export default Content;
