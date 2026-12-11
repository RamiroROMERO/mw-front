import { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { Button, Card, CardBody, FormGroup, Input, Label } from 'reactstrap';
import { request, notifyError } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { normalizeSettings } from '../../process/cafeteria/cafeteriaPayRules';

const PATH = 'billing/settings/cafeteria/checkoutSettings';
const PERIODS = ['DAY', 'WEEK', 'MONTH'];

// Configuración del cobro (SPEC ERP-CRM-22, entrega 2): documento del ticket, qué se permite cobrar y la propina. El back valida documento y cuenta.
const CheckoutSettings = () => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const [form, setForm] = useState(normalizeSettings(undefined));
  const [busy, setBusy] = useState(false);
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const [documents, setDocuments] = useState({ ticket: [], invoice: [] });
  const [accounts, setAccounts] = useState([]);
  // Los selects con búsqueda mandan "0" al limpiarse: aquí vacío significa "sin elegir".
  const pick = (key) => (e) => set(key, e.target.value === '0' ? '' : String(e.target.value));
  const toOptions = (list) => list.map((item) => ({ label: `${item.code} - ${item.name}`, value: item.code }));

  useEffect(() => {
    request.GET(PATH, (res) => setForm(normalizeSettings(res?.data)), () => {});
    request.GET(`${PATH}/documents`, (res) => setDocuments({ ticket: res?.data?.ticket || [], invoice: res?.data?.invoice || [] }), () => {});
    request.GET('accounting/settings/accountants/getSL?status=1', (res) => setAccounts((Array.isArray(res?.data) ? res.data : []).filter((a) => Number(a.opera) === 1).map((a) => ({ label: `${a.cta} - ${a.nombre}`, value: a.cta }))), () => {});
  }, []);

  const save = () => {
    if (!form.allowTicket && !form.allowInvoice) { createNotification('warning', 'page.cafeteriaSettings.checkout.error.mode', 'alert.warning.title'); return; }
    if (form.allowTicket && !form.ticketDocumentCode.trim()) { createNotification('warning', 'page.cafeteriaSettings.checkout.error.document', 'alert.warning.title'); return; }
    setBusy(true);
    const { configured, ...body } = form; // eslint-disable-line no-unused-vars
    request.PUT(PATH, body, (res) => { setBusy(false); setForm(normalizeSettings(res?.data)); }, (err) => { setBusy(false); notifyError(err, 'page.cafeteria.msg.error'); }, true);
  };

  return (
    <Card className="mb-4">
      <CardBody>
        <h5>{t('page.cafeteriaSettings.checkout.title')}</h5>
        <div className="d-flex flex-wrap gap-4 mb-3">
          <FormGroup check><Label check><Input type="checkbox" checked={form.allowTicket} onChange={(e) => set('allowTicket', e.target.checked)} /> {t('page.cafeteriaSettings.checkout.allowTicket')}</Label></FormGroup>
          <FormGroup check><Label check><Input type="checkbox" checked={form.allowInvoice} onChange={(e) => set('allowInvoice', e.target.checked)} /> {t('page.cafeteriaSettings.checkout.allowInvoice')}</Label></FormGroup>
          <FormGroup check><Label check><Input type="checkbox" checked={form.recipeStock} onChange={(e) => set('recipeStock', e.target.checked)} /> {t('page.cafeteriaSettings.checkout.recipeStock')}</Label></FormGroup>
          <FormGroup check><Label check><Input type="checkbox" checked={form.tipEnabled} onChange={(e) => set('tipEnabled', e.target.checked)} /> {t('page.cafeteriaSettings.checkout.tipEnabled')}</Label></FormGroup>
        </div>
        <div className="d-flex flex-wrap gap-3 align-items-end">
          <div style={{ width: 280 }}><SearchSelect label="page.cafeteriaSettings.checkout.document" name="ticketDocumentCode" inputValue={form.ticketDocumentCode} options={toOptions(documents.ticket)} onChange={pick('ticketDocumentCode')} /></div>
          <div style={{ width: 280 }}><SearchSelect label="page.cafeteriaSettings.checkout.invoiceDocument" name="invoiceDocumentCode" inputValue={form.invoiceDocumentCode} options={toOptions(documents.invoice)} onChange={pick('invoiceDocumentCode')} /></div>
          {form.tipEnabled && (
            <>
              <FormGroup check className="mb-3"><Label check><Input type="checkbox" checked={form.tipCashAccounting} onChange={(e) => set('tipCashAccounting', e.target.checked)} /> {t('page.cafeteriaSettings.checkout.tipCashAccounting')}</Label></FormGroup>
              <FormGroup style={{ width: 200 }}>
                <Label>{t('page.cafeteriaSettings.checkout.tipPayPeriod')}</Label>
                <Input type="select" value={form.tipPayPeriod} onChange={(e) => set('tipPayPeriod', e.target.value)}>{PERIODS.map((p) => <option key={p} value={p}>{t(`page.cafeteriaSettings.checkout.period.${p}`)}</option>)}</Input>
              </FormGroup>
              <div style={{ width: 340 }}><SearchSelect label="page.cafeteriaSettings.checkout.payableAccount" name="tipsPayableCtaCode" inputValue={form.tipsPayableCtaCode} options={accounts} onChange={pick('tipsPayableCtaCode')} /></div>
            </>
          )}
          <Button color="primary" className="mb-3" disabled={busy} onClick={save}>{t('page.cafeteriaSettings.save')}</Button>
        </div>
        <small className="text-muted">{t('page.cafeteriaSettings.checkout.note')}</small>
      </CardBody>
    </Card>
  );
};

export default CheckoutSettings;
