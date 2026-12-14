import { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { Alert, Badge, Button, Card, CardBody, Col, FormGroup, Input, Label, Row } from 'reactstrap';
import { request } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import {
  AUTO_RECEIPT_KEY, DEFAULT_KEY, LABELS_KEY, RECEIPT_KEY, escposBytes, pickPrinter, readPrinters, savePrinter, sendToPrinter, stationKey, testLines, usbSupported
} from '../../process/restaurant/restaurantPrinting';

// Impresoras de comanda de ESTE equipo (SPEC ERP-CRM-22, entrega 3). La impresora USB es del equipo de caja: la elección se guarda en este navegador por estación y se imprime con
// ESC/POS por WebUSB; sin impresora elegida se usa el diálogo de impresión del navegador.
const PrintersSettings = () => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const [stations, setStations] = useState([]);
  const [printers, setPrinters] = useState(readPrinters());
  const [labels, setLabels] = useState(localStorage.getItem('cft_print_labels') === '1');
  const [autoReceipt, setAutoReceipt] = useState(localStorage.getItem(AUTO_RECEIPT_KEY) === '1');
  const supported = usbSupported();

  useEffect(() => { request.GET('restaurant/settings/restaurant/stations', (res) => setStations(Array.isArray(res?.data) ? res.data : []), () => {}); }, []);

  const rows = [{ key: DEFAULT_KEY, name: t('page.restaurantSettings.printers.default') }, { key: LABELS_KEY, name: t('page.restaurantSettings.printers.labels') }, { key: RECEIPT_KEY, name: t('page.restaurantSettings.printers.receipt') },
    ...stations.map((s) => ({ key: stationKey(s.id), name: s.name }))];

  const pick = async (key) => {
    try { setPrinters(savePrinter(key, await pickPrinter())); } catch (err) { if (err?.name !== 'NotFoundError') createNotification('warning', 'page.restaurantSettings.printers.pickError', 'alert.warning.title'); }
  };
  const test = async (key) => {
    try { await sendToPrinter(printers[key], escposBytes(testLines(printers[key].name))); } catch { createNotification('warning', 'page.restaurantSettings.printers.testError', 'alert.warning.title'); }
  };
  const toggleAutoReceipt = (value) => { setAutoReceipt(value); localStorage.setItem(AUTO_RECEIPT_KEY, value ? '1' : '0'); };
  const toggleLabels = (value) => { setLabels(value); localStorage.setItem('cft_print_labels', value ? '1' : '0'); };

  return (
    <Card className="mb-4">
      <CardBody>
        <h5>{t('page.restaurantSettings.printers.title')}</h5>
        {!supported && <Alert color="warning">{t('page.restaurantSettings.printers.unsupported')}</Alert>}
        <div className="small text-muted mb-2">{t('page.restaurantSettings.printers.note')}</div>
        <Row className="g-3 mb-3">
          {rows.map((row) => {
            const chosen = printers[row.key];
            return (
              <Col key={row.key} xs={12} md={6} xl={4}>
                <Card className="h-100 border" style={{ borderColor: chosen ? 'var(--bs-success)' : undefined }}>
                  <CardBody className="d-flex flex-column">
                    <div className="d-flex align-items-center mb-3">
                      <i className={`bi bi-printer fs-1 me-3 ${chosen ? 'text-success' : 'text-muted'}`} />
                      <div className="flex-grow-1">
                        <div className="fw-bold">{row.name}</div>
                        {chosen
                          ? <Badge color="success" pill>{chosen.name || 'USB'}</Badge>
                          : <Badge color="secondary" pill>{t('page.restaurantSettings.printers.none')}</Badge>}
                      </div>
                    </div>
                    <div className="mt-auto d-flex flex-wrap gap-1">
                      <Button size="sm" color="primary" disabled={!supported} onClick={() => pick(row.key)}><i className="bi bi-usb-plug" /> {t('page.restaurantSettings.printers.select')}</Button>
                      {chosen && <Button size="sm" color="info" onClick={() => test(row.key)}><i className="bi bi-printer" /> {t('page.restaurantSettings.printers.test')}</Button>}
                      {chosen && <Button size="sm" color="danger" outline onClick={() => setPrinters(savePrinter(row.key, null))}><i className="bi bi-x-circle" /> {t('page.restaurantSettings.printers.remove')}</Button>}
                    </div>
                  </CardBody>
                </Card>
              </Col>
            );
          })}
        </Row>
        <FormGroup check><Label check><Input type="checkbox" checked={labels} onChange={(e) => toggleLabels(e.target.checked)} /> {t('page.restaurantSettings.printers.labelsToggle')}</Label></FormGroup>
        <FormGroup check><Label check><Input type="checkbox" checked={autoReceipt} onChange={(e) => toggleAutoReceipt(e.target.checked)} /> {t('page.restaurantSettings.printers.autoReceipt')}</Label></FormGroup>
      </CardBody>
    </Card>
  );
};

export default PrintersSettings;
