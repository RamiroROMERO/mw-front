import { Alert, Badge, Button, Card, CardBody, Modal, ModalBody, ModalFooter, ModalHeader, Nav, NavItem, NavLink, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import classnames from 'classnames';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import DateCalendar from '@Components/dateCalendar';
import ViewModal from '@Components/modal';
import { showDate } from '@Helpers/companyDate';
import { formatNumber } from '@Helpers/Utils';
import { MonthPicker } from '../deferrals/Content';
import { useLoans } from './useLoans';
import { KIND_LABEL, METHODS, canCancel, canDisburse, stateColor, stateLabelId } from './loanRules';

const money = (value) => formatNumber(Number(value || 0), '', 2);

const Content = ({ setLoading }) => {
  const t = useIntl();
  const h = useLoans({ setLoading });
  const tx = (id) => t.formatMessage({ id });
  const e = h.editing;
  const err = (name) => (e?.errors?.[name] ? e.errors[name] : undefined);
  const set = (event) => h.changeField(event.target.name, event.target.value);

  const scheduleTable = (rows) => (
    <Table size="sm" responsive>
      <thead><tr><th>#</th><th>{tx('page.loans.col.dueDate')}</th><th className="text-end">{tx('page.loans.col.principal')}</th><th className="text-end">{tx('page.loans.col.interest')}</th><th className="text-end">{tx('page.loans.col.total')}</th><th className="text-end">{tx('page.loans.col.installmentsPaid')}</th><th className="text-end">{tx('page.loans.col.paidValue')}</th><th className="text-end">{tx('page.loans.col.installmentsPending')}</th><th className="text-end">{tx('page.loans.col.pendingValue')}</th><th className="text-end">{tx('page.loans.col.balance')}</th>{rows[0]?.state !== undefined && <th>{tx('page.loans.col.state')}</th>}</tr></thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.number}>
            <td>{r.number}</td><td>{showDate(r.dueDate)}</td><td className="text-end">{money(r.principal)}</td><td className="text-end">{money(r.interest)}</td><td className="text-end">{money(r.total)}</td><td className="text-end">{money(r.balanceAfter)}</td>
            {r.state !== undefined && <td><Badge color={stateColor(r.state)}>{stateLabelId(r.state) ? tx(stateLabelId(r.state)) : r.state}</Badge>{r.pdaNumber ? ` ${r.pdaNumber}` : ''}</td>}
          </tr>
        ))}
      </tbody>
    </Table>
  );

  const loansTab = (
    <>
      <div className="mb-2"><Button color="primary" size="sm" onClick={h.openNew}>{tx('page.loans.button.new')}</Button></div>
      <Table size="sm" responsive hover>
        <thead>
          <tr><th>{tx('page.loans.col.name')}</th><th>{tx('page.loans.col.lender')}</th><th className="text-end">{tx('page.loans.col.principal')}</th><th className="text-end">{tx('page.loans.col.rate')}</th><th className="text-end">{tx('page.loans.col.term')}</th><th>{tx('page.loans.col.firstDue')}</th><th>{tx('page.loans.col.state')}</th><th /></tr>
        </thead>
        <tbody>
          {h.loans.length === 0 && <tr><td colSpan={8} className="text-center text-muted">{tx('page.loans.empty')}</td></tr>}
          {h.loans.map((row) => (
            <tr key={row.id}>
              <td>{row.name}</td><td>{row.lender}</td><td className="text-end">{money(row.principal)}</td><td className="text-end">{row.annualRate}%</td><td className="text-end">{row.termMonths}</td><td>{showDate(row.firstDueDate)}</td>
              <td><Badge color={stateColor(row.state)}>{stateLabelId(row.state) ? tx(stateLabelId(row.state)) : row.state}</Badge></td>
              <td className="text-end text-nowrap">
                <Button size="xs" color="info" outline className="me-1" onClick={() => h.openDetail(row)}>{tx('page.loans.button.detail')}</Button>
                <Button size="xs" color="primary" outline className="me-1" onClick={() => h.openEdit(row)}>{tx('page.loans.button.edit')}</Button>
                {canDisburse(row) && <Button size="xs" color="success" outline className="me-1" onClick={() => h.setConfirm({ kind: 'disburse', row })}>{tx('page.loans.button.disburse')}</Button>}
                {h.canDelete && canCancel(row) && <Button size="xs" color="danger" outline onClick={() => h.setConfirm({ kind: 'cancel', row })}>{tx('page.loans.button.cancel')}</Button>}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );

  const processTab = (
    <>
      <Row className="align-items-end">
        <Colxx xxs="12" md="3"><MonthPicker label="page.loans.field.period" value={h.period} onChange={h.changePeriod} error={h.periodError} /></Colxx>
        <Colxx xxs="12" md="9" className="mb-3">
          <Button color="primary" className="me-2" disabled={!!h.periodError || h.pendingCount === 0} onClick={() => h.setConfirmRun(true)}>{tx('page.loans.button.run')} ({h.pendingCount})</Button>
          <Button color="secondary" outline size="sm" className="me-1" disabled={!!h.periodError} onClick={() => h.exportReport('pdf')}>{tx('page.loans.button.pdf')}</Button>
          <Button color="secondary" outline size="sm" disabled={!!h.periodError} onClick={() => h.exportReport('xlsx')}>{tx('page.loans.button.excel')}</Button>
        </Colxx>
      </Row>
      {h.result && (
        <Alert color={h.result.failed.length ? 'warning' : 'success'} className="py-2">
          {t.formatMessage({ id: 'page.loans.result' }, { posted: h.result.posted.length, existing: h.result.existing.length, failed: h.result.failed.length })}
          {h.result.failed.map((item, i) => <div key={i} className="small">{item.name}: {item.message || item.error}</div>)}
        </Alert>
      )}
      <h6>{tx('page.loans.preview')}</h6>
      <Table size="sm" responsive>
        <thead><tr><th>{tx('page.loans.col.type')}</th><th>{tx('page.loans.col.name')}</th><th>#</th><th>{tx('page.loans.col.date')}</th><th className="text-end">{tx('page.loans.col.principal')}</th><th className="text-end">{tx('page.loans.col.interest')}</th><th className="text-end">{tx('page.loans.col.amount')}</th></tr></thead>
        <tbody>
          {h.preview.length === 0 && <tr><td colSpan={11} className="text-center text-muted">{tx('page.loans.empty')}</td></tr>}
          {h.preview.map((item, i) => (
            <tr key={`${item.kind}-${item.loanId}-${i}`}>
              <td>{tx(KIND_LABEL[item.kind])}</td><td>{item.name}</td><td>{item.number || ''}</td><td>{showDate(item.date)}</td>
              <td className="text-end">{item.kind === 'INSTALLMENT' ? money(item.principal) : ''}</td><td className="text-end">{item.kind === 'INSTALLMENT' ? money(item.interest) : ''}</td><td className="text-end">{money(item.amount)}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      <h6 className="mt-3">{tx('page.loans.report')}</h6>
      <Table size="sm" responsive>
        <thead><tr><th>{tx('page.loans.col.name')}</th><th className="text-end">{tx('page.loans.col.principal')}</th><th className="text-end">{tx('page.loans.col.paidCapital')}</th><th className="text-end">{tx('page.loans.col.paidInterest')}</th><th className="text-end">{tx('page.loans.col.balance')}</th><th className="text-end">{tx('page.loans.col.shortTerm')}</th><th className="text-end">{tx('page.loans.col.longTerm')}</th></tr></thead>
        <tbody>
          {h.report.length === 0 && <tr><td colSpan={7} className="text-center text-muted">{tx('page.loans.empty')}</td></tr>}
          {h.report.map((r) => (
            <tr key={r.id}><td>{r.name}</td><td className="text-end">{money(r.principal)}</td><td className="text-end">{money(r.paidCapital)}</td><td className="text-end">{money(r.paidInterest)}</td><td className="text-end">{r.installmentsPaid || 0}</td><td className="text-end">{money(r.paidValue)}</td><td className="text-end">{r.installmentsPending || 0}</td><td className="text-end">{money(r.pendingValue)}</td><td className="text-end">{money(r.balance)}</td><td className="text-end">{money(r.shortTerm)}</td><td className="text-end">{money(r.longTerm)}</td></tr>
          ))}
        </tbody>
      </Table>
    </>
  );

  const editModal = e && (
    <Modal isOpen toggle={() => h.setEditing(null)} size="xl" backdrop="static">
      <ModalHeader toggle={() => h.setEditing(null)}>{tx('page.loans.modal.loan')}</ModalHeader>
      <ModalBody>
        {e.locked && <Alert color="info" className="py-2">{tx('page.loans.locked')}</Alert>}
        <h6 className="text-muted text-uppercase mt-2">{tx('page.loans.section.identity')}</h6>
        <Row>
          <Colxx xxs="12" md="4"><InputField name="name" label="page.loans.col.name" value={e.form.name} onChange={set} maxLength={80} feedbackText={err('name')} /></Colxx>
          <Colxx xxs="12" md="4"><InputField name="lender" label="page.loans.col.lender" value={e.form.lender} onChange={set} maxLength={80} feedbackText={err('lender')} /></Colxx>
          <Colxx xxs="12" md="4"><InputField name="contractNumber" label="page.loans.field.contract" value={e.form.contractNumber} onChange={set} maxLength={40} feedbackText={err('contractNumber')} /></Colxx>
        </Row>
        <h6 className="text-muted text-uppercase mt-2">{tx('page.loans.section.terms')}</h6>
        <Row>
          <Colxx xxs="12" md="3"><InputField name="principal" label="page.loans.col.principal" value={e.form.principal} onChange={set} type="number" step="0.01" min={0} feedbackText={err('principal')} /></Colxx>
          <Colxx xxs="12" md="3"><InputField name="annualRate" label="page.loans.field.annualRate" value={e.form.annualRate} onChange={set} type="number" step="0.0001" min={0} max={100} feedbackText={err('annualRate')} /></Colxx>
          <Colxx xxs="12" md="3"><InputField name="termMonths" label="page.loans.col.term" value={e.form.termMonths} onChange={set} type="number" min={1} feedbackText={err('termMonths')} /></Colxx>
          <Colxx xxs="12" md="3"><SearchSelect label="page.loans.field.method" name="method" inputValue={e.form.method} options={METHODS.map((m) => ({ value: m.id, label: tx(m.name) }))} onChange={set} feedbackText={err('method')} /></Colxx>
        </Row>
        <h6 className="text-muted text-uppercase mt-2">{tx('page.loans.section.dates')}</h6>
        <Row>
          <Colxx xxs="12" md="6"><DateCalendar label="page.loans.field.disbursementDate" name="disbursementDate" value={e.form.disbursementDate} onChange={set} feedbackText={err('disbursementDate')} /></Colxx>
          <Colxx xxs="12" md="6"><DateCalendar label="page.loans.col.firstDue" name="firstDueDate" value={e.form.firstDueDate} onChange={set} minDate={e.form.disbursementDate} feedbackText={err('firstDueDate')} /></Colxx>
        </Row>
        <h6 className="text-muted text-uppercase mt-2">{tx('page.loans.section.accountsBank')}</h6>
        <Row>
          <Colxx xxs="12" md="6"><SearchSelect label="page.loans.field.bankCta" name="bankCta" inputValue={e.form.bankCta} options={h.accounts} onChange={set} feedbackText={err('bankCta')} /></Colxx>
          <Colxx xxs="12" md="6"><SearchSelect label="page.loans.field.interestCta" name="interestCta" inputValue={e.form.interestCta} options={h.accounts} onChange={set} feedbackText={err('interestCta')} /></Colxx>
        </Row>
        <h6 className="text-muted text-uppercase mt-2">{tx('page.loans.section.accountsLiability')}</h6>
        <Row>
          <Colxx xxs="12" md="6"><SearchSelect label="page.loans.field.shortCta" name="shortCta" inputValue={e.form.shortCta} options={h.accounts} onChange={set} feedbackText={err('shortCta')} /></Colxx>
          <Colxx xxs="12" md="6"><SearchSelect label="page.loans.field.longCta" name="longCta" inputValue={e.form.longCta} options={h.accounts} onChange={set} feedbackText={err('longCta')} /></Colxx>
        </Row>
        <Button size="sm" color="info" outline className="mb-2" onClick={h.previewSchedule}>{tx('page.loans.button.previewSchedule')}</Button>
        {e.schedule.length > 0 && scheduleTable(e.schedule)}
      </ModalBody>
      <ModalFooter>
        <Button color="secondary" outline onClick={() => h.setEditing(null)}>{tx('page.loans.button.close')}</Button>
        <Button color="primary" onClick={h.save}>{tx('page.loans.button.save')}</Button>
      </ModalFooter>
    </Modal>
  );

  const detailModal = h.detail && (
    <Modal isOpen toggle={() => h.setDetail(null)} size="xl">
      <ModalHeader toggle={() => h.setDetail(null)}>{h.detail.loan?.name}</ModalHeader>
      <ModalBody>
        <h6>{tx('page.loans.installments')}</h6>
        {scheduleTable(h.detail.installments)}
        <h6 className="mt-3">{tx('page.loans.runs')}</h6>
        <Table size="sm" responsive>
          <thead><tr><th>{tx('page.loans.col.type')}</th><th>{tx('page.loans.field.period')}</th><th>#</th><th className="text-end">{tx('page.loans.col.amount')}</th><th>{tx('page.loans.col.entry')}</th><th>{tx('page.loans.col.state')}</th><th /></tr></thead>
          <tbody>
            {h.detail.runs.length === 0 && <tr><td colSpan={7} className="text-center text-muted">{tx('page.loans.empty')}</td></tr>}
            {h.detail.runs.map((run) => (
              <tr key={run.id}>
                <td>{tx(KIND_LABEL[run.kind] || 'page.loans.kind.installment')}</td><td>{run.periodKey}</td><td>{run.installmentNumber || ''}</td><td className="text-end">{money(run.amount)}</td><td>{run.pdaNumber || ''}</td>
                <td><Badge color={stateColor(run.state)}>{stateLabelId(run.state) ? tx(stateLabelId(run.state)) : run.state}</Badge></td>
                <td className="text-end">{h.canDelete && run.state === 'POSTED' && <Button size="xs" color="danger" outline onClick={() => h.setVoiding({ ...run, runId: run.id, name: h.detail.loan?.name })}>{tx('page.loans.button.void')}</Button>}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </ModalBody>
      <ModalFooter><Button color="secondary" outline onClick={() => h.setDetail(null)}>{tx('page.loans.button.close')}</Button></ModalFooter>
    </Modal>
  );

  return (
    <Row>
      <Colxx xxs="12">
        <Card><CardBody>
          <Nav tabs className="mb-3">
            {['loans', 'process'].map((key) => (
              <NavItem key={key}><NavLink className={classnames({ active: h.tab === key })} style={{ cursor: 'pointer' }} onClick={() => h.setTab(key)}>{tx(`page.loans.tab.${key}`)}</NavLink></NavItem>
            ))}
          </Nav>
          {h.tab === 'loans' ? loansTab : processTab}
        </CardBody></Card>
      </Colxx>
      {editModal}
      {detailModal}
      {h.confirmRun && (
        <Modal isOpen toggle={() => h.setConfirmRun(false)}>
          <ModalHeader>{tx('page.loans.confirm.runTitle')}</ModalHeader>
          <ModalBody>{tx('page.loans.confirm.run')} <b>{String(h.period).split('-').reverse().join('/')}</b> ({h.pendingCount})</ModalBody>
          <ModalFooter><Button color="secondary" outline onClick={() => h.setConfirmRun(false)}>{tx('page.loans.button.no')}</Button><Button color="primary" onClick={() => { h.setConfirmRun(false); h.runMonth(); }}>{tx('page.loans.button.yes')}</Button></ModalFooter>
        </Modal>
      )}
      {h.confirm && (
        <Modal isOpen toggle={() => h.setConfirm(null)}>
          <ModalHeader>{tx(`page.loans.confirm.${h.confirm.kind}Title`)}</ModalHeader>
          <ModalBody>{tx(`page.loans.confirm.${h.confirm.kind}`)} <b>{h.confirm.row.name}</b></ModalBody>
          <ModalFooter><Button color="secondary" outline onClick={() => h.setConfirm(null)}>{tx('page.loans.button.no')}</Button><Button color={h.confirm.kind === 'cancel' ? 'danger' : 'primary'} onClick={h.doConfirm}>{tx('page.loans.button.yes')}</Button></ModalFooter>
        </Modal>
      )}
      {h.voiding && (
        <Modal isOpen toggle={() => h.setVoiding(null)}>
          <ModalHeader>{tx('page.loans.confirm.voidTitle')}</ModalHeader>
          <ModalBody>{tx('page.loans.confirm.void')} <b>{h.voiding.name}</b> ({h.voiding.periodKey})</ModalBody>
          <ModalFooter><Button color="secondary" outline onClick={() => h.setVoiding(null)}>{tx('page.loans.button.no')}</Button><Button color="danger" onClick={h.voidRun}>{tx('page.loans.button.yes')}</Button></ModalFooter>
        </Modal>
      )}
      <ViewModal {...h.propsToModalViewPdf} />
    </Row>
  );
};

export default Content;
