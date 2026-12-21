import { useIntl } from 'react-intl';
import { Button, Card, CardBody, Modal, ModalBody, ModalFooter, ModalHeader, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { getPrivilegeData } from '@Helpers/Utils';
import PdfModal from '@Components/modal';
import { useCommissions } from './useCommissions';
import { runActions, stateLabelId } from './commissionRules';

// Motor de comisiones (SPEC v2-206-sr). Un solo `useIntl`: los textos nunca se piden dentro de condiciones.
const Commissions = ({ setLoading }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const c = useCommissions({ setLoading });
  const money = (v) => c.formatNumber(Number(v) || 0);
  const priv = getPrivilegeData('01.02.016') || {};
  const canManage = Boolean(getPrivilegeData('99.01.008')?.active ?? getPrivilegeData('99.01.008'));
  const canAll = Boolean(getPrivilegeData('99.01.009')?.active ?? getPrivilegeData('99.01.009'));
  const { detail } = c;
  const actions = runActions(detail, { canManage });

  const lineHead = (
    <tr>
      <th>{t('page.commissions.table.seller')}</th><th className="text-end">{t('page.commissions.table.sales')}</th><th className="text-end">{t('page.commissions.table.returns')}</th>
      <th className="text-end">{t('page.commissions.table.lines')}</th><th className="text-end">{t('page.commissions.table.tier')}</th><th className="text-end">{t('page.commissions.table.total')}</th>
    </tr>
  );
  const lineRow = (l) => (
    <tr key={l.sellerCode}>
      <td>{l.sellerName}</td><td className="text-end">{money(l.sales)}</td><td className="text-end">{money(l.returnsAmount)}</td>
      <td className="text-end">{money(Number(l.linesCommission) - Number(l.returnsCommission || 0))}</td><td className="text-end">{money(l.tierCommission)}</td><td className="text-end fw-bold">{money(l.total)}</td>
    </tr>
  );

  // El estado de cuenta es de UN vendedor: con ver-todo cada fila trae sus botones; sin ese permiso el back usa el código del propio usuario.
  const detailHead = (
    <tr>
      {lineHead.props.children}
      {canAll && <th />}
    </tr>
  );
  const detailRow = (l) => (
    <tr key={l.sellerCode + l.sellerName}>
      <td>{l.sellerName}</td><td className="text-end">{money(l.sales)}</td><td className="text-end">{money(l.returnsAmount)}</td>
      <td className="text-end">{money(Number(l.linesCommission) - Number(l.returnsCommission || 0))}</td><td className="text-end">{money(l.tierCommission)}</td><td className="text-end fw-bold">{money(l.total)}</td>
      {canAll && (
        <td className="text-nowrap">
          <Button size="sm" color="secondary" className="me-1" title={t('page.commissions.button.pdf')} onClick={() => c.statement(detail, l.sellerCode, 'pdf')}><i className="bi bi-file-earmark-pdf" /></Button>
          <Button size="sm" color="secondary" title={t('page.commissions.button.excel')} onClick={() => c.statement(detail, l.sellerCode, 'xlsx')}><i className="bi bi-file-earmark-excel" /></Button>
        </td>
      )}
    </tr>
  );

  return (
    <>
      <Card className="mb-3"><CardBody>
        <Row>
          <Colxx xxs="12" md="3"><InputField name="period" label="page.commissions.input.period" type="month" value={c.period} onChange={(e) => c.setPeriod(e.target.value)} feedbackText={c.periodError} /></Colxx>
          <Colxx xxs="12" md="9" className="d-flex align-items-end">
            <Button color="secondary" size="sm" className="me-2" onClick={c.fnPreview}><i className="bi bi-eye" /> {t('page.commissions.button.preview')}</Button>
            {priv.fnCreate && <Button color="primary" size="sm" onClick={() => c.askConfirm('page.commissions.confirm.run', c.fnRun)}><i className="bi bi-calculator" /> {t('page.commissions.button.run')}</Button>}
          </Colxx>
        </Row>
        {c.preview.lines.length > 0 && (
          <div className="table-responsive mt-3">
            {c.preview.existing && <div className="text-warning mb-2">{t('page.commissions.preview.existing')}</div>}
            {c.preview.duplicateCodes.length > 0 && <div className="text-danger mb-2">{t('page.commissions.preview.duplicateCodes')} {c.preview.duplicateCodes.map((x) => `${x.sellerCode} (${x.names})`).join('; ')}</div>}
            <table className="table table-sm"><thead>{lineHead}</thead><tbody>{c.preview.lines.map(lineRow)}</tbody>
              <tfoot><tr><td colSpan="5" className="text-end fw-bold">{t('page.commissions.table.total')}</td><td className="text-end fw-bold">{money(c.preview.total)}</td></tr></tfoot>
            </table>
          </div>
        )}
      </CardBody></Card>

      <Card className="mb-3"><CardBody>
        <h5>{t('page.commissions.runs.title')}</h5>
        <table className="table table-sm table-hover mb-0">
          <thead><tr><th>{t('page.commissions.table.period')}</th><th>{t('page.commissions.table.state')}</th><th className="text-end">{t('page.commissions.table.total')}</th><th>{t('page.commissions.table.pda')}</th><th /></tr></thead>
          <tbody>
            {c.runs.length === 0 && <tr><td colSpan="5" className="text-muted">{t('page.commissions.runs.empty')}</td></tr>}
            {c.runs.map((r) => (
              <tr key={r.id}><td>{r.period}</td><td>{t(stateLabelId(r.state))}</td><td className="text-end">{money(r.total)}</td><td>{r.pdaNumber || '-'}</td>
                <td className="text-end"><Button color="primary" size="xs" onClick={() => c.openRun(r.id)}>{t('page.commissions.button.open')}</Button></td></tr>
            ))}
          </tbody>
        </table>
      </CardBody></Card>

      <Card className="mb-3"><CardBody>
        <h5>{t('page.commissions.config.title')}</h5>
        <Row>
          <Colxx xxs="12" md="6"><SearchSelect label="page.commissions.input.expenseAccount" name="expenseCtaCode" inputValue={c.settings.expenseCtaCode} options={c.accounts} onChange={(e) => c.setSettings({ expenseCtaCode: e.target.value })} feedbackText={c.expenseError} /></Colxx>
          {priv.fnUpdate && <Colxx xxs="12" md="3" className="d-flex align-items-end"><Button size="sm" color="primary" onClick={c.saveExpense}>{t('page.commissions.button.save')}</Button></Colxx>}
        </Row>
        <h6 className="mt-3">{t('page.commissions.tiers.title')}</h6>
        <table className="table table-sm">
          <thead><tr><th>{t('page.commissions.table.seller')}</th><th className="text-end">{t('page.commissions.tiers.from')}</th><th className="text-end">{t('page.commissions.tiers.extra')}</th><th /></tr></thead>
          <tbody>
            {c.tiers.map((x) => (
              <tr key={x.id}><td>{x.sellerCode || t('page.commissions.tiers.general')}</td><td className="text-end">{money(x.fromAmount)}</td><td className="text-end">{x.extraPercent}%</td>
                <td className="text-end">{priv.fnDelete && <Button color="danger" size="xs" onClick={() => c.removeTier(x.id)}><i className="bi bi-trash" /></Button>}</td></tr>
            ))}
          </tbody>
        </table>
        {priv.fnCreate && (
          <Row>
            <Colxx xxs="12" md="3"><SearchSelect label="page.commissions.input.tierSeller" name="sellerCode" inputValue={c.tierForm.sellerCode} options={c.sellers.map((s) => ({ value: s.sellerCode, label: s.sellerName }))} onChange={(e) => c.setTierForm({ ...c.tierForm, sellerCode: e.target.value })} isClearable /></Colxx>
            <Colxx xxs="6" md="3"><InputField name="fromAmount" label="page.commissions.tiers.from" type="number" min="0" value={c.tierForm.fromAmount} onChange={(e) => c.setTierForm({ ...c.tierForm, fromAmount: e.target.value })} feedbackText={c.tierErrors.fromAmount} /></Colxx>
            <Colxx xxs="6" md="3"><InputField name="extraPercent" label="page.commissions.tiers.extra" type="number" min="0" value={c.tierForm.extraPercent} onChange={(e) => c.setTierForm({ ...c.tierForm, extraPercent: e.target.value })} feedbackText={c.tierErrors.extraPercent} /></Colxx>
            <Colxx xxs="12" md="3" className="d-flex align-items-end"><Button size="sm" color="primary" onClick={c.addTier}>{t('page.commissions.button.addTier')}</Button></Colxx>
          </Row>
        )}
        <h6 className="mt-3">{t('page.commissions.sellers.title')}</h6>
        <table className="table table-sm mb-0">
          <thead><tr><th>{t('page.commissions.table.seller')}</th><th>{t('page.commissions.sellers.percents')}</th><th style={{ minWidth: 260 }}>{t('page.commissions.sellers.provider')}</th><th /></tr></thead>
          <tbody>
            {c.sellers.map((s) => (
              <tr key={s.userId || s.sellerCode}><td>{s.sellerName}</td><td>{s.percent1}% / {s.percent2}% / {s.percent3}%</td>
                <td><SearchSelect name={`prov${s.sellerCode}`} inputValue={Number(s.providerId) || 0} options={c.providers} onChange={(e) => c.linkProvider(s.sellerCode, e.target.value)} isClearable /></td>
                <td className="text-end">{priv.fnCreate && !s.providerId && <Button size="xs" color="secondary" onClick={() => c.openQuick(s)}>{t('page.commissions.button.createProvider')}</Button>}</td></tr>
            ))}
          </tbody>
        </table>
      </CardBody></Card>

      <Modal isOpen={Boolean(detail)} toggle={() => c.setDetail(null)} size="xl">
        <ModalHeader toggle={() => c.setDetail(null)}>{t('page.commissions.detail.title')}: {detail?.period} · {detail ? t(stateLabelId(detail.state)) : ''}</ModalHeader>
        <ModalBody>
          <table className="table table-sm"><thead>{detailHead}</thead><tbody>{(detail?.lines || []).map(detailRow)}</tbody>
            <tfoot><tr><td colSpan="5" className="text-end fw-bold">{t('page.commissions.table.total')}</td><td className="text-end fw-bold">{money(detail?.total)}</td></tr></tfoot></table>
          <div>
            {!canAll && <Button size="sm" color="secondary" className="me-2" onClick={() => c.statement(detail, '', 'pdf')}><i className="bi bi-file-earmark-pdf" /> {t('page.commissions.button.pdf')}</Button>}
            {!canAll && <Button size="sm" color="secondary" className="me-2" onClick={() => c.statement(detail, '', 'xlsx')}><i className="bi bi-file-earmark-excel" /> {t('page.commissions.button.excel')}</Button>}
          </div>
        </ModalBody>
        <ModalFooter>
          {actions.approve && <Button color="primary" onClick={() => c.askConfirm('page.commissions.confirm.approve', () => c.act(detail.id, 'PUT', '/approve'))}>{t('page.commissions.button.approve')}</Button>}
          {actions.pay && <Button color="success" onClick={() => c.askConfirm('page.commissions.confirm.pay', () => c.act(detail.id, 'POST', '/pay'))}>{t('page.commissions.button.pay')}</Button>}
          {actions.undo && <Button color="danger" onClick={() => c.askConfirm('page.commissions.confirm.undo', () => c.act(detail.id, 'DELETE'))}>{t('page.commissions.button.undo')}</Button>}
        </ModalFooter>
      </Modal>

      <Modal isOpen={Boolean(c.confirm)} toggle={c.closeConfirm}>
        <ModalBody>{c.confirm ? t(c.confirm.messageId) : ''}</ModalBody>
        <ModalFooter><Button color="secondary" onClick={c.closeConfirm}>{t('page.commissions.button.no')}</Button><Button color="primary" onClick={c.runConfirmed}>{t('page.commissions.button.yes')}</Button></ModalFooter>
      </Modal>

      <Modal isOpen={Boolean(c.quick)} toggle={() => c.setQuick(null)}>
        <ModalHeader toggle={() => c.setQuick(null)}>{t('page.commissions.quick.title')}: {c.quick?.seller?.sellerName}</ModalHeader>
        <ModalBody>
          <InputField name="dni" label="page.commissions.quick.dni" value={c.quick?.dni || ''} maxLength={20} onChange={(e) => c.setQuick({ ...c.quick, dni: e.target.value })} feedbackText={c.quick?.send && String(c.quick?.dni).trim().length < 13 ? 'page.commissions.error.dni' : ''} />
          <InputField name="phone" label="page.commissions.quick.phone" value={c.quick?.phone || ''} maxLength={20} onChange={(e) => c.setQuick({ ...c.quick, phone: e.target.value })} />
          <InputField name="email" label="page.commissions.quick.email" value={c.quick?.email || ''} maxLength={80} onChange={(e) => c.setQuick({ ...c.quick, email: e.target.value })} />
          <SearchSelect label="page.commissions.quick.type" name="providerTypeId" inputValue={Number(c.quick?.providerTypeId) || 0} options={c.providerTypes.map((p) => ({ value: p.id, label: p.name }))} onChange={(e) => c.setQuick({ ...c.quick, providerTypeId: e.target.value })} feedbackText={c.quick?.send && !(Number(c.quick?.providerTypeId) > 0) ? 'page.commissions.error.providerType' : ''} />
        </ModalBody>
        <ModalFooter><Button color="secondary" onClick={() => c.setQuick(null)}>{t('page.commissions.button.no')}</Button><Button color="primary" onClick={c.saveQuick}>{t('page.commissions.button.save')}</Button></ModalFooter>
      </Modal>
      <PdfModal {...c.propsToModalViewPdf} />
    </>
  );
};

export default Commissions;
