import { useIntl } from 'react-intl';
import { Alert, Badge, Button, FormGroup, Input, Label, Modal, ModalBody, ModalFooter, ModalHeader, Table } from 'reactstrap';
import { formatNumber } from '@Helpers/Utils';
import DateCalendar from '@Components/dateCalendar';
import { showDate } from '@Helpers/companyDate';
import { localDate } from './restaurantReservationRules';
import { stateKey } from './restaurantWasteRules';

// Mermas del restaurante: lista del día, detalle con anulación y formulario de registro. Un solo `useIntl`: los textos nunca se piden dentro de condiciones.
const ModalRestaurantWaste = ({ waste }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const money = (v) => formatNumber(Number(v) || 0);
  const invalid = (key) => Boolean(waste.form?.sendForm && waste.errors[key]);
  const err = (key) => waste.form?.sendForm && waste.errors[key] && <div className="text-danger small mt-1">{t(waste.errors[key])}</div>;

  return (
    <Modal isOpen={waste.open} toggle={waste.close} size="xl" centered scrollable>
      <ModalHeader toggle={waste.close}>{t('page.restaurant.waste.title')}</ModalHeader>
      <ModalBody>
        {!waste.config.configured && <Alert color="warning">{t('page.restaurant.waste.notConfigured')}</Alert>}
        {waste.form ? (
          <>
            <div className="row">
              <div className="col-md-4"><FormGroup><Label>{t('page.restaurant.waste.store')}</Label>
                <Input type="select" bsSize="lg" invalid={invalid('storeId')} value={waste.form.storeId} onChange={(e) => waste.setField('storeId', e.target.value)}>
                  <option value="">{t('page.restaurant.reservations.select')}</option>
                  {waste.config.stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </Input>{err('storeId')}</FormGroup></div>
              <div className="col-md-4"><FormGroup><Label>{t('page.restaurant.waste.reason')}</Label>
                <Input type="select" bsSize="lg" invalid={invalid('reasonId')} value={waste.form.reasonId} onChange={(e) => waste.setField('reasonId', e.target.value)}>
                  <option value="">{t('page.restaurant.reservations.select')}</option>
                  {waste.config.reasons.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </Input>{err('reasonId')}</FormGroup></div>
              <div className="col-md-4"><DateCalendar name="date" label="page.restaurant.waste.date" value={waste.form.date} maxDate={localDate()} onChange={(e) => waste.setField('date', e.target.value)} feedbackText={waste.form?.sendForm ? waste.errors.date : undefined} /></div>
            </div>
            <FormGroup><Label>{t('page.restaurant.waste.notes')}</Label><Input bsSize="lg" maxLength={200} invalid={invalid('notes')} value={waste.form.notes} onChange={(e) => waste.setField('notes', e.target.value)} />{err('notes')}</FormGroup>
            <div className="row">
              <div className="col-md-6">
                <Label>{t('page.restaurant.waste.search')}</Label>
                <Input bsSize="lg" disabled={!(Number(waste.form.storeId) > 0)} value={waste.search} placeholder={t('page.restaurant.waste.searchPlaceholder')} onChange={(e) => waste.setSearch(e.target.value)} />
                <div className="mt-2" style={{ maxHeight: 260, overflowY: 'auto' }}>
                  {waste.results.map((product) => (
                    <button type="button" key={product.productCode} className="caf-tile mb-2" style={{ minHeight: 52, flexDirection: 'row', justifyContent: 'space-between' }} onClick={() => waste.pickProduct(product)}>
                      <span className="text-start">{product.name}</span><span className="small text-muted">{t('page.restaurant.waste.stock', { qty: money(product.stock) })}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="col-md-6">
                <Label>{t('page.restaurant.waste.lines')}</Label>
                {waste.form.lines.length === 0 && <div className="text-muted">{t('page.restaurant.waste.noLines')}</div>}
                {waste.form.lines.map((line) => (
                  <div key={line.productCode} className="d-flex align-items-center gap-2 mb-2">
                    <span className="flex-grow-1">{line.name}</span>
                    <Input bsSize="lg" style={{ width: 110 }} inputMode="decimal" value={line.qty} onChange={(e) => waste.changeQty(line.productCode, e.target.value)} />
                    <Button color="danger" outline onClick={() => waste.dropLine(line.productCode)} aria-label={t('page.restaurant.line.remove')}><i className="bi bi-trash" /></Button>
                  </div>
                ))}
                {err('lines')}
                <div className="mt-2 text-end">{t('page.restaurant.waste.estimated')}: <strong>{money(waste.estimated)}</strong></div>
              </div>
            </div>
          </>
        ) : waste.detail ? (
          <>
            <div className="mb-2"><strong>{waste.detail.documentCode}-{waste.detail.documentId}</strong> · {showDate(waste.detail.date)} · {waste.detail.storeName} · {waste.detail.reasonName} <Badge color={waste.detail.state === 'POSTED' ? 'success' : 'secondary'}>{t(stateKey(waste.detail.state))}</Badge></div>
            {waste.detail.notes && <div className="text-muted mb-2">{waste.detail.notes}</div>}
            {waste.detail.voidReason && <Alert color="secondary">{t('page.restaurant.waste.voidReason', { reason: waste.detail.voidReason })}</Alert>}
            <Table size="sm"><thead><tr><th>{t('page.restaurant.waste.product')}</th><th className="text-end">{t('page.restaurant.waste.qty')}</th><th className="text-end">{t('page.restaurant.waste.cost')}</th></tr></thead>
              <tbody>{waste.detail.lines.map((line) => <tr key={line.productCode}><td>{line.productName || line.productCode}</td><td className="text-end">{money(line.qty)}</td><td className="text-end">{money(line.total)}</td></tr>)}</tbody></Table>
            {waste.detail.state === 'POSTED' && (waste.voiding ? (
              <div className="d-flex gap-2 align-items-center">
                <Input bsSize="lg" maxLength={120} value={waste.voiding.reason} placeholder={t('page.restaurant.waste.voidPlaceholder')} onChange={(e) => waste.setVoidReason(e.target.value)} />
                <Button color="danger" disabled={!waste.voidReasonOk || waste.busy} onClick={waste.confirmVoid}>{t('page.restaurant.waste.void')}</Button>
                <Button color="secondary" outline onClick={waste.cancelVoid}>{t('page.restaurant.button.cancel')}</Button>
              </div>
            ) : <Button color="danger" outline onClick={() => waste.askVoid(waste.detail)}>{t('page.restaurant.waste.void')}</Button>)}
          </>
        ) : (
          <>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <div style={{ width: 220 }}><DateCalendar name="date" label="page.restaurant.waste.date" value={waste.date} onChange={(e) => e.target.value && waste.setDate(e.target.value)} /></div>
              <Button color="primary" className="caf-btn" disabled={!waste.config.configured} onClick={waste.newWaste}><i className="bi bi-trash3" /> {t('page.restaurant.waste.new')}</Button>
            </div>
            {waste.list.length === 0 && <Alert color="light">{t('page.restaurant.waste.empty')}</Alert>}
            {waste.list.map((row) => (
              <button type="button" key={row.id} className="caf-tile mb-2" style={{ minHeight: 56, flexDirection: 'row', justifyContent: 'space-between' }} onClick={() => waste.showDetail(row)}>
                <span className="text-start"><strong>{row.documentCode}-{row.documentId}</strong> · {row.reasonName} · {row.storeName} <Badge color={row.state === 'POSTED' ? 'success' : 'secondary'}>{t(stateKey(row.state))}</Badge></span>
                <strong>{money(row.total)}</strong>
              </button>
            ))}
          </>
        )}
      </ModalBody>
      <ModalFooter>
        {waste.form ? (
          <>
            <Button color="secondary" onClick={waste.cancelForm}>{t('page.restaurant.button.cancel')}</Button>
            <Button color="primary" disabled={waste.busy} onClick={waste.save}>{t('page.restaurant.waste.save')}</Button>
          </>
        ) : waste.detail ? <Button color="secondary" onClick={waste.closeDetail}>{t('page.restaurant.waste.back')}</Button> : <Button color="secondary" onClick={waste.close}>{t('page.restaurant.reservations.close')}</Button>}
      </ModalFooter>
    </Modal>
  );
};

export default ModalRestaurantWaste;
