import { Alert, Badge, Button, Card, CardBody, Modal, ModalBody, ModalFooter, ModalHeader, Nav, NavItem, NavLink, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { createPortal } from 'react-dom';
import ReactDatePicker from 'react-datepicker';
import classnames from 'classnames';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import DateCalendar from '@Components/dateCalendar';
import { companyDateCode, showDate } from '@Helpers/companyDate';
import { formatNumber } from '@Helpers/Utils';
import { formatAccountCode } from '@Helpers/accountFormat';
import { useDeferrals } from './useDeferrals';
import { KIND_LABEL, canCancel, stateColor, stateLabelId } from './deferralRules';

const renderInBody = ({ children }) => createPortal(children, document.body);
// Formato del selector de mes según el formato de fecha de la empresa.
const monthFormat = () => ({ YMD: 'yyyy/MM', GERMAN: 'MM.yyyy' }[String(companyDateCode()).toUpperCase()] || 'MM/yyyy');
const money = (value) => formatNumber(Number(value || 0), '', 2);

// Selector de mes (AAAA-MM) con el formato de fecha de la empresa; el back solo procesa meses ya cerrados.
export const MonthPicker = ({ value, onChange, error, label }) => {
  const t = useIntl();
  return (
    <div className="mb-3">
      <label className="form-label">{t.formatMessage({ id: label })}</label>
      <ReactDatePicker selected={value ? new Date(`${value}-15T12:00:00`) : null}
        onChange={(d) => onChange(d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` : '')}
        dateFormat={monthFormat()} showMonthYearPicker maxDate={new Date()}
        className={`form-control form-control-sm${error ? ' is-invalid' : ''}`} popperContainer={renderInBody} />
      {error && <div className="invalid-feedback d-block">{t.formatMessage({ id: error })}</div>}
    </div>
  );
};

const Content = ({ setLoading }) => {
  const t = useIntl();
  const h = useDeferrals({ setLoading });
  const tx = (id) => t.formatMessage({ id });
  const e = h.editing;
  const err = (name) => (e?.errors?.[name] ? e.errors[name] : undefined);
  const set = (event) => h.changeField(event.target.name, event.target.value);

  // Cuenta con el formato del catálogo y su nombre como leyenda debajo.
  const acct = (code) => (code ? (<><div>{formatAccountCode(code, h.accountFormat)}</div><small className="text-muted">{h.accountNames[code] || ''}</small></>) : null);
  const legend = (code) => (code && h.accountNames[code] ? <small className="text-muted d-block mb-2">{h.accountNames[code]}</small> : null);

  const listTable = (kind, rows) => (
    <Table size="sm" responsive hover>
      <thead>
        <tr>
          <th>{tx('page.deferrals.col.name')}</th>
          <th>{tx('page.deferrals.col.expense')}</th>
          <th>{tx(kind === 'deferred' ? 'page.deferrals.col.asset' : 'page.deferrals.col.liability')}</th>
          {kind === 'deferred' ? <><th>{tx('page.deferrals.col.start')}</th><th className="text-end">{tx('page.deferrals.col.months')}</th><th className="text-end">{tx('page.deferrals.col.total')}</th></>
            : <><th>{tx('page.deferrals.col.validFrom')}</th><th>{tx('page.deferrals.col.validTo')}</th><th className="text-end">{tx('page.deferrals.col.monthly')}</th></>}
          <th>{tx('page.deferrals.col.state')}</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 && <tr><td colSpan={9} className="text-center text-muted">{tx('page.deferrals.empty')}</td></tr>}
        {rows.map((row) => (
          <tr key={row.id}>
            <td>{row.name}</td>
            <td>{acct(row.expenseCta)}</td>
            <td>{acct(kind === 'deferred' ? row.assetCta : row.liabilityCta)}</td>
            {kind === 'deferred' ? <><td>{showDate(row.startDate)}</td><td className="text-end">{row.months}</td><td className="text-end">{money(row.total)}</td></>
              : <><td>{showDate(row.validFrom)}</td><td>{showDate(row.validTo)}</td><td className="text-end">{money(row.monthlyAmount)}</td></>}
            <td><Badge color={stateColor(row.state)}>{stateLabelId(row.state) ? tx(stateLabelId(row.state)) : row.state}</Badge></td>
            <td className="text-end text-nowrap">
              <Button size="xs" color="primary" outline className="me-1" onClick={() => h.openEdit(kind, row)}>{tx('page.deferrals.button.edit')}</Button>
              {h.canDelete && canCancel(row) && <Button size="xs" color="danger" outline onClick={() => h.setConfirm({ kind, row })}>{tx('page.deferrals.button.cancel')}</Button>}
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );

  const editModal = e && (
    <Modal isOpen toggle={() => h.setEditing(null)} size="lg" backdrop="static">
      <ModalHeader toggle={() => h.setEditing(null)}>{tx(e.kind === 'deferred' ? 'page.deferrals.modal.deferred' : 'page.deferrals.modal.provision')}</ModalHeader>
      <ModalBody>
        {e.locked && <Alert color="info" className="py-2">{tx('page.deferrals.locked')}</Alert>}
        <Row>
          <Colxx xxs="12" md="6"><InputField name="name" label="page.deferrals.col.name" value={e.form.name} onChange={set} maxLength={80} feedbackText={err('name')} /></Colxx>
          <Colxx xxs="12" md="6"><InputField name="description" label="page.deferrals.field.description" value={e.form.description} onChange={set} maxLength={200} feedbackText={err('description')} /></Colxx>
        </Row>
        <Row>
          <Colxx xxs="12" md="6"><SearchSelect label="page.deferrals.col.expense" name="expenseCta" inputValue={e.form.expenseCta} options={h.accountOptions} onChange={set} isDisabled={e.locked} feedbackText={err('expenseCta')} />{legend(e.form.expenseCta)}</Colxx>
          <Colxx xxs="12" md="6">
            {e.kind === 'deferred'
              ? <SearchSelect label="page.deferrals.col.asset" name="assetCta" inputValue={e.form.assetCta} options={h.accountOptions} onChange={set} isDisabled={e.locked} feedbackText={err('assetCta')} />
              : <SearchSelect label="page.deferrals.col.liability" name="liabilityCta" inputValue={e.form.liabilityCta} options={h.accountOptions} onChange={set} isDisabled={e.locked} feedbackText={err('liabilityCta')} />}{legend(e.kind === 'deferred' ? e.form.assetCta : e.form.liabilityCta)}
          </Colxx>
        </Row>
        {e.kind === 'deferred' ? (
          <Row>
            <Colxx xxs="12" md="4"><DateCalendar label="page.deferrals.col.start" name="startDate" value={e.form.startDate} onChange={set} disabled={e.locked} feedbackText={err('startDate')} /></Colxx>
            <Colxx xxs="12" md="4"><InputField name="months" label="page.deferrals.col.months" value={e.form.months} onChange={set} type="number" min={1} max={120} disabled={e.locked} feedbackText={err('months')} /></Colxx>
            <Colxx xxs="12" md="4"><InputField name="total" label="page.deferrals.col.total" value={e.form.total} onChange={set} type="number" step="0.01" min={0} disabled={e.locked} feedbackText={err('total')} /></Colxx>
          </Row>
        ) : (
          <Row>
            <Colxx xxs="12" md="4"><DateCalendar label="page.deferrals.col.validFrom" name="validFrom" value={e.form.validFrom} onChange={set} disabled={e.locked} feedbackText={err('validFrom')} /></Colxx>
            <Colxx xxs="12" md="4"><DateCalendar label="page.deferrals.col.validTo" name="validTo" value={e.form.validTo} onChange={set} disabled={e.locked} minDate={e.form.validFrom} feedbackText={err('validTo')} /></Colxx>
            <Colxx xxs="12" md="4"><InputField name="monthlyAmount" label="page.deferrals.col.monthly" value={e.form.monthlyAmount} onChange={set} type="number" step="0.01" min={0} disabled={e.locked} feedbackText={err('monthlyAmount')} /></Colxx>
          </Row>
        )}
      </ModalBody>
      <ModalFooter>
        <Button color="secondary" outline onClick={() => h.setEditing(null)}>{tx('page.deferrals.button.close')}</Button>
        <Button color="primary" onClick={h.save}>{tx('page.deferrals.button.save')}</Button>
      </ModalFooter>
    </Modal>
  );

  const processTab = (
    <>
      <Row className="align-items-end">
        <Colxx xxs="12" md="3"><MonthPicker label="page.deferrals.field.period" value={h.period} onChange={h.changePeriod} error={h.periodError} /></Colxx>
        <Colxx xxs="12" md="9" className="mb-3">
          <Button color="primary" disabled={!!h.periodError || h.pendingCount === 0} onClick={() => h.setConfirmRun(true)}>{tx('page.deferrals.button.run')} ({h.pendingCount})</Button>
        </Colxx>
      </Row>
      {h.result && (
        <Alert color={h.result.failed.length ? 'warning' : 'success'} className="py-2">
          {t.formatMessage({ id: 'page.deferrals.result' }, { posted: h.result.posted.length, existing: h.result.existing.length, failed: h.result.failed.length })}
          {h.result.failed.map((item, i) => <div key={i} className="small">{item.name}: {item.message || item.error}</div>)}
        </Alert>
      )}
      <h6>{tx('page.deferrals.preview')}</h6>
      <Table size="sm" responsive>
        <thead><tr><th>{tx('page.deferrals.col.type')}</th><th>{tx('page.deferrals.col.name')}</th><th>{tx('page.deferrals.col.date')}</th><th className="text-end">{tx('page.deferrals.col.amount')}</th><th>{tx('page.deferrals.col.state')}</th><th>{tx('page.deferrals.col.entry')}</th></tr></thead>
        <tbody>
          {h.preview.length === 0 && <tr><td colSpan={6} className="text-center text-muted">{tx('page.deferrals.empty')}</td></tr>}
          {h.preview.map((item) => (
            <tr key={`${item.kind}-${item.id}`}>
              <td>{tx(KIND_LABEL[item.kind])}</td><td>{item.name}</td>
              <td>{showDate(item.date)}{item.reversalDate ? ` → ${showDate(item.reversalDate)}` : ''}</td>
              <td className="text-end">{money(item.amount)}</td>
              <td><Badge color={stateColor(item.state)}>{stateLabelId(item.state) ? tx(stateLabelId(item.state)) : item.state}</Badge></td>
              <td>{item.pdaNumber || ''}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      <h6 className="mt-3">{tx('page.deferrals.runs')}</h6>
      <Table size="sm" responsive>
        <thead><tr><th>{tx('page.deferrals.col.type')}</th><th>{tx('page.deferrals.col.name')}</th><th className="text-end">{tx('page.deferrals.col.amount')}</th><th>{tx('page.deferrals.col.entry')}</th><th>{tx('page.deferrals.col.state')}</th><th /></tr></thead>
        <tbody>
          {h.runs.length === 0 && <tr><td colSpan={6} className="text-center text-muted">{tx('page.deferrals.empty')}</td></tr>}
          {h.runs.map((run) => (
            <tr key={`${run.kind}-${run.runId}`}>
              <td>{tx(KIND_LABEL[run.kind])}</td><td>{run.name}</td><td className="text-end">{money(run.amount)}</td><td>{run.pdaNumber || ''}</td>
              <td><Badge color={stateColor(run.state)}>{stateLabelId(run.state) ? tx(stateLabelId(run.state)) : run.state}</Badge></td>
              <td className="text-end">{h.canDelete && run.state === 'POSTED' && run.kind !== 'PROVISION_REVERSAL' && <Button size="xs" color="danger" outline onClick={() => h.setVoiding(run)}>{tx('page.deferrals.button.void')}</Button>}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );

  return (
    <Row>
      <Colxx xxs="12">
        <Card><CardBody>
          <Nav tabs className="mb-3">
            {['deferred', 'provisions', 'process'].map((key) => (
              <NavItem key={key}><NavLink className={classnames({ active: h.tab === key })} style={{ cursor: 'pointer' }} onClick={() => h.setTab(key)}>{tx(`page.deferrals.tab.${key}`)}</NavLink></NavItem>
            ))}
          </Nav>
          {h.tab === 'deferred' && <><div className="mb-2"><Button color="primary" size="sm" onClick={() => h.openNew('deferred')}>{tx('page.deferrals.button.new')}</Button></div>{listTable('deferred', h.deferred)}</>}
          {h.tab === 'provisions' && <><div className="mb-2"><Button color="primary" size="sm" onClick={() => h.openNew('provisions')}>{tx('page.deferrals.button.new')}</Button></div>{listTable('provisions', h.provisions)}</>}
          {h.tab === 'process' && processTab}
        </CardBody></Card>
      </Colxx>
      {editModal}
      {h.confirmRun && (
        <Modal isOpen toggle={() => h.setConfirmRun(false)}>
          <ModalHeader>{tx('page.deferrals.confirm.runTitle')}</ModalHeader>
          <ModalBody>{tx('page.deferrals.confirm.run')} <b>{String(h.period).split('-').reverse().join('/')}</b> ({h.pendingCount})</ModalBody>
          <ModalFooter><Button color="secondary" outline onClick={() => h.setConfirmRun(false)}>{tx('page.deferrals.button.no')}</Button><Button color="primary" onClick={() => { h.setConfirmRun(false); h.runMonth(); }}>{tx('page.deferrals.button.yes')}</Button></ModalFooter>
        </Modal>
      )}
      {h.confirm && (
        <Modal isOpen toggle={() => h.setConfirm(null)}>
          <ModalHeader>{tx('page.deferrals.confirm.cancelTitle')}</ModalHeader>
          <ModalBody>{tx('page.deferrals.confirm.cancel')} <b>{h.confirm.row.name}</b></ModalBody>
          <ModalFooter><Button color="secondary" outline onClick={() => h.setConfirm(null)}>{tx('page.deferrals.button.no')}</Button><Button color="danger" onClick={h.cancelElement}>{tx('page.deferrals.button.yes')}</Button></ModalFooter>
        </Modal>
      )}
      {h.voiding && (
        <Modal isOpen toggle={() => h.setVoiding(null)}>
          <ModalHeader>{tx('page.deferrals.confirm.voidTitle')}</ModalHeader>
          <ModalBody>{tx('page.deferrals.confirm.void')} <b>{h.voiding.name}</b></ModalBody>
          <ModalFooter><Button color="secondary" outline onClick={() => h.setVoiding(null)}>{tx('page.deferrals.button.no')}</Button><Button color="danger" onClick={h.voidRun}>{tx('page.deferrals.button.yes')}</Button></ModalFooter>
        </Modal>
      )}
    </Row>
  );
};

export default Content;
