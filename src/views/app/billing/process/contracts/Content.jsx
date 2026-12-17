import { useIntl } from 'react-intl';
import { Button, Card, CardBody, Input, Modal, ModalBody, ModalFooter, ModalHeader, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import DateCalendar from '@Components/dateCalendar';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { getPrivilegeData } from '@Helpers/Utils';
import { showDate } from '@Helpers/companyDate';
import { useContracts } from './useContracts';
import { PERIOD_OPTIONS, contractActions, lineTotal, periodLabelId, runActions, runLabelId, stateLabelId } from './contractRules';

// Contratos y facturación recurrente (SPEC v2-207-sr). Un solo `useIntl`: los textos nunca se piden dentro de condiciones.
const Contracts = ({ setLoading }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const c = useContracts({ setLoading });
  const money = (v) => c.formatNumber(Number(v) || 0);
  const priv = getPrivilegeData('01.02.017') || {};
  const canApprove = Boolean(getPrivilegeData('99.01.010')?.active ?? getPrivilegeData('99.01.010'));
  const { form, errors, detail } = c;
  const acts = contractActions(detail, { canApprove });
  const err = (k) => (errors[k] ? errors[k] : '');
  const periodOptions = PERIOD_OPTIONS.map((m) => ({ value: m, label: t(periodLabelId(m)) }));
  const stateOptions = ['', 'ACTIVE', 'SUSPENDED', 'CANCELLED'].map((s) => ({ value: s, label: s ? t(stateLabelId(s)) : t('page.contracts.filter.all') }));

  return (
    <>
      <Card className="mb-3"><CardBody>
        <Row>
          <Colxx xxs="12" md="4"><SearchSelect label="page.contracts.input.state" name="filterState" inputValue={c.filterState} options={stateOptions} onChange={(e) => c.setFilterState(e.target.value || '')} /></Colxx>
          <Colxx xxs="12" md="8" className="d-flex align-items-end justify-content-end">
            {priv.fnCreate && <Button color="primary" size="sm" onClick={c.openNew}><i className="bi bi-plus-lg" /> {t('page.contracts.button.new')}</Button>}
          </Colxx>
        </Row>
        <div className="table-responsive mt-3">
          <table className="table table-sm">
            <thead><tr>
              <th>{t('page.contracts.table.name')}</th><th>{t('page.contracts.table.customer')}</th><th>{t('page.contracts.table.period')}</th>
              <th>{t('page.contracts.table.next')}</th><th>{t('page.contracts.table.state')}</th><th className="text-end">{t('page.contracts.table.pending')}</th><th />
            </tr></thead>
            <tbody>
              {c.contracts.map((k) => (
                <tr key={k.id}>
                  <td>{k.name}</td><td>{k.customerName}</td><td>{t(periodLabelId(k.periodMonths))}</td>
                  <td>{k.nextDate ? showDate(k.nextDate) : ''}</td><td>{t(stateLabelId(k.state))}</td>
                  <td className="text-end">{Number(k.draftRuns || 0) + Number(k.failedRuns || 0)}</td>
                  <td className="text-end"><Button size="xs" color="secondary" onClick={() => c.openDetail(k.id)}>{t('page.contracts.button.view')}</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardBody></Card>

      <Modal isOpen={Boolean(detail)} toggle={() => c.setDetail(null)} size="xl">
        <ModalHeader toggle={() => c.setDetail(null)}>{detail?.name} · {detail ? t(stateLabelId(detail.state)) : ''}</ModalHeader>
        <ModalBody>
          <h6>{t('page.contracts.runs.title')}</h6>
          <table className="table table-sm"><thead><tr>
            <th>{t('page.contracts.runs.period')}</th><th>{t('page.contracts.table.state')}</th><th>{t('page.contracts.runs.invoice')}</th><th>{t('page.contracts.runs.attempts')}</th><th>{t('page.contracts.runs.error')}</th><th />
          </tr></thead><tbody>
            {(detail?.runs || []).map((r) => {
              const ra = runActions(r, { canApprove });
              return (
                <tr key={r.id}>
                  <td>{showDate(r.periodDate)}</td><td>{t(runLabelId(r.state))}</td><td>{r.invoiceId || ''}</td><td>{r.attempts}</td><td>{r.error || ''}</td>
                  <td className="text-end">
                    {ra.approve && <Button size="xs" color="primary" className="me-1" onClick={() => c.askConfirm('page.contracts.confirm.approve', () => c.act('POST', `/runs/${r.id}/approve`, detail.id))}>{t('page.contracts.button.approve')}</Button>}
                    {ra.discard && <Button size="xs" color="danger" onClick={() => c.askConfirm('page.contracts.confirm.discard', () => c.act('POST', `/runs/${r.id}/discard`, detail.id))}>{t('page.contracts.button.discard')}</Button>}
                  </td>
                </tr>
              );
            })}
          </tbody></table>
          <h6 className="mt-3">{t('page.contracts.adjust.title')}</h6>
          <table className="table table-sm"><tbody>
            {(detail?.adjustments || []).map((a) => (
              <tr key={a.id}><td>{showDate(a.effectiveDate)}</td><td>{Number(a.percent)} %</td><td>{a.applied ? t('page.contracts.adjust.applied') : t('page.contracts.adjust.pending')}</td>
                <td className="text-end">{acts.adjust && !a.applied && <Button size="xs" color="danger" onClick={() => c.act('DELETE', `/${detail.id}/adjustments/${a.id}`, detail.id)}><i className="bi bi-trash" /></Button>}</td></tr>
            ))}
          </tbody></table>
          {acts.adjust && (
            <Row>
              <Colxx xxs="12" md="4"><DateCalendar label="page.contracts.adjust.date" name="effectiveDate" value={c.adj.effectiveDate} onChange={(e) => c.setAdj({ ...c.adj, effectiveDate: e.target.value })} feedbackText={c.adjErrors.effectiveDate || ''} /></Colxx>
              <Colxx xxs="12" md="4"><InputField name="percent" label="page.contracts.adjust.percent" value={c.adj.percent} onChange={(e) => c.setAdj({ ...c.adj, percent: e.target.value })} feedbackText={c.adjErrors.percent || ''} /></Colxx>
              <Colxx xxs="12" md="4" className="d-flex align-items-end"><Button size="sm" color="secondary" onClick={c.addAdjustment}>{t('page.contracts.button.addAdjust')}</Button></Colxx>
            </Row>
          )}
        </ModalBody>
        <ModalFooter>
          {acts.runNow && priv.fnCreate && <Button color="primary" onClick={() => c.askConfirm('page.contracts.confirm.run', () => c.act('POST', `/${detail.id}/run`, detail.id))}>{t('page.contracts.button.run')}</Button>}
          {acts.suspend && priv.fnUpdate && <Button color="warning" onClick={() => c.act('PUT', `/${detail.id}/state`, detail.id, { state: 'SUSPENDED' })}>{t('page.contracts.button.suspend')}</Button>}
          {acts.resume && priv.fnUpdate && <Button color="success" onClick={() => c.act('PUT', `/${detail.id}/state`, detail.id, { state: 'ACTIVE' })}>{t('page.contracts.button.resume')}</Button>}
          {acts.cancel && priv.fnUpdate && <Button color="danger" onClick={() => c.askConfirm('page.contracts.confirm.cancel', () => c.act('PUT', `/${detail.id}/state`, detail.id, { state: 'CANCELLED' }))}>{t('page.contracts.button.cancel')}</Button>}
          {acts.edit && priv.fnUpdate && <Button color="secondary" onClick={() => { const id = detail.id; c.setDetail(null); c.openEdit(id); }}>{t('page.contracts.button.edit')}</Button>}
        </ModalFooter>
      </Modal>

      <Modal isOpen={Boolean(form)} toggle={c.closeForm} size="xl">
        <ModalHeader toggle={c.closeForm}>{t(form?.id ? 'page.contracts.form.edit' : 'page.contracts.form.new')}</ModalHeader>
        <ModalBody>
          {form && (
            <>
              <Row>
                <Colxx xxs="12" md="6"><InputField name="name" label="page.contracts.input.name" value={form.name} maxLength={80} onChange={(e) => c.setField('name', e.target.value)} feedbackText={err('name')} /></Colxx>
                <Colxx xxs="12" md="6"><SearchSelect label="page.contracts.input.customer" name="customerId" inputValue={Number(form.customerId) || 0} options={c.customers} onChange={(e) => c.setField('customerId', e.target.value)} feedbackText={err('customerId')} /></Colxx>
                <Colxx xxs="12" md="4"><SearchSelect label="page.contracts.input.document" name="documentCode" inputValue={form.documentCode} options={c.documents} onChange={(e) => c.setField('documentCode', e.target.value)} feedbackText={err('documentCode')} /></Colxx>
                <Colxx xxs="12" md="4"><SearchSelect label="page.contracts.input.seller" name="sellerId" inputValue={form.sellerId || 0} options={c.sellers} onChange={(e) => c.setField('sellerId', e.target.value)} isClearable /></Colxx>
                <Colxx xxs="12" md="4"><SearchSelect label="page.contracts.input.period" name="periodMonths" inputValue={Number(form.periodMonths)} options={periodOptions} onChange={(e) => c.setField('periodMonths', e.target.value)} feedbackText={err('periodMonths')} /></Colxx>
                <Colxx xxs="12" md="3"><InputField name="issueDay" label="page.contracts.input.issueDay" value={form.issueDay} onChange={(e) => c.setField('issueDay', e.target.value)} feedbackText={err('issueDay')} /></Colxx>
                <Colxx xxs="12" md="3"><DateCalendar label="page.contracts.input.startDate" name="startDate" value={form.startDate} onChange={(e) => c.setField('startDate', e.target.value)} feedbackText={err('startDate')} /></Colxx>
                <Colxx xxs="12" md="3"><DateCalendar label="page.contracts.input.endDate" name="endDate" value={form.endDate} onChange={(e) => c.setField('endDate', e.target.value)} feedbackText={err('endDate')} /></Colxx>
                <Colxx xxs="12" md="3"><InputField name="notifyEmail" label="page.contracts.input.email" value={form.notifyEmail} maxLength={80} onChange={(e) => c.setField('notifyEmail', e.target.value)} feedbackText={err('notifyEmail')} /></Colxx>
                <Colxx xxs="12" md="4"><SearchSelect label="page.contracts.input.area" name="areaId" inputValue={Number(form.areaId) || 0} options={c.areas} onChange={(e) => c.setField('areaId', e.target.value)} isClearable /></Colxx>
                <Colxx xxs="12" md="4"><SearchSelect label="page.contracts.input.store" name="storeId" inputValue={Number(form.storeId) || 0} options={c.stores} onChange={(e) => c.setField('storeId', e.target.value)} isClearable /></Colxx>
                <Colxx xxs="12" md="4" className="d-flex align-items-end">
                  <label className="mb-2"><Input type="checkbox" checked={Boolean(form.requireApproval)} onChange={(e) => c.setField('requireApproval', e.target.checked)} /> {t('page.contracts.input.requireApproval')}</label>
                </Colxx>
                <Colxx xxs="12"><InputField name="notes" label="page.contracts.input.notes" value={form.notes} maxLength={300} onChange={(e) => c.setField('notes', e.target.value)} feedbackText={err('notes')} /></Colxx>
              </Row>
              <div className="d-flex justify-content-between align-items-center mt-3">
                <h6 className="mb-0">{t('page.contracts.lines.title')}</h6>
                <Button size="sm" color="secondary" onClick={c.openProducts}><i className="bi bi-search" /> {t('page.contracts.button.addProduct')}</Button>
              </div>
              {c.linesError && <div className="text-danger small">{t(c.linesError)}</div>}
              <table className="table table-sm mt-2"><thead><tr>
                <th>{t('page.contracts.lines.product')}</th><th>{t('page.contracts.lines.qty')}</th><th>{t('page.contracts.lines.price')}</th><th>{t('page.contracts.lines.discount')}</th><th>{t('page.contracts.lines.tax')}</th><th className="text-end">{t('page.contracts.lines.total')}</th><th />
              </tr></thead><tbody>
                {c.lines.map((l, i) => (
                  <tr key={`${l.productCode}-${l.unitId}-${i}`}>
                    <td>{l.productCode} {l.productName !== l.productCode ? l.productName : ''} {l.unitName}</td>
                    <td><Input bsSize="sm" value={l.qty} onChange={(e) => c.setLine(i, 'qty', e.target.value)} /></td>
                    <td><Input bsSize="sm" value={l.price} onChange={(e) => c.setLine(i, 'price', e.target.value)} /></td>
                    <td><Input bsSize="sm" value={l.discountPercent} onChange={(e) => c.setLine(i, 'discountPercent', e.target.value)} /></td>
                    <td><Input bsSize="sm" value={l.taxPercent} onChange={(e) => c.setLine(i, 'taxPercent', e.target.value)} /></td>
                    <td className="text-end">{money(lineTotal(l))}</td>
                    <td className="text-end"><Button size="xs" color="danger" onClick={() => c.removeLine(i)}><i className="bi bi-trash" /></Button></td>
                  </tr>
                ))}
              </tbody></table>
            </>
          )}
        </ModalBody>
        <ModalFooter><Button color="secondary" onClick={c.closeForm}>{t('page.contracts.button.close')}</Button><Button color="primary" onClick={c.save}>{t('page.contracts.button.save')}</Button></ModalFooter>
      </Modal>

      <Modal isOpen={Boolean(c.productSearch)} toggle={() => c.setProductSearch(null)}>
        <ModalHeader toggle={() => c.setProductSearch(null)}>{t('page.contracts.button.addProduct')}</ModalHeader>
        <ModalBody>
          <Input value={c.productSearch?.text || ''} placeholder={t('page.contracts.search.placeholder')} onChange={(e) => c.searchProducts(e.target.value)} />
          <table className="table table-sm mt-2"><tbody>
            {(c.productSearch?.rows || []).map((r) => (
              <tr key={`${r.code}-${r.unitId}`} style={{ cursor: 'pointer' }} onClick={() => c.pickProduct(r)}><td>{r.code}</td><td>{r.name}</td><td>{r.unitName}</td><td className="text-end">{money(r.price1)}</td></tr>
            ))}
          </tbody></table>
        </ModalBody>
      </Modal>

      <Modal isOpen={Boolean(c.confirm)} toggle={c.closeConfirm}>
        <ModalBody>{c.confirm ? t(c.confirm.messageId) : ''}</ModalBody>
        <ModalFooter><Button color="secondary" onClick={c.closeConfirm}>{t('page.contracts.button.no')}</Button><Button color="primary" onClick={c.runConfirmed}>{t('page.contracts.button.yes')}</Button></ModalFooter>
      </Modal>
    </>
  );
};

export default Contracts;
