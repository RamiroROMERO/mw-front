import { Alert, Badge, Button, Input, Modal, ModalBody, ModalFooter, ModalHeader, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { formatNumber } from '@Helpers/Utils';
import { useBudgetVariance } from './useBudgetVariance';

const money = (value) => formatNumber(Number(value || 0), '', 2);

// Variaciones en contra del presupuesto (SPEC v2-214-sr, B-08): se justifican con 03.03.013; el umbral y el responsable, con 03.02.014.
const VarianceModal = ({ versionId, canConfig, onClose, setLoading }) => {
  const t = useIntl();
  const tx = (id) => t.formatMessage({ id });
  const h = useBudgetVariance({ versionId, setLoading });
  const r = h.review;
  const cf = h.config;
  const j = h.justifying;

  return (
    <>
      <Modal isOpen toggle={onClose} size="xl" style={{ maxWidth: '96vw' }} backdrop="static">
        <ModalHeader toggle={onClose}>{tx('page.budgetVariance.title')}{r?.version?.name ? ` - ${r.version.name} (${r.year})` : ''}</ModalHeader>
        <ModalBody>
          {r && (
            <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
              <span>{tx('page.budgetVariance.threshold')}: <b>{r.config.thresholdPct}%</b>{Number(r.config.minAmount) > 0 && <> · {tx('page.budgetVariance.minAmount')}: <b>{money(r.config.minAmount)}</b></>}</span>
              <Badge color={r.totals.pending ? 'danger' : 'success'}>{r.totals.pending} {tx('page.budgetVariance.pending')}</Badge>
              <Badge color="secondary">{r.totals.justified} {tx('page.budgetVariance.justified')}</Badge>
              {canConfig && <Button size="xs" color="primary" outline className="ms-auto" onClick={h.openConfig}>{tx('page.budgetVariance.button.config')}</Button>}
            </div>
          )}
          {r && r.closedMonths === 0 && <Alert color="info" className="py-2">{tx('page.budgetVariance.noClosed')}</Alert>}
          <Table size="sm" responsive>
            <thead>
              <tr>
                <th>{tx('page.budgetPlanning.field.month')}</th><th>{tx('page.budgetPlanning.col.account')}</th>
                <th className="text-end">{tx('page.budgetPlanning.col.budget')}</th><th className="text-end">{tx('page.budgetPlanning.col.real')}</th>
                <th className="text-end">{tx('page.budgetVariance.col.over')}</th><th>{tx('page.budgetVariance.col.justification')}</th><th />
              </tr>
            </thead>
            <tbody>
              {r && r.items.length === 0 && r.closedMonths > 0 && <tr><td colSpan={7} className="text-center text-muted">{tx('page.budgetVariance.empty')}</td></tr>}
              {(r?.items || []).map((i) => (
                <tr key={`${i.accountCode}-${i.centerId}-${i.month}`}>
                  <td>{tx(`page.budgetPlanning.month.${i.month}`)}</td>
                  <td>{i.accountCode} {i.accountName}{i.centerName ? ` (${i.centerName})` : ''}</td>
                  <td className="text-end">{money(i.budget)}</td><td className="text-end">{money(i.real)}</td>
                  <td className="text-end text-danger">{money(i.adverse)}{i.overPct == null ? '' : ` (${money(i.overPct)}%)`}</td>
                  <td>{i.justified ? <>{i.justification}<div className="text-muted small">{i.justifiedByName}</div></> : <Badge color="danger">{tx('page.budgetVariance.unjustified')}</Badge>}</td>
                  <td className="text-end"><Button size="xs" color="primary" outline onClick={() => h.openJustify(i)}>{tx(i.justified ? 'page.budgetVariance.button.edit' : 'page.budgetVariance.button.justify')}</Button></td>
                </tr>
              ))}
            </tbody>
          </Table>
        </ModalBody>
        <ModalFooter><Button color="secondary" outline onClick={onClose}>{tx('page.budgetPlanning.button.close')}</Button></ModalFooter>
      </Modal>

      {j && (
        <Modal isOpen toggle={() => h.setJustifying(null)} backdrop="static">
          <ModalHeader toggle={() => h.setJustifying(null)}>{tx('page.budgetVariance.button.justify')}</ModalHeader>
          <ModalBody>
            <p className="mb-2">{j.item.accountCode} {j.item.accountName} - {tx(`page.budgetPlanning.month.${j.item.month}`)}</p>
            <Input type="textarea" rows={4} maxLength={500} value={j.text} invalid={!!j.error} onChange={(ev) => h.changeText(ev.target.value)} />
            {j.error && <div className="text-danger small mt-1">{tx(j.error)}</div>}
          </ModalBody>
          <ModalFooter>
            <Button color="primary" onClick={h.saveJustify}>{tx('page.budgetVariance.button.save')}</Button>
            <Button color="secondary" outline onClick={() => h.setJustifying(null)}>{tx('page.budgetPlanning.button.close')}</Button>
          </ModalFooter>
        </Modal>
      )}

      {cf && (
        <Modal isOpen toggle={() => h.setConfig(null)} backdrop="static">
          <ModalHeader toggle={() => h.setConfig(null)}>{tx('page.budgetVariance.button.config')}</ModalHeader>
          <ModalBody>
            <Row>
              <Colxx xxs="12" md="6"><InputField name="thresholdPct" label="page.budgetVariance.threshold" type="number" step="0.01" value={cf.form.thresholdPct} onChange={(ev) => h.changeConfig('thresholdPct', ev.target.value)} feedbackText={cf.errors.thresholdPct && tx(cf.errors.thresholdPct)} /></Colxx>
              <Colxx xxs="12" md="6"><InputField name="minAmount" label="page.budgetVariance.minAmount" type="number" step="0.01" value={cf.form.minAmount} onChange={(ev) => h.changeConfig('minAmount', ev.target.value)} feedbackText={cf.errors.minAmount && tx(cf.errors.minAmount)} /></Colxx>
            </Row>
            <SearchSelect label="page.budgetVariance.responsible" name="responsibleId" inputValue={cf.form.responsibleId || ''} options={h.users} onChange={(ev) => h.changeConfig('responsibleId', ev.target.value)} />
            <p className="text-muted small mt-2 mb-0">{tx('page.budgetVariance.responsibleHint')}</p>
          </ModalBody>
          <ModalFooter>
            <Button color="primary" onClick={h.saveConfig}>{tx('page.budgetVariance.button.save')}</Button>
            <Button color="secondary" outline onClick={() => h.setConfig(null)}>{tx('page.budgetPlanning.button.close')}</Button>
          </ModalFooter>
        </Modal>
      )}
    </>
  );
};

export default VarianceModal;
