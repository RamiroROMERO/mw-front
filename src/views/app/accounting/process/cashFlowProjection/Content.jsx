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
import { formatAccountCode } from '@Helpers/accountFormat';
import { useCashFlowProjection } from './useCashFlowProjection';
import { DIRECTIONS, sourceTotalClass, isNegative } from './cashFlowProjectionRules';

const money = (value) => formatNumber(Number(value) || 0);

const CashFlowProjection = ({ setLoading }) => {
  const h = useCashFlowProjection({ setLoading });
  const intl = useIntl();
  const tx = (id) => intl.formatMessage({ id });
  const { projection } = h;
  const columns = projection.weeks.length + 1; // 13 semanas + Posterior
  const negativeWeek = projection.summary.find((w) => w.week === projection.firstNegativeWeek);
  const negativeWeekLabel = negativeWeek ? `${negativeWeek.week} (${showDate(negativeWeek.start)})` : projection.firstNegativeWeek;
  const cell = (source, value, column) => (
    <td key={column} className={classnames('text-end', sourceTotalClass(value))}>
      {Number(value) === 0 || source === 'BANK' ? money(value) : <button type="button" className="btn btn-link p-0" onClick={() => h.openDocuments(source, column)}>{money(value)}</button>}
    </td>
  );

  return (
    <>
      <Row className="mb-3">
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <Row>
                <Colxx xxs="12" md="4" lg="3">
                  <DateCalendar name="date" label="page.cashFlowProjection.input.date" value={h.date} onChange={(e) => h.setDate(e.target.value)} feedbackText={h.dateError} />
                </Colxx>
                <Colxx xxs="12" md="8" lg="9" className="div-action-button-container align-items-end">
                  <Button color="secondary" onClick={() => h.exportReport('pdf')}><i className="iconsminds-printer" /> {tx('button.print')}</Button>
                  <Button color="secondary" onClick={() => h.exportReport('xlsx')}><i className="bi bi-file-earmark-excel" /> {tx('button.exportXls')}</Button>
                  {h.canAdjust && <Button color="secondary" onClick={h.takeSnapshot}><i className="bi bi-camera" /> {tx('page.cashFlowProjection.button.snapshot')}</Button>}
                  <Button color="primary" onClick={() => h.load()}><i className="bi bi-arrow-repeat" /> {tx('button.update')}</Button>
                </Colxx>
              </Row>
            </CardBody>
          </Card>
        </Colxx>
      </Row>

      {projection.warnings.map((w) => <Alert key={w.code} color="warning">{w.message}</Alert>)}
      {projection.firstNegativeWeek !== null && <Alert color="danger">{tx('page.cashFlowProjection.alert.negative')} <b>{negativeWeekLabel}</b></Alert>}

      <Nav tabs className="separator-tabs ml-0 mb-3">
        {['projection', 'adjustments', 'comparison'].map((name) => (
          <NavItem key={name}><NavLink location={{}} to="#" className={classnames({ active: h.tab === name, 'nav-link': true })} onClick={() => h.setTab(name)}>{tx(`page.cashFlowProjection.tab.${name}`)}</NavLink></NavItem>
        ))}
      </Nav>

      {h.tab === 'projection' && (
        <Card><CardBody style={{ overflowX: 'auto' }}>
          <Table size="sm" bordered hover>
            <thead>
              <tr>
                <th>{tx('page.cashFlowProjection.column.concept')}</th>
                {projection.summary.map((w) => <th key={w.week} className="text-end" title={`${showDate(w.start)} - ${showDate(w.end)}`}>{w.week}<br /><small>{showDate(w.start)}</small></th>)}
                <th className="text-end">{tx('page.cashFlowProjection.column.later')}</th>
                <th className="text-end">{tx('page.cashFlowProjection.column.total')}</th>
              </tr>
            </thead>
            <tbody>
              {projection.sources.map((s) => (
                <tr key={s.source}>
                  <td>{tx(`page.cashFlowProjection.source.${s.source}`)} <Badge color={s.direction === 'IN' ? 'success' : s.direction === 'OUT' ? 'danger' : 'secondary'} pill>{s.direction === 'MIXED' ? '±' : s.direction}</Badge></td>
                  {s.weeks.map((value, index) => cell(s.source, value, index))}
                  <td className={classnames('text-end', sourceTotalClass(s.total))}>{money(s.total)}</td>
                </tr>
              ))}
              <tr className="table-secondary"><td><b>{tx('page.cashFlowProjection.row.inflow')}</b></td>{projection.summary.map((w) => <td key={w.week} className="text-end">{money(w.inflow)}</td>)}<td /><td /></tr>
              <tr className="table-secondary"><td><b>{tx('page.cashFlowProjection.row.outflow')}</b></td>{projection.summary.map((w) => <td key={w.week} className="text-end">{money(w.outflow)}</td>)}<td /><td /></tr>
              <tr className="table-secondary"><td><b>{tx('page.cashFlowProjection.row.net')}</b></td>{projection.summary.map((w) => <td key={w.week} className={classnames('text-end', sourceTotalClass(w.net))}>{money(w.net)}</td>)}<td /><td /></tr>
              <tr><td><b>{tx('page.cashFlowProjection.row.opening')}</b></td>{projection.summary.map((w) => <td key={w.week} className="text-end">{money(w.opening)}</td>)}<td /><td /></tr>
              <tr><td><b>{tx('page.cashFlowProjection.row.closing')}</b></td>{projection.summary.map((w) => <td key={w.week} className={classnames('text-end fw-bold', isNegative(w.closing) ? 'text-danger bg-light' : '')}>{money(w.closing)}</td>)}<td /><td /></tr>
            </tbody>
          </Table>
          <small className="text-muted">{tx('page.cashFlowProjection.note.columns')} ({columns})</small>
          <h6 className="mt-3">{tx('page.cashFlowProjection.title.banks')}</h6>
          <Table size="sm" bordered>
            <thead><tr><th>{tx('page.cashFlowProjection.column.bank')}</th><th>{tx('page.cashFlowProjection.column.account')}</th><th className="text-end">{tx('page.cashFlowProjection.column.balance')}</th></tr></thead>
            <tbody>
              {projection.banks.map((b) => <tr key={b.code}><td>{b.name}{b.missingAccount && <Badge color="warning" className="ms-2">{tx('page.cashFlowProjection.badge.noAccount')}</Badge>}</td><td>{formatAccountCode(b.accountNumber, h.accountFormat)}</td><td className={classnames('text-end', sourceTotalClass(b.balance))}>{money(b.balance)}</td></tr>)}
              <tr className="table-secondary"><td colSpan="2"><b>{tx('page.cashFlowProjection.column.total')}</b></td><td className="text-end"><b>{money(projection.bankTotal)}</b></td></tr>
            </tbody>
          </Table>
        </CardBody></Card>
      )}

      {h.tab === 'adjustments' && (
        <Card><CardBody>
          {h.canAdjust && <div className="mb-3"><Button color="primary" onClick={() => h.openNew('')}><i className="bi bi-plus-lg" /> {tx('button.new')}</Button></div>}
          <Table size="sm" bordered>
            <thead><tr><th>{tx('page.cashFlowProjection.input.weekStart')}</th><th>{tx('page.cashFlowProjection.input.direction')}</th><th>{tx('page.cashFlowProjection.input.description')}</th><th className="text-end">{tx('page.cashFlowProjection.input.amount')}</th><th /></tr></thead>
            <tbody>
              {h.adjustments.length === 0 && <tr><td colSpan="5" className="text-center text-muted">{tx('page.cashFlowProjection.empty.adjustments')}</td></tr>}
              {h.adjustments.map((row) => (
                <tr key={row.id}>
                  <td>{showDate(String(row.weekStart).slice(0, 10))}</td>
                  <td><Badge color={row.direction === 'IN' ? 'success' : 'danger'}>{tx(`page.cashFlowProjection.direction.${row.direction}`)}</Badge></td>
                  <td>{row.description}</td>
                  <td className="text-end">{money(row.amount)}</td>
                  <td className="text-end">{h.canAdjust && <><Button size="xs" color="secondary" outline className="me-1" onClick={() => h.openEdit(row)}><i className="bi bi-pencil" /></Button><Button size="xs" color="danger" outline onClick={() => h.setConfirmDelete(row)}><i className="bi bi-trash" /></Button></>}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </CardBody></Card>
      )}

      {h.tab === 'comparison' && (
        <Card><CardBody>
          <Table size="sm" bordered>
            <thead><tr><th>{tx('page.cashFlowProjection.input.weekStart')}</th><th>{tx('page.cashFlowProjection.column.cutDate')}</th><th className="text-end">{tx('page.cashFlowProjection.column.projectedNet')}</th><th className="text-end">{tx('page.cashFlowProjection.column.realNet')}</th><th className="text-end">{tx('page.cashFlowProjection.column.variance')}</th></tr></thead>
            <tbody>
              {h.comparison.length === 0 && <tr><td colSpan="5" className="text-center text-muted">{tx('page.cashFlowProjection.empty.comparison')}</td></tr>}
              {h.comparison.map((row) => (
                <tr key={row.weekStart}><td>{showDate(row.weekStart)}</td><td>{showDate(row.cutDate)}</td><td className="text-end">{money(row.projectedNet)}</td><td className="text-end">{money(row.realNet)}</td><td className={classnames('text-end', sourceTotalClass(row.variance))}>{money(row.variance)}</td></tr>
              ))}
            </tbody>
          </Table>
        </CardBody></Card>
      )}

      {h.documents && (
        <Modal isOpen size="lg" toggle={() => h.setDocuments(null)}>
          <ModalHeader toggle={() => h.setDocuments(null)}>{tx(`page.cashFlowProjection.source.${h.documents.source}`)}</ModalHeader>
          <ModalBody style={{ maxHeight: '60vh', overflowY: 'auto' }}>
            <Table size="sm" bordered>
              <thead><tr><th>{tx('page.cashFlowProjection.column.date')}</th><th>{tx('page.cashFlowProjection.column.entity')}</th><th>{tx('page.cashFlowProjection.column.ref')}</th><th className="text-end">{tx('page.cashFlowProjection.input.amount')}</th></tr></thead>
              <tbody>
                {h.documents.rows.length === 0 && <tr><td colSpan="4" className="text-center text-muted">{tx('page.cashFlowProjection.empty.documents')}</td></tr>}
                {h.documents.rows.map((r, i) => <tr key={`${r.ref}-${i}`}><td>{showDate(r.date)}</td><td>{r.entityName}</td><td>{r.ref}</td><td className="text-end">{money(r.amount)}</td></tr>)}
              </tbody>
            </Table>
          </ModalBody>
          <ModalFooter><Button color="secondary" onClick={() => h.setDocuments(null)}>{tx('page.cashFlowProjection.button.close')}</Button></ModalFooter>
        </Modal>
      )}

      {h.editing && (
        <Modal isOpen toggle={() => h.setEditing(null)}>
          <ModalHeader toggle={() => h.setEditing(null)}>{tx('page.cashFlowProjection.title.adjustment')}</ModalHeader>
          <ModalBody>
            <DateCalendar name="weekStart" label="page.cashFlowProjection.input.weekStart" value={h.editing.form.weekStart} onChange={(e) => h.changeField('weekStart', e.target.value)} feedbackText={h.editing.errors.weekStart} />
            <SearchSelect name="direction" label="page.cashFlowProjection.input.direction" options={DIRECTIONS.map((d) => ({ value: d.id, label: tx(d.name) }))} inputValue={h.editing.form.direction} onChange={(e) => h.changeField('direction', e.target.value)} feedbackText={h.editing.errors.direction} />
            <InputField name="amount" label="page.cashFlowProjection.input.amount" value={h.editing.form.amount} onChange={(e) => h.changeField('amount', e.target.value)} feedbackText={h.editing.errors.amount} />
            <InputField name="description" label="page.cashFlowProjection.input.description" value={h.editing.form.description} maxLength={120} onChange={(e) => h.changeField('description', e.target.value)} feedbackText={h.editing.errors.description} />
          </ModalBody>
          <ModalFooter><Button color="secondary" outline onClick={() => h.setEditing(null)}>{tx('button.cancel')}</Button><Button color="primary" onClick={h.saveAdjustment}>{tx('button.save')}</Button></ModalFooter>
        </Modal>
      )}

      {h.confirmDelete && (
        <Modal isOpen toggle={() => h.setConfirmDelete(null)}>
          <ModalHeader>{tx('page.cashFlowProjection.confirm.deleteTitle')}</ModalHeader>
          <ModalBody>{tx('page.cashFlowProjection.confirm.delete')} <b>{h.confirmDelete.description}</b></ModalBody>
          <ModalFooter><Button color="secondary" outline onClick={() => h.setConfirmDelete(null)}>{tx('page.cashFlowProjection.button.no')}</Button><Button color="danger" onClick={h.deleteAdjustment}>{tx('page.cashFlowProjection.button.yes')}</Button></ModalFooter>
        </Modal>
      )}
      <ViewModal {...h.propsToModalViewPdf} />
    </>
  );
};

export default CashFlowProjection;
