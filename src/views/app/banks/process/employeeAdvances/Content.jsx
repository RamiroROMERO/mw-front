import { Fragment, useState } from 'react';
import { Badge, Button, Card, CardBody, Input, Modal, ModalBody, ModalFooter, ModalHeader, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import DateCalendar from '@Components/dateCalendar';
import ApprovalPanel from '@Components/approvals/ApprovalPanel';
import ScreenAttachments from '@Components/attachments/ScreenAttachments';
import ModalView from '@Components/modal';
import Confirmation from '@Containers/ui/confirmationMsg';
import { showDate } from '@Helpers/companyDate';
import { formatNumber } from '@Helpers/Utils';
import { KINDS, PRIVILEGE, STATES, balanceKind, stateColor, todayText } from './employeeAdvanceRules';
import { useEmployeeAdvances } from './useEmployeeAdvances';

const money = (v) => formatNumber(Number(v) || 0);

const Content = ({ setLoading }) => {
  const t = useIntl();
  const h = useEmployeeAdvances({ setLoading });
  const tx = (id, values) => t.formatMessage({ id }, values);
  const a = h.actions;
  const adv = h.advance;
  const [openRows, setOpenRows] = useState({}); // gastos con el comprobante desplegado
  const stateBadge = (state) => <Badge color={stateColor(state)}>{tx(`page.employeeAdvances.state.${state}`)}</Badge>;
  const kindOpts = KINDS.map((k) => ({ value: k, label: tx(`page.employeeAdvances.kind.${k}`) }));
  const vo = h.voiding;
  const lk = h.linking;
  const err = (key) => key && tx(key);

  // ---------- Lista ----------
  if (h.view === 'list') {
    const employeeOpts = [{ value: '', label: tx('page.employeeAdvances.filter.allEmployees') }, ...h.employees];
    const stateOpts = [{ value: '', label: tx('page.employeeAdvances.filter.all') }, ...STATES.map((s) => ({ value: s, label: tx(`page.employeeAdvances.state.${s}`) }))];
    return (
      <Row>
        <Colxx xxs="12">
          <Card className="mb-3"><CardBody>
            <Row className="align-items-end">
              <Colxx xxs="12" md="4"><SearchSelect label="page.employeeAdvances.field.employee" name="employeeId" inputValue={h.filters.employeeId} options={employeeOpts} onChange={(ev) => h.changeFilter('employeeId', ev.target.value)} /></Colxx>
              <Colxx xxs="12" md="3"><SearchSelect label="page.employeeAdvances.field.state" name="state" inputValue={h.filters.state} options={stateOpts} onChange={(ev) => h.changeFilter('state', ev.target.value)} /></Colxx>
              <Colxx xxs="12" md="5" className="text-end mb-3">
                {h.screen.fnCreate && <Button color="primary" onClick={h.openNew}><i className="bi bi-plus-lg" /> {tx('page.employeeAdvances.button.new')}</Button>}
              </Colxx>
            </Row>
            <Table hover responsive size="sm">
              <thead><tr>
                <th>{tx('page.employeeAdvances.table.number')}</th><th>{tx('page.employeeAdvances.table.date')}</th><th>{tx('page.employeeAdvances.table.employee')}</th><th>{tx('page.employeeAdvances.table.kind')}</th>
                <th>{tx('page.employeeAdvances.table.purpose')}</th><th className="text-end">{tx('page.employeeAdvances.table.amount')}</th><th className="text-end">{tx('page.employeeAdvances.table.balance')}</th>
                <th>{tx('page.employeeAdvances.table.state')}</th><th />
              </tr></thead>
              <tbody>
                {h.rows.length === 0 && <tr><td colSpan="9" className="text-center text-muted">{tx('page.employeeAdvances.empty')}</td></tr>}
                {h.rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.id}</td><td>{showDate(r.date)}</td><td>{r.employeeName}</td><td>{tx(`page.employeeAdvances.kind.${r.kind}`)}</td><td>{r.purpose}</td>
                    <td className="text-end">{money(r.amount)}</td><td className="text-end">{r.settledPda > 0 ? money(r.balance) : '-'}</td><td>{stateBadge(r.state)}</td>
                    <td className="text-end"><Button size="sm" color="primary" outline onClick={() => h.open(r.id)}>{tx('page.employeeAdvances.button.open')}</Button></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardBody></Card>
        </Colxx>
        <ModalView {...h.propsToModalViewPdf} />
      </Row>
    );
  }

  // ---------- Editor ----------
  const kindOfBalance = adv ? balanceKind(adv) : 'open';
  const movementLabel = (m) => `${tx(`page.employeeAdvances.movement.${m.kind}`)} · ${tx(`page.employeeAdvances.source.${m.source}`)} #${m.sourceId}`;

  return (
    <Row>
      <Colxx xxs="12">
        <Card className="mb-3"><CardBody>
          <div className="d-flex flex-wrap align-items-center mb-3">
            <h5 className="mb-0 me-3">{adv?.id ? tx('page.employeeAdvances.title.number', { id: adv.id }) : tx('page.employeeAdvances.title.new')}</h5>
            {adv?.id && stateBadge(adv.state)}
            {adv?.state === 'VOIDED' && adv.voidReason && <span className="ms-3 small text-danger">{adv.voidReason}</span>}
            <div className="ms-auto"><Button color="secondary" outline size="sm" onClick={h.backToList}><i className="bi bi-arrow-left" /> {tx('page.employeeAdvances.button.back')}</Button></div>
          </div>
          <Row>
            <Colxx xxs="12" md="3"><DateCalendar label="page.employeeAdvances.field.date" name="date" value={h.header.date} disabled={!a.edit} onChange={(ev) => h.changeHeader('date', ev.target.value)} feedbackText={err(h.errors.date)} invalid={!!h.errors.date} /></Colxx>
            <Colxx xxs="12" md="5"><SearchSelect label="page.employeeAdvances.field.employee" name="employeeId" inputValue={h.header.employeeId} options={h.employees} isDisabled={!a.edit} onChange={(ev) => h.changeHeader('employeeId', ev.target.value)} invalid={!!h.errors.employeeId} feedbackText={err(h.errors.employeeId)} /></Colxx>
            <Colxx xxs="12" md="2"><SearchSelect label="page.employeeAdvances.field.kind" name="kind" inputValue={h.header.kind} options={kindOpts} isDisabled={!a.edit} onChange={(ev) => h.changeHeader('kind', ev.target.value)} /></Colxx>
            <Colxx xxs="12" md="2"><InputField label="page.employeeAdvances.field.amount" name="amount" value={h.header.amount} maxLength={15} disabled={!a.edit} onChange={(ev) => h.changeHeader('amount', ev.target.value)} invalid={!!h.errors.amount} feedbackText={err(h.errors.amount)} /></Colxx>
          </Row>
          <Row>
            <Colxx xxs="12" md="6"><InputField label="page.employeeAdvances.field.purpose" name="purpose" value={h.header.purpose} maxLength={200} disabled={!a.edit} onChange={(ev) => h.changeHeader('purpose', ev.target.value)} invalid={!!h.errors.purpose} feedbackText={err(h.errors.purpose)} /></Colxx>
            <Colxx xxs="12" md="3"><DateCalendar label="page.employeeAdvances.field.tripFrom" name="tripFrom" value={h.header.tripFrom} disabled={!a.edit} onChange={(ev) => h.changeHeader('tripFrom', ev.target.value)} invalid={!!h.errors.tripFrom} feedbackText={err(h.errors.tripFrom)} /></Colxx>
            <Colxx xxs="12" md="3"><DateCalendar label="page.employeeAdvances.field.tripTo" name="tripTo" value={h.header.tripTo} disabled={!a.edit} onChange={(ev) => h.changeHeader('tripTo', ev.target.value)} invalid={!!h.errors.tripTo} feedbackText={err(h.errors.tripTo)} /></Colxx>
          </Row>
          <div className="d-flex flex-wrap gap-2 mt-2">
            {a.edit && (h.screen.fnCreate || h.screen.fnUpdate) && <Button color="primary" onClick={h.save}><i className="bi bi-save" /> {tx('page.employeeAdvances.button.save')}</Button>}
            {a.submit && h.screen.fnUpdate && <Button color="success" onClick={h.submit}><i className="bi bi-send" /> {tx('page.employeeAdvances.button.submit')}</Button>}
            {a.print && <Button color="secondary" outline onClick={() => h.print('request')}><i className="bi bi-printer" /> {tx('page.employeeAdvances.button.printRequest')}</Button>}
            {a.printSettlement && <Button color="secondary" outline onClick={() => h.print('settlement')}><i className="bi bi-printer" /> {tx('page.employeeAdvances.button.printSettlement')}</Button>}
            {a.void && h.screen.fnUpdate && <Button color="danger" outline onClick={h.openVoid}>{tx('page.employeeAdvances.button.void')}</Button>}
            {a.remove && h.screen.fnDelete && <Button color="danger" outline onClick={() => h.setConfirmRemove(true)}><i className="bi bi-trash" /> {tx('page.employeeAdvances.button.delete')}</Button>}
          </div>
          {adv?.id && <div className="mt-3"><ApprovalPanel documentType="EMPADV" documentId={adv.id} refreshKey={h.approvalVersion} onChanged={h.refreshApproval} /></div>}
        </CardBody></Card>

        {adv?.id && ['APPROVED', 'SETTLED'].includes(adv.state) && (
          <>
            <Card className="mb-3"><CardBody>
              <h6>{tx('page.employeeAdvances.section.balance')}</h6>
              <Row className="text-center">
                {[['paid', adv.paid], ['justified', adv.justified], ['returned', adv.returned], ['reimbursed', adv.reimbursed]].map(([k, v]) => (
                  <Colxx xxs="6" md="3" key={k}><div className="small text-muted">{tx(`page.employeeAdvances.balance.${k}`)}</div><div className="h5">{money(v)}</div></Colxx>
                ))}
              </Row>
              <div className={`mt-2 text-center fw-bold ${kindOfBalance === 'even' ? 'text-success' : kindOfBalance === 'open' ? 'text-muted' : 'text-danger'}`}>
                {tx(`page.employeeAdvances.balance.msg.${kindOfBalance}`, { amount: money(Math.abs(adv.balance)) })}
              </div>
            </CardBody></Card>

            <Card className="mb-3"><CardBody>
              <div className="d-flex flex-wrap align-items-center mb-2">
                <h6 className="mb-0">{tx('page.employeeAdvances.section.movements')}</h6>
                <div className="ms-auto d-flex gap-2">
                  {a.linkPayment && h.screen.fnUpdate && <Button size="sm" color="primary" outline onClick={() => h.openLink('PAYMENT')}><i className="bi bi-link-45deg" /> {tx('page.employeeAdvances.button.linkPayment')}</Button>}
                  {a.linkReturn && h.screen.fnUpdate && <Button size="sm" color="primary" outline onClick={() => h.openLink('RETURN')}><i className="bi bi-link-45deg" /> {tx('page.employeeAdvances.button.linkReturn')}</Button>}
                  {a.linkReimbursement && h.screen.fnUpdate && <Button size="sm" color="primary" outline onClick={() => h.openLink('REIMBURSEMENT')}><i className="bi bi-link-45deg" /> {tx('page.employeeAdvances.button.linkReimbursement')}</Button>}
                </div>
              </div>
              <p className="small text-muted mb-2">{tx('page.employeeAdvances.movements.help')}</p>
              <Table size="sm" responsive>
                <thead><tr><th>{tx('page.employeeAdvances.table.movement')}</th><th>{tx('page.employeeAdvances.table.date')}</th><th className="text-end">{tx('page.employeeAdvances.table.amount')}</th><th /></tr></thead>
                <tbody>
                  {adv.movements.length === 0 && <tr><td colSpan="4" className="text-center text-muted">{tx('page.employeeAdvances.movements.empty')}</td></tr>}
                  {adv.movements.map((m) => (
                    <tr key={m.id}>
                      <td>{movementLabel(m)}</td><td>{showDate(m.date)}</td><td className="text-end">{money(m.amount)}</td>
                      <td className="text-end">{a.unlink && h.screen.fnUpdate && !(m.kind === 'PAYMENT' && adv.settledPda > 0) && <Button size="xs" color="danger" outline onClick={() => h.setUnlinkTarget(m)}>{tx('page.employeeAdvances.button.unlink')}</Button>}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </CardBody></Card>

            <Card className="mb-3"><CardBody>
              <div className="d-flex flex-wrap align-items-center mb-2">
                <h6 className="mb-0">{tx('page.employeeAdvances.section.expenses')}</h6>
                <span className="ms-3 small text-muted">{tx('page.employeeAdvances.expenses.total', { amount: money(h.expensesTotal) })}</span>
                {adv.settledPda > 0 && <span className="ms-3 small text-success">{tx('page.employeeAdvances.expenses.settled', { date: showDate(adv.settledDate), pda: adv.settledPda })}</span>}
              </div>
              {h.expenseErrors.list && <div className="text-danger small mb-1">{tx(h.expenseErrors.list)}</div>}
              <Table size="sm" responsive>
                <thead><tr>
                  <th style={{ minWidth: 160 }}>{tx('page.employeeAdvances.expense.category')}</th><th style={{ minWidth: 140 }}>{tx('page.employeeAdvances.expense.date')}</th><th>{tx('page.employeeAdvances.expense.description')}</th>
                  <th style={{ minWidth: 110 }}>{tx('page.employeeAdvances.expense.document')}</th><th>{tx('page.employeeAdvances.expense.supplier')}</th><th style={{ minWidth: 100 }} className="text-end">{tx('page.employeeAdvances.expense.amount')}</th><th />
                </tr></thead>
                <tbody>
                  {h.expenses.map((r, i) => {
                    const e = h.expenseErrors[i] || {};
                    const locked = !a.expenses;
                    return (
                      <Fragment key={r.id || `new-${i}`}>
                        <tr>
                          <td>
                            <Input type="select" bsSize="sm" value={r.categoryId} disabled={locked} invalid={!!e.categoryId} onChange={(ev) => h.changeExpense(i, 'categoryId', ev.target.value)}>
                              <option value="">{tx('page.employeeAdvances.expense.choose')}</option>
                              {h.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </Input>
                          </td>
                          <td><DateCalendar label="page.employeeAdvances.expense.date" name="date" value={r.date} disabled={locked} maxDate={todayText()} onChange={(ev) => h.changeExpense(i, 'date', ev.target.value)} feedbackText={err(e.date)} /></td>
                          <td><Input bsSize="sm" value={r.description} maxLength={200} disabled={locked} onChange={(ev) => h.changeExpense(i, 'description', ev.target.value)} /></td>
                          <td><Input bsSize="sm" value={r.documentNumber} maxLength={40} disabled={locked} invalid={!!e.documentNumber} onChange={(ev) => h.changeExpense(i, 'documentNumber', ev.target.value)} />{e.documentNumber && <div className="text-danger small">{tx(e.documentNumber)}</div>}</td>
                          <td><Input bsSize="sm" value={r.supplierName} maxLength={100} disabled={locked} onChange={(ev) => h.changeExpense(i, 'supplierName', ev.target.value)} /></td>
                          <td><Input bsSize="sm" className="text-end" value={r.amount} maxLength={15} disabled={locked} invalid={!!e.amount} onChange={(ev) => h.changeExpense(i, 'amount', ev.target.value)} /></td>
                          <td className="text-nowrap">
                            {r.id > 0 && <Button size="xs" color="secondary" outline title={tx('page.employeeAdvances.expense.receipt')} onClick={() => setOpenRows((prev) => ({ ...prev, [r.id]: !prev[r.id] }))}><i className="bi bi-paperclip" /></Button>}{' '}
                            {!locked && <Button size="xs" color="danger" outline onClick={() => h.removeExpense(i)}><i className="bi bi-x-lg" /></Button>}
                          </td>
                        </tr>
                        {r.id > 0 && openRows[r.id] && <tr><td colSpan="7"><ScreenAttachments documentType="EMPLOYEE_EXPENSE" documentId={r.id} privilege={PRIVILEGE} className="mt-1" /></td></tr>}
                      </Fragment>
                    );
                  })}
                </tbody>
              </Table>
              <div className="d-flex flex-wrap gap-2">
                {a.expenses && <Button size="sm" color="secondary" outline onClick={h.addExpense}><i className="bi bi-plus-lg" /> {tx('page.employeeAdvances.button.addExpense')}</Button>}
                {a.expenses && h.screen.fnUpdate && <Button size="sm" color="primary" onClick={h.saveExpenses}><i className="bi bi-save" /> {tx('page.employeeAdvances.button.saveExpenses')}</Button>}
                {a.settle && h.screen.fnUpdate && <Button size="sm" color="success" onClick={() => h.setConfirmSettle(true)}><i className="bi bi-check2-circle" /> {tx('page.employeeAdvances.button.settle')}</Button>}
              </div>
              <p className="small text-muted mt-2 mb-0">{tx('page.employeeAdvances.expenses.help')}</p>
            </CardBody></Card>
          </>
        )}

        {adv?.id && (
          <Row>
            <Colxx xxs="12" lg="6"><Card className="mb-3"><CardBody><h6>{tx('page.employeeAdvances.section.attachments')}</h6><ScreenAttachments documentType="EMPLOYEE_ADVANCE" documentId={adv.id} privilege={PRIVILEGE} className="" /></CardBody></Card></Colxx>
            <Colxx xxs="12" lg="6"><Card className="mb-3"><CardBody>
              <h6>{tx('page.employeeAdvances.section.history')}</h6>
              <ul className="list-unstyled small mb-0">
                {adv.events.map((ev) => <li key={ev.id}><strong>{tx(`page.employeeAdvances.event.${ev.event}`)}</strong> {ev.detail} <span className="text-muted">· {ev.userName} · {showDate(ev.date)}</span></li>)}
              </ul>
            </CardBody></Card></Colxx>
          </Row>
        )}
      </Colxx>

      {lk && (
        <Modal isOpen toggle={() => h.setLinking(null)} size="lg">
          <ModalHeader>{tx(`page.employeeAdvances.link.title.${lk.kind}`)}</ModalHeader>
          <ModalBody>
            <p className="small text-muted">{tx(`page.employeeAdvances.link.help.${lk.kind}`)}</p>
            {lk.loading && <div className="text-muted">{tx('page.employeeAdvances.link.loading')}</div>}
            {!lk.loading && lk.candidates.length === 0 && <div className="text-muted">{tx('page.employeeAdvances.link.empty')}</div>}
            {lk.candidates.length > 0 && (
              <Table size="sm" hover responsive>
                <thead><tr><th>{tx('page.employeeAdvances.table.date')}</th><th>{tx('page.employeeAdvances.link.document')}</th><th>{tx('page.employeeAdvances.link.beneficiary')}</th><th className="text-end">{tx('page.employeeAdvances.table.amount')}</th><th /></tr></thead>
                <tbody>
                  {lk.candidates.map((c) => (
                    <tr key={`${c.source}-${c.sourceId}`}>
                      <td>{showDate(c.date)}</td><td>{tx(`page.employeeAdvances.source.${c.source}`)} #{c.sourceId}{c.number ? ` (${c.number})` : ''}</td><td>{c.description}</td><td className="text-end">{money(c.amount)}</td>
                      <td className="text-end"><Button size="xs" color="primary" onClick={() => h.link(c)}>{tx('page.employeeAdvances.button.link')}</Button></td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </ModalBody>
          <ModalFooter><Button color="secondary" outline onClick={() => h.setLinking(null)}>{tx('page.employeeAdvances.button.cancel')}</Button></ModalFooter>
        </Modal>
      )}

      {vo && (
        <Modal isOpen toggle={() => h.setVoiding(null)}>
          <ModalHeader>{tx('page.employeeAdvances.title.void')}</ModalHeader>
          <ModalBody><InputField label="page.employeeAdvances.field.reason" name="reason" value={vo.form.reason} maxLength={200} onChange={(ev) => h.changeVoid(ev.target.value)} feedbackText={vo.errors.reason && tx(vo.errors.reason)} /></ModalBody>
          <ModalFooter>
            <Button color="secondary" outline onClick={() => h.setVoiding(null)}>{tx('page.employeeAdvances.button.cancel')}</Button>
            <Button color="danger" onClick={h.saveVoid}>{tx('page.employeeAdvances.button.voidConfirm')}</Button>
          </ModalFooter>
        </Modal>
      )}

      <ModalView {...h.propsToModalViewPdf} />
      <Confirmation open={h.confirmRemove} setOpen={h.setConfirmRemove} textLegend={adv ? tx('page.employeeAdvances.title.number', { id: adv.id }) : ''} fnOnOk={h.remove} />
      <Confirmation open={h.confirmSettle} setOpen={h.setConfirmSettle} textLegend={tx('page.employeeAdvances.confirm.settle')} fnOnOk={h.settle} />
      <Confirmation open={Boolean(h.unlinkTarget)} setOpen={(v) => { if (!v) h.setUnlinkTarget(null); }} textLegend={h.unlinkTarget ? movementLabel(h.unlinkTarget) : ''} fnOnOk={h.unlink} />
    </Row>
  );
};

export default Content;
