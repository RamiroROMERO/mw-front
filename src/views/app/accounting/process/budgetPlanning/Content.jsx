import { Alert, Badge, Button, Card, CardBody, Input, Modal, ModalBody, ModalFooter, ModalHeader, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import ViewModal from '@Components/modal';
import AttachmentsPanel from '@Components/attachments/AttachmentsPanel';
import { formatNumber } from '@Helpers/Utils';
import { useBudgetPlanning } from './useBudgetPlanning';
import VarianceModal from './VarianceModal';
import { MONTHS, canMakeOfficial, canReopen, canSubmit, isEditable, lineTotal, linesTotal, stateColor } from './budgetPlanningRules';

const money = (value) => formatNumber(Number(value || 0), '', 2);

const Content = ({ setLoading }) => {
  const t = useIntl();
  const h = useBudgetPlanning({ setLoading });
  const tx = (id) => t.formatMessage({ id });
  const c = h.creating;
  const e = h.editing;
  const detail = e?.detail;
  const editable = detail ? isEditable(detail) : false;
  const setNew = (ev) => h.changeNew(ev.target.name, ev.target.type === 'checkbox' ? ev.target.checked : ev.target.value);
  const err = (name) => (c?.errors?.[name] ? c.errors[name] : undefined);

  const listCard = (
    <Card><CardBody>
      <div className="d-flex flex-wrap align-items-end gap-2 mb-3">
        <div style={{ minWidth: 140 }}><InputField name="year" label="page.budgetPlanning.field.year" type="number" value={h.year} onChange={(ev) => h.changeYear(ev.target.value)} /></div>
        <Button color="primary" size="sm" onClick={h.openNew}>{tx('page.budgetPlanning.button.new')}</Button>
      </div>
      <Table size="sm" responsive hover>
        <thead><tr><th>{tx('page.budgetPlanning.col.name')}</th><th>{tx('page.budgetPlanning.col.kind')}</th><th className="text-end">{tx('page.budgetPlanning.col.total')}</th><th>{tx('page.budgetPlanning.col.state')}</th><th /></tr></thead>
        <tbody>
          {h.rows.length === 0 && <tr><td colSpan={5} className="text-center text-muted">{tx('page.budgetPlanning.empty')}</td></tr>}
          {h.rows.map((row) => (
            <tr key={row.id}>
              <td>{row.name}{row.isOfficial && <Badge className="ms-2" color="primary">{tx('page.budgetPlanning.official')}</Badge>}</td>
              <td>{tx(`page.budgetPlanning.kind.${row.kind}`)}</td>
              <td className="text-end">{money(row.total)}</td>
              <td><Badge color={stateColor(row.state)}>{tx(`page.budgetPlanning.state.${row.state}`)}</Badge></td>
              <td className="text-end">
                <Button size="xs" color="primary" outline className="me-1" onClick={() => h.openDetail(row.id)}>{tx('page.budgetPlanning.button.open')}</Button>
                {h.canCompare && <Button size="xs" color="info" outline onClick={() => h.openComparison(row)}>{tx('page.budgetPlanning.button.compare')}</Button>}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </CardBody></Card>
  );

  const newModal = c && (
    <Modal isOpen toggle={() => h.setCreating(null)} size="lg" backdrop="static">
      <ModalHeader toggle={() => h.setCreating(null)}>{tx('page.budgetPlanning.title.new')}</ModalHeader>
      <ModalBody>
        <Row>
          <Colxx xxs="12" md="3"><InputField name="year" label="page.budgetPlanning.field.year" type="number" value={c.form.year} onChange={setNew} feedbackText={err('year')} /></Colxx>
          <Colxx xxs="12" md="6"><InputField name="name" label="page.budgetPlanning.field.name" maxLength={80} value={c.form.name} onChange={setNew} feedbackText={err('name')} /></Colxx>
          <Colxx xxs="12" md="3">
            <SearchSelect label="page.budgetPlanning.field.kind" name="kind" inputValue={c.form.kind} options={[{ value: 'ORIGINAL', label: tx('page.budgetPlanning.kind.ORIGINAL') }, { value: 'REVISED', label: tx('page.budgetPlanning.kind.REVISED') }]} onChange={setNew} feedbackText={err('kind')} />
          </Colxx>
        </Row>
        <Row>
          <Colxx xxs="12" md="6">
            <SearchSelect label="page.budgetPlanning.field.base" name="baseVersionId" inputValue={c.form.baseVersionId || ''} options={h.rows.map((r) => ({ value: r.id, label: r.name }))} onChange={setNew} />
          </Colxx>
          <Colxx xxs="12" md="3"><InputField name="adjustPercent" label="page.budgetPlanning.field.percent" type="number" step="0.01" value={c.form.adjustPercent} onChange={setNew} feedbackText={err('adjustPercent')} /></Colxx>
          <Colxx xxs="12" md="3" className="d-flex align-items-end pb-3">
            <label className="mb-0"><Input type="checkbox" name="fromActualYear" checked={!!c.form.fromActualYear} onChange={setNew} className="me-2" />{tx('page.budgetPlanning.field.fromActual')}</label>
          </Colxx>
        </Row>
        <InputField name="notes" label="page.budgetPlanning.field.notes" maxLength={500} value={c.form.notes} onChange={setNew} feedbackText={err('notes')} />
      </ModalBody>
      <ModalFooter>
        <Button color="primary" onClick={h.saveNew}>{tx('page.budgetPlanning.button.create')}</Button>
        <Button color="secondary" outline onClick={() => h.setCreating(null)}>{tx('page.budgetPlanning.button.close')}</Button>
      </ModalFooter>
    </Modal>
  );

  const editModal = e && (
    <Modal isOpen toggle={() => h.setEditing(null)} fullscreen backdrop="static">
      <ModalHeader toggle={() => h.setEditing(null)}>
        {detail.name} ({detail.year})
        <Badge className="ms-2" color={stateColor(detail.state)}>{tx(`page.budgetPlanning.state.${detail.state}`)}</Badge>
        {detail.isOfficial && <Badge className="ms-2" color="primary">{tx('page.budgetPlanning.official')}</Badge>}
      </ModalHeader>
      <ModalBody>
        {!editable && <Alert color="info" className="py-2">{tx(`page.budgetPlanning.notice.${detail.state}`)}</Alert>}
        {e.error && <Alert color="danger" className="py-2">{tx(e.error)}</Alert>}
        <div className="d-flex justify-content-between align-items-center mb-1">
          <h6 className="mb-0">{tx('page.budgetPlanning.section.lines')}</h6>
          {editable && <Button size="xs" color="primary" outline onClick={h.addLine}>{tx('page.budgetPlanning.button.addLine')}</Button>}
        </div>
        <div style={{ overflowX: 'auto', minHeight: 420 }}>
          <Table size="sm">
            <thead>
              <tr>
                <th style={{ minWidth: 260 }}>{tx('page.budgetPlanning.col.account')}</th>
                {MONTHS.map((m) => <th key={m} className="text-end" style={{ minWidth: 90 }}>{tx(`page.budgetPlanning.month.${m}`)}</th>)}
                <th className="text-end" style={{ minWidth: 100 }}>{tx('page.budgetPlanning.col.total')}</th><th />
              </tr>
            </thead>
            <tbody>
              {e.lines.length === 0 && <tr><td colSpan={15} className="text-center text-muted">{tx('page.budgetPlanning.lines.empty')}</td></tr>}
              {e.lines.map((l, i) => (
                <tr key={`${l.accountCode}-${i}`}>
                  <td>{editable
                    ? <SearchSelect name={`account${i}`} inputValue={l.accountCode} options={h.accounts} onChange={(ev) => h.changeLine(i, 'accountCode', ev.target.value)} />
                    : `${l.accountCode} ${l.accountName || ''}`}</td>
                  {MONTHS.map((m) => (
                    <td key={m} className="text-end">{editable
                      ? <InputField name={`m${i}_${m}`} type="number" step="0.01" value={l[`month${m}`]} onChange={(ev) => h.changeLine(i, `month${m}`, ev.target.value)} />
                      : money(l[`month${m}`])}</td>
                  ))}
                  <td className="text-end">{money(lineTotal(l))}</td>
                  <td>{editable && <Button size="xs" color="danger" outline onClick={() => h.removeLine(i)}>×</Button>}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><th>{tx('page.budgetPlanning.col.total')}</th><td colSpan={12} /><th className="text-end">{money(linesTotal(e.lines))}</th><td /></tr></tfoot>
          </Table>
        </div>
        <AttachmentsPanel documentType="BUDGET_VERSION" documentId={detail.id} canUpload={h.attachAccess.canUpload} canDelete={h.attachAccess.canDelete} />
      </ModalBody>
      <ModalFooter className="flex-wrap">
        {h.canDelete && editable && <Button color="danger" outline className="me-auto" onClick={() => h.setConfirm({ kind: 'delete' })}>{tx('page.budgetPlanning.button.delete')}</Button>}
        {h.canOfficial && canReopen(detail) && <Button color="warning" outline onClick={() => h.setConfirm({ kind: 'reopen' })}>{tx('page.budgetPlanning.button.reopen')}</Button>}
        {h.canOfficial && canMakeOfficial(detail) && <Button color="success" onClick={() => h.setConfirm({ kind: 'official' })}>{tx('page.budgetPlanning.button.official')}</Button>}
        {editable && canSubmit(detail) && <Button color="info" onClick={() => h.setConfirm({ kind: 'submit' })}>{tx('page.budgetPlanning.button.submit')}</Button>}
        {editable && <Button color="primary" onClick={() => h.saveLines()}>{tx('page.budgetPlanning.button.save')}</Button>}
        <Button color="secondary" outline onClick={() => h.setEditing(null)}>{tx('page.budgetPlanning.button.close')}</Button>
      </ModalFooter>
    </Modal>
  );

  const cmp = h.comparison;
  const compareModal = cmp && (
    <Modal isOpen toggle={() => h.setComparison(null)} size="xl" style={{ maxWidth: '96vw' }}>
      <ModalHeader toggle={() => h.setComparison(null)}>{tx('page.budgetPlanning.title.compare')}{cmp.data?.version?.name ? ` - ${cmp.data.version.name}` : ''}</ModalHeader>
      <ModalBody>
        <div className="d-flex align-items-end gap-2 mb-3" style={{ maxWidth: 260 }}>
          <SearchSelect label="page.budgetPlanning.field.month" name="month" inputValue={cmp.month} options={MONTHS.map((m) => ({ value: m, label: tx(`page.budgetPlanning.month.${m}`) }))} onChange={(ev) => h.runComparison(cmp.versionId, Number(ev.target.value))} />
        </div>
        <Table size="sm" responsive>
          <thead><tr><th>{tx('page.budgetPlanning.col.account')}</th><th className="text-end">{tx('page.budgetPlanning.col.budget')}</th><th className="text-end">{tx('page.budgetPlanning.col.real')}</th><th className="text-end">{tx('page.budgetPlanning.col.variance')}</th><th className="text-end">{tx('page.budgetPlanning.col.pct')}</th></tr></thead>
          <tbody>
            {(cmp.data?.rows || []).length === 0 && <tr><td colSpan={5} className="text-center text-muted">{tx('page.budgetPlanning.empty')}</td></tr>}
            {(cmp.data?.rows || []).map((r) => (
              <tr key={`${r.accountCode}-${r.centerId}`}>
                <td>{r.accountCode} {r.accountName}</td><td className="text-end">{money(r.budget)}</td><td className="text-end">{money(r.real)}</td>
                <td className={`text-end ${Number(r.variance) < 0 ? 'text-danger' : ''}`}>{money(r.variance)}</td><td className="text-end">{r.executionPct == null ? '-' : `${money(r.executionPct)}%`}</td>
              </tr>
            ))}
          </tbody>
          {cmp.data?.totals && <tfoot><tr><th>{tx('page.budgetPlanning.col.total')}</th><th className="text-end">{money(cmp.data.totals.budget)}</th><th className="text-end">{money(cmp.data.totals.real)}</th><th className="text-end">{money(cmp.data.totals.variance)}</th><td /></tr></tfoot>}
        </Table>
      </ModalBody>
      <ModalFooter>
        <Button color="warning" outline className="me-auto" onClick={() => h.setVariance({ versionId: cmp.versionId })}>{tx('page.budgetVariance.button.open')}</Button>
        <Button color="primary" outline onClick={h.printComparison}>{tx('page.budgetPlanning.button.pdf')}</Button>
        <Button color="success" outline onClick={h.exportComparison}>{tx('page.budgetPlanning.button.excel')}</Button>
        <Button color="secondary" outline onClick={() => h.setComparison(null)}>{tx('page.budgetPlanning.button.close')}</Button>
      </ModalFooter>
    </Modal>
  );

  return (
    <Row>
      <Colxx xxs="12">{listCard}</Colxx>
      {newModal}
      {editModal}
      {compareModal}
      {h.variance && <VarianceModal versionId={h.variance.versionId} canConfig={h.canConfigVariance} onClose={() => h.setVariance(null)} setLoading={setLoading} />}
      <ViewModal {...h.propsToModalViewPdf} />
      {h.confirm && (
        <Modal isOpen toggle={() => h.setConfirm(null)}>
          <ModalHeader>{tx(`page.budgetPlanning.confirm.${h.confirm.kind}Title`)}</ModalHeader>
          <ModalBody>{tx(`page.budgetPlanning.confirm.${h.confirm.kind}`)}</ModalBody>
          <ModalFooter><Button color="secondary" outline onClick={() => h.setConfirm(null)}>{tx('page.budgetPlanning.button.no')}</Button><Button color={h.confirm.kind === 'delete' ? 'danger' : 'primary'} onClick={h.doConfirm}>{tx('page.budgetPlanning.button.yes')}</Button></ModalFooter>
        </Modal>
      )}
    </Row>
  );
};

export default Content;
