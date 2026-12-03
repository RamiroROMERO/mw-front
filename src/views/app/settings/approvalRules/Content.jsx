import { useIntl } from 'react-intl';
import { Button, Card, CardBody, Input, Table } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { formatNumber } from '@Helpers/Utils';
import { DOCUMENT_TYPES, describeRanges, typeId } from '@Components/approvals/approvalRules';
import { useApprovalRules } from './useApprovalRules';

// Reglas de aprobación (SPEC ERP-CRM-18). Un solo `useIntl` arriba: los textos nunca se piden dentro de condiciones o ciclos.
const ApprovalRules = ({ setLoading }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const p = useApprovalRules({ setLoading });
  const errorOf = (index, field) => (p.validation.rowErrors[index] && p.validation.rowErrors[index][field] ? t(p.validation.rowErrors[index][field]) : '');
  const ranges = describeRanges(p.rows);

  return (
    <Colxx xxs="12">
      <Card>
        <CardBody>
          <div className="d-flex flex-wrap gap-2 mb-3">
            {DOCUMENT_TYPES.map((type) => (
              <Button key={type} size="sm" color={p.type === type ? 'primary' : 'secondary'} outline={p.type !== type} onClick={() => p.selectType(type)}>{t(typeId(type))}</Button>
            ))}
          </div>
          <p className="text-muted small">{t(p.rows.length === 0 ? 'page.approvalRules.noRules' : 'page.approvalRules.help')}</p>
          <Table size="sm" responsive>
            <thead>
              <tr>
                <th>{t('page.approvalRules.col.min')}</th>
                <th>{t('page.approvalRules.col.max')}</th>
                <th>{t('page.approvalRules.col.level')}</th>
                <th style={{ minWidth: 240 }}>{t('page.approvalRules.col.approver')}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {p.rows.map((row, index) => (
                <tr key={`${index}`}>
                  <td>
                    <Input type="text" bsSize="sm" value={row.minAmount} invalid={Boolean(errorOf(index, 'minAmount'))} onChange={(e) => p.onField(index, 'minAmount', e.target.value)} />
                    <div className="small text-danger">{errorOf(index, 'minAmount')}</div>
                  </td>
                  <td>
                    <Input type="text" bsSize="sm" value={row.maxAmount} placeholder={t('page.approvalRules.noMax')} invalid={Boolean(errorOf(index, 'maxAmount'))} onChange={(e) => p.onField(index, 'maxAmount', e.target.value)} />
                    <div className="small text-danger">{errorOf(index, 'maxAmount')}</div>
                  </td>
                  <td style={{ width: 90 }}>
                    <Input type="number" min="1" max="5" bsSize="sm" value={row.level} invalid={Boolean(errorOf(index, 'level'))} onChange={(e) => p.onField(index, 'level', e.target.value)} />
                    <div className="small text-danger">{errorOf(index, 'level')}</div>
                  </td>
                  <td>
                    <SearchSelect name={`approver-${index}`} inputValue={row.approverUserId} options={p.users} onChange={(e) => p.onField(index, 'approverUserId', Number(e.target.value) || 0)} />
                    <div className="small text-danger">{errorOf(index, 'approverUserId')}</div>
                  </td>
                  <td><Button size="xs" color="danger" outline onClick={() => p.removeRow(index)}><i className="bi bi-trash" /></Button></td>
                </tr>
              ))}
            </tbody>
          </Table>
          {p.validation.general && <div className="text-danger mb-2">{t(p.validation.general)}</div>}
          <div className="d-flex gap-2 mb-3">
            <Button size="sm" color="secondary" onClick={p.addRow}><i className="bi bi-plus-circle" /> {t('page.approvalRules.button.add')}</Button>
            <Button size="sm" color="primary" onClick={p.save} disabled={!p.dirty}><i className="bi bi-save" /> {t('page.approvalRules.button.save')}</Button>
          </div>
          <div className="small">
            <b>{t('page.approvalRules.summary')}</b>
            {ranges.map((r) => (
              <div key={r.from}>{r.to === null ? t('page.approvalRules.range.from', { from: formatNumber(r.from), levels: r.levels }) : t('page.approvalRules.range.between', { from: formatNumber(r.from), to: formatNumber(r.to), levels: r.levels })}</div>
            ))}
          </div>
        </CardBody>
      </Card>
    </Colxx>
  );
};

export default ApprovalRules;
