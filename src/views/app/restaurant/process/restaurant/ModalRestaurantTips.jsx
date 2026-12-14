import { useIntl } from 'react-intl';
import { Alert, Badge, Button, Input, Modal, ModalBody, ModalFooter, ModalHeader, Nav, NavItem, NavLink, Table } from 'reactstrap';
import { formatNumber } from '@Helpers/Utils';
import DateCalendar from '@Components/dateCalendar';
import { showDate } from '@Helpers/companyDate';

// Pago y reporte de propinas del restaurante (SPEC ERP-CRM-22, entrega 2B). Un solo `useIntl`.
const ModalRestaurantTips = ({ tips }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const money = (v) => formatNumber(Number(v) || 0);
  const sellers = [...new Map(tips.tips.map((tip) => [tip.sellerId, tip.sellerName || t('page.restaurant.tips.noSeller')])).entries()];

  return (
    <Modal isOpen={tips.open} toggle={() => tips.setOpen(false)} size="xl" centered scrollable>
      <ModalHeader toggle={() => tips.setOpen(false)}>{t('page.restaurant.tips.title')}</ModalHeader>
      <ModalBody>
        <Nav tabs className="mb-3">
          {['pay', 'report'].map((tab) => <NavItem key={tab}><NavLink active={tips.tab === tab} className="cursor-pointer" onClick={() => tips.setTab(tab)}>{t(`page.restaurant.tips.tab.${tab}`)}</NavLink></NavItem>)}
        </Nav>
        {tips.tab === 'pay' && (
          <>
            {!tips.session && <Alert color="warning">{t('page.restaurant.pay.noSession')}</Alert>}
            <div className="d-flex flex-wrap gap-2 mb-2">
              {sellers.map(([id, name]) => <Button key={id} size="sm" color="secondary" outline onClick={() => tips.pickSeller(id)}>{t('page.restaurant.tips.selectSeller', { name })}</Button>)}
            </div>
            <Table size="sm" hover>
              <thead><tr><th /><th>{t('page.restaurant.tips.seller')}</th><th>{t('page.restaurant.close.date')}</th><th>{t('page.restaurant.tickets.number')}</th><th className="text-end">{t('page.restaurant.pay.tip')}</th><th>{t('page.restaurant.tips.kind')}</th></tr></thead>
              <tbody>
                {tips.tips.length === 0 && <tr><td colSpan={6} className="text-muted">{t('page.restaurant.tips.empty')}</td></tr>}
                {tips.tips.map((tip) => (
                  <tr key={tip.id} className="cursor-pointer" onClick={() => tips.toggle(tip.id)}>
                    <td><Input type="checkbox" readOnly checked={tips.selected.includes(tip.id)} /></td>
                    <td>{tip.sellerName || t('page.restaurant.tips.noSeller')}</td><td>{showDate(tip.date)}</td><td>{tip.source} #{tip.sourceId}</td>
                    <td className="text-end">{money(tip.amount)}</td>
                    <td>{tip.isCash ? <Badge color="success">{t('page.restaurant.pay.cash')}</Badge> : <Badge color="info">{t('page.restaurant.tips.bank')}</Badge>}{!tip.accounted && <Badge color="secondary" className="ms-1">{t('page.restaurant.tips.notAccounted')}</Badge>}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <div className="d-flex flex-wrap gap-3 align-items-center">
              <strong>{t('page.restaurant.tips.selected', { total: money(tips.total) })}</strong>
              <Input type="select" style={{ width: 280 }} value={tips.methodId} onChange={(e) => tips.setMethodId(Number(e.target.value))}>
                <option value={0}>{t('page.restaurant.tips.method')}</option>
                {tips.methods.map((m) => <option key={m.id} value={m.id}>{m.description}</option>)}
              </Input>
              <Input style={{ width: 280 }} value={tips.notes} maxLength={120} placeholder={t('page.restaurant.pay.notes')} onChange={(e) => tips.setNotes(e.target.value)} />
              <Button color="success" className="caf-btn" disabled={tips.busy || tips.selected.length === 0} onClick={tips.pay}><i className="bi bi-cash-coin" /> {t('page.restaurant.tips.pay')}</Button>
            </div>
          </>
        )}
        {tips.tab === 'report' && (
          <>
            <div className="d-flex gap-2 mb-3">
              <div style={{ width: 220 }}><DateCalendar name="dateStart" label="select.dateStart" value={tips.range.dateStart} onChange={(e) => tips.setRangeField('dateStart', e.target.value)} /></div>
              <div style={{ width: 220 }}><DateCalendar name="dateEnd" label="select.dateEnd" value={tips.range.dateEnd} onChange={(e) => tips.setRangeField('dateEnd', e.target.value)} /></div>
            </div>
            <Table size="sm">
              <thead><tr><th>{t('page.restaurant.tips.seller')}</th><th>{t('page.restaurant.tickets.state')}</th><th className="text-end">#</th><th className="text-end">{t('page.restaurant.tips.cashTotal')}</th><th className="text-end">{t('page.restaurant.total')}</th></tr></thead>
              <tbody>
                {tips.report.rows.length === 0 && <tr><td colSpan={5} className="text-muted">{t('page.restaurant.tips.empty')}</td></tr>}
                {tips.report.rows.map((r) => <tr key={`${r.sellerId}-${r.state}`}><td>{r.sellerName}</td><td>{t(`page.restaurant.tips.state.${r.state}`)}</td><td className="text-end">{r.count}</td><td className="text-end">{money(r.cash)}</td><td className="text-end">{money(r.total)}</td></tr>)}
                <tr><td colSpan={4}><strong>{t('page.restaurant.total')}</strong></td><td className="text-end"><strong>{money(tips.report.total)}</strong></td></tr>
              </tbody>
            </Table>
          </>
        )}
      </ModalBody>
      <ModalFooter><Button color="secondary" className="caf-btn" onClick={() => tips.setOpen(false)}>{t('page.restaurant.button.cancel')}</Button></ModalFooter>
    </Modal>
  );
};

export default ModalRestaurantTips;
