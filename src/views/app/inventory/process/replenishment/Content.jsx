import { useIntl } from 'react-intl';
import { Card, CardBody, Row, Button, Table, Input, FormGroup, Label, Badge, Modal, ModalHeader, ModalBody, ModalFooter } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import Confirmation from '@Containers/ui/confirmationMsg';
import { showDate } from '@Helpers/companyDate';
import useReplenishment from './useReplenishment';
import { lineKey, canSelect, qty, money } from './replenishmentRules';

const REORDER_FIELDS = [['leadDays', 'replenishment.reorder.leadDays'], ['safetyDays', 'replenishment.reorder.safetyDays'], ['cycleDays', 'replenishment.reorder.cycleDays']];

// Reabastecimiento (SPEC v2-209-sr): sugerido de compra y mínimos y máximos.
const Replenishment = ({ setLoading }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const s = useReplenishment({ setLoading });
  const storeOpts = [{ value: 0, label: t('replenishment.all') }, ...s.stores];
  const provOpts = [{ value: 0, label: t('replenishment.all') }, ...s.providers];
  const pager = (offset, total, setOffset, load) => (
    <div className="d-flex justify-content-end align-items-center mt-2">
      <span className="me-3">{total === 0 ? 0 : offset + 1}-{Math.min(offset + s.LIMIT, total)} / {total}</span>
      <Button size="sm" color="light" disabled={offset === 0} onClick={() => { const o = Math.max(0, offset - s.LIMIT); setOffset(o); load(o); }}>{'<'}</Button>
      <Button size="sm" color="light" className="ms-1" disabled={offset + s.LIMIT >= total} onClick={() => { const o = offset + s.LIMIT; setOffset(o); load(o); }}>{'>'}</Button>
    </div>
  );
  const rowsSel = s.data.rows.filter(canSelect);
  const allSel = rowsSel.length > 0 && rowsSel.every((r) => s.selected.has(lineKey(r)));

  return (
    <Row>
      <Colxx xxs="12">
        <div className="mb-3">
          <Button color={s.tab === 'suggest' ? 'primary' : 'light'} onClick={() => s.setTab('suggest')}>{t('replenishment.tab.suggest')}</Button>
          <Button color={s.tab === 'limits' ? 'primary' : 'light'} className="ms-2" onClick={() => s.setTab('limits')}>{t('replenishment.tab.limits')}</Button>
          <Button color="success" outline className="ms-3" onClick={s.openReorder}>{t('replenishment.reorder.open')}</Button>
        </div>

        {s.tab === 'suggest' && (
          <Card className="mb-3"><CardBody>
            <Row>
              <Colxx xxs="12" md="3"><SearchSelect label="replenishment.store" name="storeId" inputValue={s.filters.storeId} options={storeOpts} onChange={(e) => s.setFilters((f) => ({ ...f, storeId: Number(e.target.value) || 0 }))} /></Colxx>
              <Colxx xxs="12" md="3"><SearchSelect label="replenishment.provider" name="providerId" inputValue={s.filters.providerId} options={provOpts} onChange={(e) => s.setFilters((f) => ({ ...f, providerId: Number(e.target.value) || 0 }))} /></Colxx>
              <Colxx xxs="12" md="3"><FormGroup><Label>{t('replenishment.search')}</Label>
                <Input value={s.filters.search} onChange={(e) => s.setFilters((f) => ({ ...f, search: e.target.value }))} /></FormGroup></Colxx>
              <Colxx xxs="12" md="3"><SearchSelect label="replenishment.paymentType" name="paymentTypeId" inputValue={s.paymentTypeId} options={s.paymentTypes} onChange={(e) => s.setPaymentTypeId(Number(e.target.value) || 0)} />
                {s.sendForm && s.orderErrors.paymentTypeId && <div className="text-danger small">{t(s.orderErrors.paymentTypeId)}</div>}</Colxx>
            </Row>
            {s.data.summary && (
              <div className="mb-2">
                <Badge color="info" className="me-2">{t('replenishment.summary.total')}: {s.data.summary.total}</Badge>
                <Badge color="warning" className="me-2">{t('replenishment.summary.noProvider')}: {s.data.summary.withoutProvider}</Badge>
                <Badge color="secondary">{t('replenishment.summary.products')}: {s.data.summary.products}</Badge>
              </div>
            )}
            <Table size="sm" responsive hover>
              <thead><tr>
                <th><Input type="checkbox" checked={allSel} onChange={s.toggleAll} /></th>
                <th>{t('replenishment.store')}</th><th>{t('replenishment.product')}</th>
                <th className="text-end">{t('replenishment.min')}</th><th className="text-end">{t('replenishment.max')}</th>
                <th className="text-end">{t('replenishment.existence')}</th><th className="text-end">{t('replenishment.inTransit')}</th>
                <th className="text-end">{t('replenishment.suggested')}</th><th>{t('replenishment.provider')}</th><th style={{ width: 120 }}>{t('replenishment.qty')}</th>
              </tr></thead>
              <tbody>
                {s.data.rows.map((r) => {
                  const k = lineKey(r);
                  const ok = canSelect(r);
                  return (
                    <tr key={k} className={ok ? '' : 'text-muted'}>
                      <td><Input type="checkbox" disabled={!ok} checked={s.selected.has(k)} onChange={() => s.toggle(r)} /></td>
                      <td>{r.storeName}</td><td>{r.productCode} - {r.productName}</td>
                      <td className="text-end">{qty(r.min)}</td><td className="text-end">{qty(r.max)}</td>
                      <td className="text-end">{qty(r.existence)}</td><td className="text-end">{qty(r.inTransit)}</td>
                      <td className="text-end">{qty(r.suggested)}</td>
                      <td>{r.providerName || <span className="text-warning">{t('replenishment.noProvider')}</span>}</td>
                      <td>{s.selected.has(k) && (<>
                        <Input bsSize="sm" value={s.qtys[k] ?? ''} onChange={(e) => s.setQtys((p) => ({ ...p, [k]: e.target.value }))} />
                        {s.sendForm && s.orderErrors[k] && <div className="text-danger small">{t(s.orderErrors[k])}</div>}</>)}</td>
                    </tr>
                  );
                })}
                {s.data.rows.length === 0 && <tr><td colSpan="10" className="text-center">{t('replenishment.empty')}</td></tr>}
              </tbody>
            </Table>
            {pager(s.offset, s.data.total, s.setOffset, s.loadSuggestions)}
            {s.sendForm && s.orderErrors.lines && <div className="text-danger small">{t(s.orderErrors.lines)}</div>}
            <div className="mt-2"><Button color="primary" onClick={s.askCreate}>{t('replenishment.createOrders')} ({s.selected.size})</Button></div>
            {s.result && (
              <div className="mt-3">
                {s.result.created.map((c) => <div key={c.orderId} className="text-success">{t('replenishment.created')} #{c.orderId} - {c.providerId} ({c.lines}) {money(c.total)}</div>)}
                {s.result.failed.map((f) => <div key={f.providerId} className="text-danger">{t('replenishment.failed')} {f.providerId}: {f.message || f.error}</div>)}
              </div>
            )}
          </CardBody></Card>
        )}

        {s.tab === 'limits' && (
          <Card className="mb-3"><CardBody>
            <Row>
              <Colxx xxs="12" md="4"><SearchSelect label="replenishment.store" name="limStoreId" inputValue={s.limFilters.storeId} options={storeOpts} onChange={(e) => s.setLimFilters((f) => ({ ...f, storeId: Number(e.target.value) || 0 }))} /></Colxx>
              <Colxx xxs="12" md="4"><FormGroup><Label>{t('replenishment.search')}</Label>
                <Input value={s.limFilters.search} onChange={(e) => s.setLimFilters((f) => ({ ...f, search: e.target.value }))} /></FormGroup></Colxx>
            </Row>
            <Table size="sm" responsive hover>
              <thead><tr><th>{t('replenishment.store')}</th><th>{t('replenishment.product')}</th><th className="text-end">{t('replenishment.existence')}</th>
                <th style={{ width: 130 }}>{t('replenishment.min')}</th><th style={{ width: 130 }}>{t('replenishment.max')}</th></tr></thead>
              <tbody>
                {s.lim.rows.map((r) => {
                  const k = lineKey(r);
                  const e = s.edits[k] || { min: r.min, max: r.max };
                  const er = (s.sendLim && s.limErrors[k]) || {};
                  return (
                    <tr key={k}>
                      <td>{r.storeName}</td><td>{r.productCode} - {r.productName}</td><td className="text-end">{qty(r.existence)}</td>
                      <td><Input bsSize="sm" disabled={!s.canEditLimits} value={e.min} onChange={(ev) => s.editLimit(r, 'min', ev.target.value)} />{er.min && <div className="text-danger small">{t(er.min)}</div>}</td>
                      <td><Input bsSize="sm" disabled={!s.canEditLimits} value={e.max} onChange={(ev) => s.editLimit(r, 'max', ev.target.value)} />{er.max && <div className="text-danger small">{t(er.max)}</div>}</td>
                    </tr>
                  );
                })}
                {s.lim.rows.length === 0 && <tr><td colSpan="5" className="text-center">{t('replenishment.empty')}</td></tr>}
              </tbody>
            </Table>
            {pager(s.limOffset, s.lim.total, s.setLimOffset, s.loadLimits)}
            {s.sendLim && s.limErrors.rows && <div className="text-danger small">{t(s.limErrors.rows)}</div>}
            {s.canEditLimits && <div className="mt-2"><Button color="primary" onClick={s.saveLimits}>{t('replenishment.saveLimits')}</Button></div>}
          </CardBody></Card>
        )}
      </Colxx>

      <Modal isOpen={s.reorder.open} toggle={() => s.patchReorder({ open: false })} size="xl">
        <ModalHeader toggle={() => s.patchReorder({ open: false })}>{t('replenishment.reorder.title')}</ModalHeader>
        <ModalBody>
          <p className="text-muted small">{t('replenishment.reorder.note')}</p>
          <Row>
            <Colxx xxs="12" md="3"><SearchSelect label="replenishment.store" name="reorderStoreId" inputValue={s.reorder.storeId} options={storeOpts} onChange={(e) => s.patchReorder({ storeId: Number(e.target.value) || 0 })} /></Colxx>
            <Colxx xxs="12" md="2"><FormGroup><Label>{t('replenishment.reorder.months')}</Label>
              <Input type="select" value={s.reorder.params.months} onChange={(e) => s.patchReorder({ params: { ...s.reorder.params, months: Number(e.target.value) } })}>
                <option value={6}>{t('replenishment.reorder.months6')}</option><option value={12}>{t('replenishment.reorder.months12')}</option>
              </Input></FormGroup></Colxx>
            {REORDER_FIELDS.map(([key, label]) => (
              <Colxx xxs="6" md="2" key={key}><FormGroup><Label>{t(label)}</Label>
                <Input invalid={s.reorder.send && Boolean(s.reorderErrors[key])} value={s.reorder.params[key]} onChange={(e) => s.patchReorder({ params: { ...s.reorder.params, [key]: e.target.value } })} />
                {s.reorder.send && s.reorderErrors[key] && <div className="text-danger small">{t(s.reorderErrors[key])}</div>}</FormGroup></Colxx>
            ))}
            <Colxx xxs="12" md="4"><FormGroup><Label>{t('replenishment.search')}</Label>
              <Input value={s.reorder.search} onChange={(e) => s.patchReorder({ search: e.target.value })} /></FormGroup></Colxx>
            <Colxx xxs="12" md="4" className="d-flex align-items-center"><FormGroup check className="mt-3">
              <Input type="checkbox" id="reorderOnlyChanged" checked={s.reorder.onlyChanged} onChange={(e) => s.patchReorder({ onlyChanged: e.target.checked })} />
              <Label check for="reorderOnlyChanged">{t('replenishment.reorder.onlyChanged')}</Label></FormGroup></Colxx>
            <Colxx xxs="12" md="2" className="d-flex align-items-center"><Button color="primary" className="mt-3" onClick={() => s.calculateReorder(0)}>{t('replenishment.reorder.calculate')}</Button></Colxx>
          </Row>
          {s.reorder.calculated && s.reorder.summary && (
            <div className="mb-2"><Badge color="info" className="me-2">{t('replenishment.reorder.since')}: {showDate(s.reorder.summary.since)} ({s.reorder.summary.windowDays})</Badge>
              <Badge color="warning">{t('replenishment.reorder.changed')}: {s.reorder.summary.changed} / {s.reorder.summary.total}</Badge></div>
          )}
          <Table size="sm" responsive hover>
            <thead><tr>
              <th style={{ width: 30 }}><Input type="checkbox" checked={s.reorder.rows.filter((r) => r.changed).length > 0 && s.reorder.rows.filter((r) => r.changed).every((r) => s.reorderSel.has(lineKey(r)))} onChange={s.toggleReorderAll} /></th>
              <th>{t('replenishment.store')}</th><th>{t('replenishment.product')}</th><th className="text-end">{t('replenishment.existence')}</th>
              <th className="text-end">{t('replenishment.reorder.consumed')}</th><th className="text-end">{t('replenishment.reorder.daily')}</th>
              <th className="text-end">{t('replenishment.min')}</th><th className="text-end">{t('replenishment.reorder.proposedMin')}</th>
              <th className="text-end">{t('replenishment.max')}</th><th className="text-end">{t('replenishment.reorder.proposedMax')}</th></tr></thead>
            <tbody>
              {s.reorder.rows.map((r) => (
                <tr key={lineKey(r)}>
                  <td><Input type="checkbox" disabled={!r.changed} checked={s.reorderSel.has(lineKey(r))} onChange={() => s.toggleReorder(r)} /></td>
                  <td>{r.storeName}</td><td>{r.productCode} - {r.productName}</td><td className="text-end">{qty(r.existence)}</td>
                  <td className="text-end">{qty(r.consumed)}</td><td className="text-end">{qty(r.dailyAverage)}</td>
                  <td className="text-end">{money(r.min)}</td><td className={`text-end ${r.proposedMin !== r.min ? 'fw-bold' : ''}`}>{money(r.proposedMin)}</td>
                  <td className="text-end">{money(r.max)}</td><td className={`text-end ${r.proposedMax !== r.max ? 'fw-bold' : ''}`}>{money(r.proposedMax)}</td>
                </tr>
              ))}
              {s.reorder.rows.length === 0 && <tr><td colSpan="10" className="text-center">{t('replenishment.empty')}</td></tr>}
            </tbody>
          </Table>
          {pager(s.reorder.offset, s.reorder.total, (o) => s.patchReorder({ offset: o }), s.calculateReorder)}
        </ModalBody>
        <ModalFooter>
          <Button color="light" onClick={() => s.patchReorder({ open: false })}>{t('button.cancel')}</Button>
          <Button color="primary" disabled={s.reorderSel.size === 0 || !s.canEditLimits} onClick={() => s.setReorderConfirm(true)}>{t('replenishment.reorder.apply')} ({s.reorderSel.size})</Button>
        </ModalFooter>
      </Modal>
      <Confirmation open={s.reorderConfirm} setOpen={s.setReorderConfirm} fnOnOk={s.applyReorder} title={t('replenishment.reorder.confirm')} />
      <Confirmation open={s.confirm} setOpen={s.setConfirm} fnOnOk={s.createOrders} title={t('replenishment.confirm')} />
    </Row>
  );
};

export default Replenishment;
