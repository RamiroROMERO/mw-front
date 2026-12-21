import { Alert, Badge, Button, Card, CardBody, Input, Modal, ModalBody, ModalFooter, ModalHeader, Nav, NavItem, NavLink, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import classnames from 'classnames';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import DateCalendar from '@Components/dateCalendar';
import { formatNumber } from '@Helpers/Utils';
import { MonthPicker } from '../deferrals/Content';
import { useAllocations } from './useAllocations';
import { BASES, isStale, percentTotal, stateColor, stateLabelId } from './allocationRules';

const money = (value) => formatNumber(Number(value || 0), '', 2);
const asOption = (item) => ({ value: String(item.id), label: `${item.code} - ${item.name}` });

const Content = ({ setLoading }) => {
  const t = useIntl();
  const h = useAllocations({ setLoading });
  const tx = (id) => t.formatMessage({ id });
  const form = h.editing?.form;
  const err = (name) => h.editing?.errors?.[name];
  const set = (event) => h.changeField(event.target.name, event.target.value);
  const empty = (cols) => <tr><td colSpan={cols} className="text-center text-muted">{tx('page.allocations.empty')}</td></tr>;
  const badge = (state) => <Badge color={stateColor(state)} className={state === 'EMPTY' ? 'text-dark' : ''}>{stateLabelId(state) ? tx(stateLabelId(state)) : state}</Badge>;
  const dimensionName = (id) => h.dimensionOf(id)?.name || '';
  const centerName = (dimensionId, centerId) => {
    const center = h.centersOf(dimensionId).find((c) => Number(c.id) === Number(centerId));
    return center ? `${center.code} - ${center.name}` : tx('page.allocations.noCenter');
  };
  const dimensionOptions = h.dimensions.map(asOption);

  const rulesTab = (
    <>
      <div className="mb-2"><Button color="primary" size="sm" onClick={() => h.openRule()}>{tx('page.allocations.button.new')}</Button></div>
      <Table size="sm" responsive hover>
        <thead><tr><th>{tx('page.allocations.col.priority')}</th><th>{tx('page.allocations.col.name')}</th><th>{tx('page.allocations.col.basis')}</th><th>{tx('page.allocations.col.source')}</th><th>{tx('page.allocations.col.accounts')}</th><th>{tx('page.allocations.col.state')}</th><th /></tr></thead>
        <tbody>
          {h.rules.length === 0 && empty(7)}
          {h.rules.map((rule) => (
            <tr key={rule.id}>
              <td>{rule.priority}</td>
              <td>{rule.name}{rule.autoPost && <Badge color="info" className="ms-1">{tx('page.allocations.auto')}</Badge>}</td>
              <td>{tx(`page.allocations.basis.${rule.basis}`)}</td>
              <td>{dimensionName(rule.dimensionId)}: {centerName(rule.dimensionId, rule.sourceCenterId)}</td>
              <td>{rule.accounts.map((cta) => <div key={cta}>{h.accountLabel(cta)}</div>)}</td>
              <td>{badge(rule.state)}</td>
              <td className="text-end text-nowrap">
                {rule.state === 'ACTIVO' && <Button size="xs" color="primary" outline className="me-1" onClick={() => h.openRule(rule)}>{tx('page.allocations.button.edit')}</Button>}
                {h.canDelete && rule.state === 'ACTIVO' && <Button size="xs" color="danger" outline onClick={() => h.setConfirm({ type: 'rule', row: rule })}>{tx('page.allocations.button.cancel')}</Button>}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );

  const driversTab = (
    <>
      <div className="mb-2"><Button color="primary" size="sm" onClick={() => h.openDriver()}>{tx('page.allocations.button.new')}</Button></div>
      <Table size="sm" responsive hover>
        <thead><tr><th>{tx('page.allocations.col.name')}</th><th>{tx('page.allocations.col.unit')}</th><th>{tx('page.allocations.col.dimension')}</th><th /></tr></thead>
        <tbody>
          {h.drivers.length === 0 && empty(4)}
          {h.drivers.map((driver) => (
            <tr key={driver.id}>
              <td>{driver.name}</td><td>{driver.unit}</td><td>{dimensionName(driver.dimensionId)}</td>
              <td className="text-end text-nowrap">
                <Button size="xs" color="primary" className="me-1" onClick={() => h.openValues(driver)}>{tx('page.allocations.button.values')}</Button>
                <Button size="xs" color="primary" outline className="me-1" onClick={() => h.openDriver(driver)}>{tx('page.allocations.button.edit')}</Button>
                {h.canDelete && <Button size="xs" color="danger" outline onClick={() => h.setConfirm({ type: 'driver', row: driver })}>{tx('page.allocations.button.remove')}</Button>}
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
        <Colxx xxs="12" md="3"><MonthPicker label="page.allocations.field.period" value={h.period} onChange={h.changePeriod} error={h.periodError} /></Colxx>
        <Colxx xxs="12" md="9" className="mb-3">
          <Button color="primary" className="me-2" disabled={!!h.periodError || h.pendingCount === 0} onClick={() => h.setConfirm({ type: 'run', row: { name: h.period.split('-').reverse().join('/') } })}>{tx('page.allocations.button.run')} ({h.pendingCount})</Button>
          <Button color="secondary" outline disabled={!!h.periodError || h.preview.length === 0} onClick={h.exportExcel}>Excel</Button>
        </Colxx>
      </Row>
      {h.result && (
        <Alert color={h.result.failed.length ? 'warning' : 'success'} className="py-2">
          {t.formatMessage({ id: 'page.allocations.result' }, { posted: h.result.posted.length, existing: h.result.existing.length, skipped: h.result.skipped.length, failed: h.result.failed.length })}
          {h.result.failed.map((item) => <div key={item.id} className="small">{item.name}: {item.error}</div>)}
        </Alert>
      )}
      <h6>{tx('page.allocations.preview')}</h6>
      <Table size="sm" responsive>
        <thead><tr><th>{tx('page.allocations.col.name')}</th><th>{tx('page.allocations.col.target')}</th><th className="text-end">{tx('page.allocations.col.weight')}</th><th className="text-end">%</th><th className="text-end">{tx('page.allocations.col.amount')}</th><th>{tx('page.allocations.col.state')}</th><th>{tx('page.allocations.col.entry')}</th></tr></thead>
        <tbody>
          {h.preview.length === 0 && empty(7)}
          {h.preview.map((item) => {
            const targets = item.targets.length ? item.targets : [null];
            return targets.map((target, index) => (
              <tr key={`${item.ruleId}-${target?.centerId || 0}`}>
                {index === 0 && (
                  <td rowSpan={targets.length}>
                    <div>{item.name}</div>
                    <small className="text-muted">{tx(`page.allocations.basis.${item.basis}`)} · {money(item.amount)}</small>
                    {item.error && <div className="small text-danger">{item.error}</div>}
                    {isStale(item) && <div className="small text-danger">{t.formatMessage({ id: 'page.allocations.stale' }, { posted: money(item.posted), current: money(item.amount) })}</div>}
                  </td>
                )}
                <td>{target?.name || ''}</td>
                <td className="text-end">{target ? money(target.weight) : ''}</td>
                <td className="text-end">{target ? money(target.percent) : ''}</td>
                <td className="text-end">{target ? money(target.amount) : ''}</td>
                {index === 0 && <><td rowSpan={targets.length}>{badge(item.state)}</td><td rowSpan={targets.length}>{item.pdaNumber || ''}</td></>}
              </tr>
            ));
          })}
        </tbody>
      </Table>
      <h6 className="mt-3">{tx('page.allocations.runs')}</h6>
      <Table size="sm" responsive>
        <thead><tr><th>{tx('page.allocations.col.name')}</th><th className="text-end">{tx('page.allocations.col.amount')}</th><th>{tx('page.allocations.col.entry')}</th><th>{tx('page.allocations.col.voidEntry')}</th><th>{tx('page.allocations.col.state')}</th><th /></tr></thead>
        <tbody>
          {h.runs.length === 0 && empty(6)}
          {h.runs.map((run) => (
            <tr key={run.runId}>
              <td>{run.name}</td><td className="text-end">{money(run.amount)}</td><td>{run.pdaNumber || ''}</td><td>{run.voidPdaNumber || ''}</td><td>{badge(run.state)}</td>
              <td className="text-end">{h.canDelete && run.state === 'POSTED' && <Button size="xs" color="danger" outline onClick={() => h.setConfirm({ type: 'void', row: run })}>{tx('page.allocations.button.void')}</Button>}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );

  const centers = form ? h.centersOf(form.dimensionId) : [];
  const ruleModal = form && (
    <Modal isOpen toggle={() => h.setEditing(null)} size="lg" backdrop="static">
      <ModalHeader toggle={() => h.setEditing(null)}>{tx('page.allocations.modal.rule')}</ModalHeader>
      <ModalBody>
        <Row>
          <Colxx xxs="12" md="6"><InputField name="name" label="page.allocations.col.name" value={form.name} onChange={set} maxLength={80} feedbackText={err('name')} /></Colxx>
          <Colxx xxs="12" md="6"><InputField name="description" label="page.allocations.field.description" value={form.description} onChange={set} maxLength={200} /></Colxx>
        </Row>
        <Row>
          <Colxx xxs="12" md="6"><SearchSelect label="page.allocations.col.dimension" name="dimensionId" inputValue={form.dimensionId} options={dimensionOptions} onChange={set} feedbackText={err('dimensionId')} /></Colxx>
          <Colxx xxs="12" md="6"><SearchSelect label="page.allocations.col.source" name="sourceCenterId" inputValue={form.sourceCenterId} options={centers.map(asOption)} onChange={set} />
            <small className="text-muted d-block mb-2">{tx('page.allocations.sourceHint')}</small></Colxx>
        </Row>
        <SearchSelect label="page.allocations.field.addAccount" name="account" inputValue="" options={h.accountOptions.filter((o) => !form.accounts.includes(o.value))} onChange={(event) => h.addAccount(event.target.value)} feedbackText={err('accounts')} />
        <div className="mb-3">
          {form.accounts.map((cta) => (
            <Badge key={cta} color="light" className="text-dark me-1 mb-1" style={{ cursor: 'pointer' }} title={tx('page.allocations.button.remove')} onClick={() => h.removeAccount(cta)}>{h.accountLabel(cta)} ✕</Badge>
          ))}
        </div>
        <Row>
          <Colxx xxs="12" md="6">
            <SearchSelect label="page.allocations.col.basis" name="basis" inputValue={form.basis} options={BASES.map((key) => ({ value: key, label: tx(`page.allocations.basis.${key}`) }))} onChange={set} />
          </Colxx>
          {form.basis === 'STAT' && (
            <Colxx xxs="12" md="6"><SearchSelect label="page.allocations.field.driver" name="driverId" inputValue={form.driverId} options={h.drivers.filter((d) => String(d.dimensionId) === form.dimensionId).map((d) => ({ value: String(d.id), label: d.name }))} onChange={set} feedbackText={err('driverId')} /></Colxx>
          )}
        </Row>
        <label className="form-label">{tx('page.allocations.field.targets')}</label>
        {!form.dimensionId && <div className="small text-muted">{tx('page.allocations.pickDimension')}</div>}
        <Table size="sm">
          <tbody>
            {centers.filter((c) => String(c.id) !== form.sourceCenterId).map((center) => {
              const target = form.targets.find((x) => x.centerId === Number(center.id));
              return (
                <tr key={center.id}>
                  <td><Input type="checkbox" className="me-2" id={`alloc-center-${center.id}`} checked={!!target} onChange={() => h.flipTarget(Number(center.id))} /><label htmlFor={`alloc-center-${center.id}`} className="mb-0">{center.code} - {center.name}</label></td>
                  {form.basis === 'PCT' && <td style={{ width: 140 }}>{target && <Input bsSize="sm" type="number" min={0} max={100} step="0.0001" aria-label="%" value={target.percent} onChange={(event) => h.setPercent(Number(center.id), event.target.value)} />}</td>}
                </tr>
              );
            })}
          </tbody>
        </Table>
        {form.basis === 'PCT' && form.targets.length > 0 && <div className={`small mb-2 ${percentTotal(form.targets) === 100 ? 'text-success' : 'text-danger'}`}>{t.formatMessage({ id: 'page.allocations.percentTotal' }, { total: percentTotal(form.targets) })}</div>}
        {err('targets') && <div className="invalid-feedback d-block mb-2">{tx(err('targets'))}</div>}
        <Row>
          <Colxx xxs="12" md="3"><DateCalendar label="page.allocations.field.validFrom" name="validFrom" value={form.validFrom} onChange={set} feedbackText={err('validFrom')} /></Colxx>
          <Colxx xxs="12" md="3"><DateCalendar label="page.allocations.field.validTo" name="validTo" value={form.validTo} onChange={set} minDate={form.validFrom} feedbackText={err('validTo')} /></Colxx>
          <Colxx xxs="12" md="3"><InputField name="priority" label="page.allocations.col.priority" type="number" min={1} max={999} value={form.priority} onChange={set} feedbackText={err('priority')} /></Colxx>
          <Colxx xxs="12" md="3"><InputField name="dayRun" label="page.allocations.field.dayRun" type="number" min={1} max={31} value={form.dayRun} onChange={set} disabled={!form.autoPost} feedbackText={err('dayRun')} /></Colxx>
        </Row>
        <Input type="checkbox" className="me-2" id="alloc-auto" checked={form.autoPost} onChange={(event) => h.updateForm({ autoPost: event.target.checked })} />
        <label htmlFor="alloc-auto">{tx('page.allocations.field.autoPost')}</label>
      </ModalBody>
      <ModalFooter>
        <Button color="secondary" outline onClick={() => h.setEditing(null)}>{tx('page.allocations.button.close')}</Button>
        <Button color="primary" onClick={h.saveRule}>{tx('page.allocations.button.save')}</Button>
      </ModalFooter>
    </Modal>
  );

  const driver = h.editingDriver;
  const driverModal = driver && (
    <Modal isOpen toggle={() => h.setEditingDriver(null)} backdrop="static">
      <ModalHeader toggle={() => h.setEditingDriver(null)}>{tx('page.allocations.modal.driver')}</ModalHeader>
      <ModalBody>
        <InputField name="name" label="page.allocations.col.name" value={driver.form.name} onChange={(event) => h.changeDriver('name', event.target.value)} maxLength={80} feedbackText={driver.errors.name} />
        <InputField name="unit" label="page.allocations.col.unit" value={driver.form.unit} onChange={(event) => h.changeDriver('unit', event.target.value)} maxLength={20} />
        <SearchSelect label="page.allocations.col.dimension" name="dimensionId" inputValue={driver.form.dimensionId} options={dimensionOptions} isDisabled={!!driver.form.id} onChange={(event) => h.changeDriver('dimensionId', event.target.value)} feedbackText={driver.errors.dimensionId} />
      </ModalBody>
      <ModalFooter>
        <Button color="secondary" outline onClick={() => h.setEditingDriver(null)}>{tx('page.allocations.button.close')}</Button>
        <Button color="primary" onClick={h.saveDriver}>{tx('page.allocations.button.save')}</Button>
      </ModalFooter>
    </Modal>
  );

  const valuesModal = h.values && (
    <Modal isOpen toggle={() => h.setValues(null)} backdrop="static">
      <ModalHeader toggle={() => h.setValues(null)}>{tx('page.allocations.modal.values')}: {h.values.driver.name}</ModalHeader>
      <ModalBody>
        <MonthPicker label="page.allocations.field.period" value={h.values.period} onChange={(value) => h.openValues(h.values.driver, value)} />
        <Table size="sm">
          <thead><tr><th>{tx('page.allocations.col.target')}</th><th style={{ width: 160 }}>{h.values.driver.unit || tx('page.allocations.col.weight')}</th></tr></thead>
          <tbody>
            {h.values.rows.length === 0 && empty(2)}
            {h.values.rows.map((row) => (
              <tr key={row.centerId}>
                <td>{row.code} - {row.name}</td>
                <td><Input bsSize="sm" type="number" min={0} step="0.0001" aria-label={row.name} value={row.value} onChange={(event) => h.setValue(row.centerId, event.target.value)} /></td>
              </tr>
            ))}
          </tbody>
        </Table>
        <small className="text-muted">{tx('page.allocations.valuesHint')}</small>
      </ModalBody>
      <ModalFooter>
        <Button color="secondary" outline onClick={() => h.setValues(null)}>{tx('page.allocations.button.close')}</Button>
        <Button color="primary" disabled={!h.values.period || h.values.rows.length === 0} onClick={h.saveValues}>{tx('page.allocations.button.save')}</Button>
      </ModalFooter>
    </Modal>
  );

  return (
    <Row>
      <Colxx xxs="12">
        <Card><CardBody>
          <Nav tabs className="mb-3">
            {['rules', 'drivers', 'process'].map((key) => (
              <NavItem key={key}><NavLink className={classnames({ active: h.tab === key })} style={{ cursor: 'pointer' }} onClick={() => h.changeTab(key)}>{tx(`page.allocations.tab.${key}`)}</NavLink></NavItem>
            ))}
          </Nav>
          {h.tab === 'rules' && rulesTab}
          {h.tab === 'drivers' && driversTab}
          {h.tab === 'process' && processTab}
        </CardBody></Card>
      </Colxx>
      {ruleModal}
      {driverModal}
      {valuesModal}
      {h.confirm && (
        <Modal isOpen toggle={() => h.setConfirm(null)}>
          <ModalHeader>{tx(`page.allocations.confirm.${h.confirm.type}Title`)}</ModalHeader>
          <ModalBody>{tx(`page.allocations.confirm.${h.confirm.type}`)} <b>{h.confirm.row.name}</b></ModalBody>
          <ModalFooter>
            <Button color="secondary" outline onClick={() => h.setConfirm(null)}>{tx('page.allocations.button.no')}</Button>
            <Button color={h.confirm.type === 'run' ? 'primary' : 'danger'} onClick={h.accept}>{tx('page.allocations.button.yes')}</Button>
          </ModalFooter>
        </Modal>
      )}
    </Row>
  );
};

export default Content;
