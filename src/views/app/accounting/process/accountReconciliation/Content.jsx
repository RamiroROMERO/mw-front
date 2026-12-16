import { Alert, Badge, Button, Card, CardBody, Modal, ModalBody, ModalFooter, ModalHeader, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import DateCalendar from '@Components/dateCalendar';
import ViewModal from '@Components/modal';
import AttachmentsPanel from '@Components/attachments/AttachmentsPanel';
import { showDate } from '@Helpers/companyDate';
import { formatNumber } from '@Helpers/Utils';
import { useAccountReconciliation } from './useAccountReconciliation';
import { ATTACHMENT_TYPE, canApprove, canPrepare, canReopen, isEditable, liveSummary, stateColor } from './reconRules';

const money = (value) => formatNumber(Number(value || 0), '', 2);

const Content = ({ setLoading }) => {
  const t = useIntl();
  const h = useAccountReconciliation({ setLoading });
  const tx = (id) => t.formatMessage({ id });
  const e = h.editing;
  const err = (name) => (e?.errors?.[name] ? e.errors[name] : undefined);
  const set = (event) => h.changeField(event.target.name, event.target.value);
  const detail = e?.detail;
  const editable = e ? (!detail || isEditable(detail)) : false;
  const live = e && e.ledgerBalance != null ? liveSummary(e.ledgerBalance, e.form) : null;
  const summary = detail && !editable ? detail : live && { ledgerBalance: e.ledgerBalance, supportBalance: Number(e.form.supportBalance) || 0, ...live };

  const listCard = (
    <Card><CardBody>
      <div className="d-flex flex-wrap align-items-end gap-2 mb-3">
        <div style={{ minWidth: 220 }}><DateCalendar label="page.accountRecon.field.cutoff" name="cutoff" value={h.cutoff} onChange={(ev) => h.changeCutoff(ev.target.value)} /></div>
        <Button color="primary" size="sm" onClick={h.openNew}>{tx('page.accountRecon.button.new')}</Button>
        <Button color="info" outline size="sm" onClick={() => h.exportReport('pdf')}>{tx('page.accountRecon.button.pdf')}</Button>
        <Button color="success" outline size="sm" onClick={() => h.exportReport('xlsx')}>{tx('page.accountRecon.button.excel')}</Button>
      </div>
      <Table size="sm" responsive hover>
        <thead>
          <tr><th>{tx('page.accountRecon.col.account')}</th><th>{tx('page.accountRecon.col.name')}</th><th className="text-end">{tx('page.accountRecon.col.ledger')}</th><th className="text-end">{tx('page.accountRecon.col.support')}</th><th className="text-end">{tx('page.accountRecon.col.unexplained')}</th><th>{tx('page.accountRecon.col.state')}</th><th /></tr>
        </thead>
        <tbody>
          {h.rows.length === 0 && <tr><td colSpan={7} className="text-center text-muted">{tx('page.accountRecon.empty')}</td></tr>}
          {h.rows.map((row) => (
            <tr key={row.id}>
              <td>{row.accountCode}</td><td>{row.accountName}</td><td className="text-end">{money(row.ledgerBalance)}</td><td className="text-end">{money(row.supportBalance)}</td><td className="text-end">{money(row.unexplained)}</td>
              <td><Badge color={stateColor(row.state)}>{tx(`page.accountRecon.state.${row.state}`)}</Badge></td>
              <td className="text-end"><Button size="xs" color="primary" outline onClick={() => h.openRow(row)}>{tx('page.accountRecon.button.open')}</Button></td>
            </tr>
          ))}
        </tbody>
      </Table>
    </CardBody></Card>
  );

  const summaryBlock = summary && (
    <Table size="sm" bordered className="mb-3">
      <tbody>
        <tr><th>{tx('page.accountRecon.col.ledger')}</th><td className="text-end">{money(summary.ledgerBalance)}</td></tr>
        <tr><th>{tx('page.accountRecon.col.support')}</th><td className="text-end">{money(summary.supportBalance)}</td></tr>
        <tr><th>{tx('page.accountRecon.col.difference')}</th><td className="text-end">{money(summary.difference)}</td></tr>
        <tr><th>{tx('page.accountRecon.col.explained')}</th><td className="text-end">{money(summary.explained)}</td></tr>
        <tr className={summary.balanced ? 'table-success' : 'table-danger'}><th>{tx('page.accountRecon.col.unexplained')}</th><td className="text-end">{money(summary.unexplained)}</td></tr>
      </tbody>
    </Table>
  );

  const itemsTable = e && (
    <>
      <div className="d-flex justify-content-between align-items-center mb-1">
        <h6 className="mb-0">{tx('page.accountRecon.section.items')}</h6>
        {editable && <Button size="xs" color="primary" outline onClick={h.addItem}>{tx('page.accountRecon.button.addItem')}</Button>}
      </div>
      {err('items') && <div className="text-danger small mb-1">{tx(err('items'))}</div>}
      <Table size="sm" responsive>
        <thead><tr><th style={{ minWidth: 150 }}>{tx('page.accountRecon.col.date')}</th><th>{tx('page.accountRecon.col.reference')}</th><th>{tx('page.accountRecon.col.description')}</th><th className="text-end">{tx('page.accountRecon.col.amount')}</th><th /></tr></thead>
        <tbody>
          {e.form.items.length === 0 && <tr><td colSpan={5} className="text-center text-muted">{tx('page.accountRecon.items.empty')}</td></tr>}
          {e.form.items.map((it, i) => (
            <tr key={`${it.itemDate}-${i}`}>
              <td>{editable ? <DateCalendar name={`itemDate${i}`} value={it.itemDate} maxDate={e.form.cutoffDate} onChange={(ev) => h.changeItem(i, 'itemDate', ev.target.value)} /> : showDate(it.itemDate)}</td>
              <td>{editable ? <InputField name={`reference${i}`} value={it.reference} maxLength={40} onChange={(ev) => h.changeItem(i, 'reference', ev.target.value)} /> : it.reference}</td>
              <td>{editable ? <InputField name={`description${i}`} value={it.description} maxLength={150} onChange={(ev) => h.changeItem(i, 'description', ev.target.value)} /> : it.description}</td>
              <td className="text-end">{editable ? <InputField name={`amount${i}`} type="number" step="0.01" value={it.amount} onChange={(ev) => h.changeItem(i, 'amount', ev.target.value)} /> : money(it.amount)}</td>
              <td>{editable && <Button size="xs" color="danger" outline onClick={() => h.removeItem(i)}>×</Button>}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );

  const agingBlock = detail && detail.aging && detail.items.length > 0 && (
    <>
      <h6 className="mt-3">{tx('page.accountRecon.section.aging')}</h6>
      <Table size="sm" bordered>
        <thead><tr><th>{tx('page.accountRecon.col.bucket')}</th><th className="text-end">{tx('page.accountRecon.col.count')}</th><th className="text-end">{tx('page.accountRecon.col.amount')}</th></tr></thead>
        <tbody>{detail.aging.map((b) => (<tr key={b.key}><td>{b.label}</td><td className="text-end">{b.count}</td><td className="text-end">{money(b.amount)}</td></tr>))}</tbody>
      </Table>
    </>
  );

  const editModal = e && (
    <Modal isOpen toggle={() => h.setEditing(null)} size="xl" backdrop="static">
      <ModalHeader toggle={() => h.setEditing(null)}>
        {tx(detail ? 'page.accountRecon.title.edit' : 'page.accountRecon.title.new')}
        {detail && <Badge className="ms-2" color={stateColor(detail.state)}>{tx(`page.accountRecon.state.${detail.state}`)}</Badge>}
      </ModalHeader>
      <ModalBody>
        {detail && detail.state !== 'OPEN' && <Alert color="info" className="py-2">{tx(`page.accountRecon.notice.${detail.state}`)}</Alert>}
        <Row>
          <Colxx xxs="12" md="6"><SearchSelect label="page.accountRecon.field.account" name="accountCode" inputValue={e.form.accountCode} options={h.accounts} onChange={set} disabled={!!detail} feedbackText={err('accountCode')} /></Colxx>
          <Colxx xxs="12" md="3"><DateCalendar label="page.accountRecon.field.cutoff" name="cutoffDate" value={e.form.cutoffDate} onChange={set} disabled={!!detail} feedbackText={err('cutoffDate')} /></Colxx>
          <Colxx xxs="12" md="3"><InputField name="supportBalance" label="page.accountRecon.col.support" type="number" step="0.01" value={e.form.supportBalance} onChange={set} disabled={!editable} feedbackText={err('supportBalance')} /></Colxx>
        </Row>
        <Row>
          <Colxx xxs="12" md="6"><InputField name="supportSource" label="page.accountRecon.field.source" value={e.form.supportSource} maxLength={150} onChange={set} disabled={!editable} feedbackText={err('supportSource')} /></Colxx>
          <Colxx xxs="12" md="6"><InputField name="notes" label="page.accountRecon.field.notes" value={e.form.notes} maxLength={500} onChange={set} disabled={!editable} feedbackText={err('notes')} /></Colxx>
        </Row>
        {summaryBlock}
        {itemsTable}
        {agingBlock}
        {detail && <div className="mt-3"><AttachmentsPanel documentType={ATTACHMENT_TYPE} documentId={detail.id} canUpload={editable} canDelete={editable} /></div>}
      </ModalBody>
      <ModalFooter className="flex-wrap">
        {detail && h.canDelete && editable && <Button color="danger" outline className="me-auto" onClick={() => h.setConfirm({ kind: 'delete' })}>{tx('page.accountRecon.button.delete')}</Button>}
        {detail && canReopen(detail) && h.canApproveRole && <Button color="warning" outline onClick={() => h.setConfirm({ kind: 'reopen' })}>{tx('page.accountRecon.button.reopen')}</Button>}
        {detail && canApprove(detail, h.userId) && h.canApproveRole && <Button color="success" onClick={() => h.setConfirm({ kind: 'approve' })}>{tx('page.accountRecon.button.approve')}</Button>}
        {detail && canPrepare(detail) && <Button color="info" onClick={() => h.setConfirm({ kind: 'prepare' })}>{tx('page.accountRecon.button.prepare')}</Button>}
        {editable && <Button color="primary" onClick={h.save}>{tx('page.accountRecon.button.save')}</Button>}
        <Button color="secondary" outline onClick={() => h.setEditing(null)}>{tx('page.accountRecon.button.close')}</Button>
      </ModalFooter>
    </Modal>
  );

  return (
    <Row>
      <Colxx xxs="12">{listCard}</Colxx>
      {editModal}
      {h.confirm && (
        <Modal isOpen toggle={() => h.setConfirm(null)}>
          <ModalHeader>{tx(`page.accountRecon.confirm.${h.confirm.kind}Title`)}</ModalHeader>
          <ModalBody>{tx(`page.accountRecon.confirm.${h.confirm.kind}`)}</ModalBody>
          <ModalFooter><Button color="secondary" outline onClick={() => h.setConfirm(null)}>{tx('page.accountRecon.button.no')}</Button><Button color={h.confirm.kind === 'delete' ? 'danger' : 'primary'} onClick={h.doConfirm}>{tx('page.accountRecon.button.yes')}</Button></ModalFooter>
        </Modal>
      )}
      <ViewModal {...h.propsToModalViewPdf} />
    </Row>
  );
};

export default Content;
