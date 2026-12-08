import { Badge, Button, ModalBody, ModalFooter, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { InputField } from '@Components/inputFields';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import Confirmation from '@Containers/ui/confirmationMsg';
import { formatNumber } from '@Helpers/Utils';
import { useProjectBudget } from './useProjectBudget';
import { companyDateCode, formatCompanyDate } from '@Helpers/companyDate';
import { LEVEL_COLOR, LEVEL_TEXT } from './budgetControlRules';

// Presupuesto por rubro del proyecto. Un presupuesto congelado es la línea base y solo se consulta. `feedbackText` recibe la CLAVE de traducción.
const ModalProjectBudget = ({ data, setOpen }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const { projectId, phase, canWrite, onChanged } = data;
  const b = useProjectBudget({ projectId, phase, canWrite, onChanged });
  const generalError = b.sent && b.result.general ? t(b.result.general) : '';

  return (
    <>
      <ModalBody>
        {b.frozen && <div className="alert alert-info py-2">{t('page.accProjects.budget.frozenNotice')}</div>}
        {generalError && <div className="alert alert-danger py-2">{generalError}</div>}
        <Table size="sm" bordered>
          <thead>
            <tr>
              <th style={{ width: '60%' }}>{t('page.accProjects.budget.rubro')}</th>
              <th style={{ width: '30%' }} className="text-end">{t('page.accProjects.budget.amount')}</th>
              <th style={{ width: '10%' }} />
            </tr>
          </thead>
          <tbody>
            {b.lines.length === 0 && <tr><td colSpan={3} className="text-center text-muted">{t('page.accProjects.budget.empty')}</td></tr>}
            {b.lines.map((line, index) => (
              <tr key={index}>
                <td>
                  <SearchSelect label="" name={`rubro-${index}`} inputValue={Number(line.rubroId) || 0} options={b.optionsFor(index)} isDisabled={!b.editable}
                    onChange={(e) => b.setLine(index, { rubroId: Number(e.target.value) || 0 })} invalid={b.sent && !!b.result.lines[index] && !(Number(line.rubroId) > 0)}
                    feedbackText={b.sent && !(Number(line.rubroId) > 0) ? b.result.lines[index] : undefined} />
                </td>
                <td>
                  <InputField name={`amount-${index}`} label="" value={line.amount} type="number" min="0" step="0.01" disabled={!b.editable}
                    onChange={(e) => b.setLine(index, { amount: e.target.value })} invalid={b.sent && !!b.result.lines[index] && Number(line.rubroId) > 0}
                    feedbackText={b.sent && Number(line.rubroId) > 0 ? b.result.lines[index] : undefined} />
                </td>
                <td className="text-center">
                  {b.editable && <Button color="danger" size="sm" outline onClick={() => b.removeLine(index)} title={t('button.delete')}><i className="bi bi-trash" /></Button>}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th>{t('page.accProjects.budget.total')}</th>
              <th className="text-end">{formatNumber(b.total, 'L. ')}</th>
              <th />
            </tr>
          </tfoot>
        </Table>
        {b.editable && <Button color="secondary" size="sm" onClick={b.addLine}><i className="bi bi-plus-lg" /> {t('page.accProjects.budget.addLine')}</Button>}
        {b.status.rows.length > 0 && (
          <>
            <hr />
            <h6>{t('page.accProjects.budget.status.title')} <small className="text-muted">({t('page.accProjects.budget.status.alertAt')} {b.status.alertPercent} % · {t(b.status.control ? 'page.accProjects.budget.status.control' : 'page.accProjects.budget.status.warnOnly')})</small></h6>
            <Table size="sm" bordered>
              <thead>
                <tr><th>{t('page.accProjects.budget.rubro')}</th><th className="text-end">{t('page.accProjects.budget.amount')}</th><th className="text-end">{t('page.accProjects.budget.status.projected')}</th><th className="text-end">%</th><th /></tr>
              </thead>
              <tbody>
                {b.status.rows.map((row) => (
                  <tr key={row.key}>
                    <td>{row.scope === 'TOTAL' ? t('page.accProjects.budget.status.project') : row.name}</td>
                    <td className="text-end">{formatNumber(row.budget, 'L. ')}</td>
                    <td className="text-end">{formatNumber(row.projected, 'L. ')}</td>
                    <td className="text-end">{row.percent.toFixed(2)}</td>
                    <td><Badge color={LEVEL_COLOR[row.level] || 'secondary'} pill>{t(LEVEL_TEXT[row.level] || LEVEL_TEXT.OK)}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </>
        )}
        {b.alerts.length > 0 && (
          <>
            <h6>{t('page.accProjects.budget.alerts.title')}</h6>
            <Table size="sm" bordered>
              <thead>
                <tr><th>{t('page.accProjects.estimate.col.date')}</th><th>{t('page.accProjects.budget.rubro')}</th><th className="text-end">%</th><th>{t('page.accProjects.budget.alerts.document')}</th><th /></tr>
              </thead>
              <tbody>
                {b.alerts.slice(0, 10).map((alert) => (
                  <tr key={alert.id}>
                    <td>{formatCompanyDate(alert.date, companyDateCode())}</td>
                    <td>{alert.scope === 'TOTAL' ? t('page.accProjects.budget.status.project') : (b.status.rows.find((r) => r.key === `RUBRO-${alert.rubroId}`)?.name || `#${alert.rubroId}`)}</td>
                    <td className="text-end">{alert.percent.toFixed(2)}</td>
                    <td>{alert.documentCode} {alert.documentId > 0 ? alert.documentId : ''}</td>
                    <td><Badge color={LEVEL_COLOR[alert.level] || 'secondary'} pill>{t(LEVEL_TEXT[alert.level] || LEVEL_TEXT.OK)}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </>
        )}
      </ModalBody>
      <ModalFooter>
        {b.editable && <Button color="primary" disabled={b.busy} onClick={b.save}><i className="iconsminds-save" /> {t('button.save')}</Button>}
        {b.editable && <Button color="warning" disabled={b.busy || b.lines.length === 0} onClick={() => b.setAskFreeze(true)}><i className="bi bi-snow" /> {t('page.accProjects.budget.freeze')}</Button>}
        <Button color="secondary" onClick={() => setOpen(false)}><i className="bi bi-x-lg" /> {t('button.cancel')}</Button>
      </ModalFooter>
      <Confirmation open={b.askFreeze} setOpen={b.setAskFreeze} fnOnOk={b.freeze} title="page.accProjects.budget.confirmFreeze" />
    </>
  );
};

export default ModalProjectBudget;
