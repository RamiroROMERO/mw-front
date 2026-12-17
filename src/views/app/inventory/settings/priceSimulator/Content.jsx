import { useIntl } from 'react-intl';
import { Card, CardBody, Row, Button, Table, Input, Badge, FormGroup, Label } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import Confirmation from '@Containers/ui/confirmationMsg';
import { showDate } from '@Helpers/companyDate';
import usePriceSimulator from './usePriceSimulator';
import { toggleLevel, money } from './priceSimulatorRules';

// Simulador de precios (SPEC v2-208-sr). Simular solo calcula; aplicar exige motivo y deja historial.
const PriceSimulator = ({ setLoading }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const s = usePriceSimulator({ setLoading });
  const { form, errors, sendForm, result } = s;
  const typeOptions = [{ value: 0, label: t('priceSimulator.all') }, ...s.types];
  const tradeOptions = [{ value: 0, label: t('priceSimulator.all') }, ...s.trades];
  const err = (key) => (sendForm && errors[key] ? <div className="text-danger small">{t(errors[key])}</div> : null);

  return (
    <Row>
      <Colxx xxs="12">
        <Card className="mb-3"><CardBody>
          <Row>
            <Colxx xxs="12" md="3">
              <SearchSelect label={t('priceSimulator.type')} name="typeId" inputValue={form.typeId} options={typeOptions} onChange={(e) => s.onChange('typeId', Number(e.target.value) || 0)} />
            </Colxx>
            <Colxx xxs="12" md="3">
              <SearchSelect label={t('priceSimulator.brand')} name="tradeId" inputValue={form.tradeId} options={tradeOptions} onChange={(e) => s.onChange('tradeId', Number(e.target.value) || 0)} />
            </Colxx>
            <Colxx xxs="12" md="3">
              <FormGroup><Label>{t('priceSimulator.product')}</Label>
                <Input value={form.productCode} maxLength={20} onChange={(e) => s.onChange('productCode', e.target.value)} /></FormGroup>
            </Colxx>
            <Colxx xxs="12" md="3">
              <FormGroup><Label>{t('priceSimulator.mode')}</Label>
                <Input type="select" value={form.mode} onChange={(e) => s.onChange('mode', e.target.value)}>
                  <option value="percent">{t('priceSimulator.mode.percent')}</option>
                  <option value="margin">{t('priceSimulator.mode.margin')}</option>
                </Input></FormGroup>
            </Colxx>
          </Row>
          <Row>
            <Colxx xxs="12" md="3">
              <FormGroup><Label>{form.mode === 'percent' ? t('priceSimulator.value.percent') : t('priceSimulator.value.margin')} *</Label>
                <Input value={form.value} invalid={sendForm && !!errors.value} inputMode="decimal" maxLength={8} onChange={(e) => s.onChange('value', e.target.value)} />
                {err('value')}</FormGroup>
            </Colxx>
            <Colxx xxs="12" md="5">
              <Label>{t('priceSimulator.levels')} *</Label>
              <div>
                {[1, 2, 3].map((l) => (
                  <Button key={l} size="sm" className="me-2" color={form.levels.includes(l) ? 'primary' : 'outline-primary'} onClick={() => s.onChange('levels', toggleLevel(form.levels, l))}>
                    {t('priceSimulator.level')} {l}
                  </Button>
                ))}
              </div>
              {err('levels')}
            </Colxx>
            <Colxx xxs="12" md="4" className="d-flex align-items-end">
              <Button color="primary" onClick={s.fnSimulate}>{t('priceSimulator.simulate')}</Button>
            </Colxx>
          </Row>
        </CardBody></Card>

        {result && (
          <Card className="mb-3"><CardBody>
            <div className="mb-2">
              <Badge color="info" className="me-2">{t('priceSimulator.summary.rows')}: {result.summary.rows}</Badge>
              <Badge color="success" className="me-2">{t('priceSimulator.summary.changed')}: {result.summary.changed}</Badge>
              <Badge color="warning" className="me-2">{t('priceSimulator.summary.withoutCost')}: {result.summary.withoutCost}</Badge>
              <Badge color="secondary" className="me-2">{t('priceSimulator.summary.margin')}: {money(result.summary.avgCurrentMargin)}% → {money(result.summary.avgNewMargin)}%</Badge>
              <Badge color="secondary">{t('priceSimulator.summary.change')}: {money(result.summary.avgPriceChangePct)}%</Badge>
            </div>
            <div style={{ maxHeight: 420, overflow: 'auto' }}>
              <Table size="sm" responsive>
                <thead><tr>
                  <th />
                  <th>{t('priceSimulator.col.product')}</th><th>{t('priceSimulator.col.unit')}</th><th className="text-end">{t('priceSimulator.col.cost')}</th>
                  {form.levels.map((l) => (<th key={l} className="text-end">{t('priceSimulator.level')} {l}</th>))}
                </tr></thead>
                <tbody>
                  {result.rows.map((r) => (
                    <tr key={r.distId} className={s.excluded.has(r.distId) ? 'text-muted' : ''}>
                      <td><Input type="checkbox" title={t('priceSimulator.exclude')} checked={s.excluded.has(r.distId)} onChange={() => s.toggleExcluded(r.distId)} /></td>
                      <td>{r.productCode} - {r.productName}</td><td>{r.unitName}</td>
                      <td className="text-end">{r.withoutCost ? '-' : money(r.cost)}</td>
                      {form.levels.map((l) => (
                        <td key={l} className="text-end">
                          {money(r.currentPrices[l - 1])} → <strong>{money(r.newPrices[l - 1])}</strong>
                          <div className="small text-muted">{money(r.currentMargins[l - 1])}% → {money(r.newMargins[l - 1])}%</div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
            <Row className="mt-3">
              <Colxx xxs="12" md="8">
                <FormGroup><Label>{t('priceSimulator.reason')} *</Label>
                  <Input value={s.reason} invalid={!!s.reasonError} maxLength={200} onChange={(e) => s.setReason(e.target.value)} />
                  {s.reasonError && <div className="text-danger small">{t(s.reasonError)}</div>}</FormGroup>
              </Colxx>
              <Colxx xxs="12" md="4" className="d-flex align-items-end">
                <Button color="danger" onClick={s.fnAskApply}>{t('priceSimulator.apply')}</Button>
              </Colxx>
            </Row>
          </CardBody></Card>
        )}

        <Card><CardBody>
          <h6>{t('priceSimulator.history')}</h6>
          <Row className="mb-2">
            <Colxx xxs="12" md="4">
              <Input placeholder={t('priceSimulator.product')} value={s.historyCode} onChange={(e) => s.setHistoryCode(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') s.fnHistory(); }} />
            </Colxx>
            <Colxx xxs="12" md="2"><Button color="secondary" onClick={() => s.fnHistory()}>{t('button.search')}</Button></Colxx>
          </Row>
          <Table size="sm" responsive>
            <thead><tr>
              <th>{t('priceSimulator.col.date')}</th><th>{t('priceSimulator.col.product')}</th><th>{t('priceSimulator.col.unit')}</th><th>{t('priceSimulator.col.source')}</th>
              <th className="text-end">{t('priceSimulator.col.cost')}</th>
              {[1, 2, 3].map((l) => (<th key={l} className="text-end">{t('priceSimulator.level')} {l}</th>))}
              <th>{t('priceSimulator.reason')}</th><th>{t('priceSimulator.col.user')}</th>
            </tr></thead>
            <tbody>
              {s.history.data.length === 0 && <tr><td colSpan={10} className="text-muted">{t('priceSimulator.history.empty')}</td></tr>}
              {s.history.data.map((h) => (
                <tr key={h.id}>
                  <td>{showDate(h.createdAt)}</td><td>{h.productCode} - {h.productName}</td><td>{h.unitName}</td><td>{h.source}</td>
                  <td className="text-end">{money(h.oldCost)} → {money(h.newCost)}</td>
                  {[1, 2, 3].map((l) => (<td key={l} className="text-end">{money(h['oldPrice' + l])} → {money(h['newPrice' + l])}</td>))}
                  <td>{h.reason}</td><td>{h.userName}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </CardBody></Card>
      </Colxx>
      <Confirmation open={s.confirmApply} setOpen={s.setConfirmApply} fnOnOk={s.fnApply} title="priceSimulator.confirm" />
    </Row>
  );
};

export default PriceSimulator;
