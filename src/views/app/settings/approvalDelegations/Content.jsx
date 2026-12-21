import { useIntl } from 'react-intl';
import { Badge, Button, Card, CardBody, Input, Row, Table } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import DateCalendar from '@Components/dateCalendar';
import Confirmation from '@Containers/ui/confirmationMsg';
import { showDate } from '@Helpers/companyDate';
import { delegationState, stateColor } from './approvalDelegationRules';
import { useApprovalDelegations } from './useApprovalDelegations';

// Delegación de aprobaciones por ausencia (SPEC v2-219-sr). Un solo `useIntl` arriba: los textos nunca se piden dentro de condiciones o ciclos.
const ApprovalDelegations = ({ setLoading }) => {
  const intl = useIntl();
  const tx = (id, values) => intl.formatMessage({ id }, values);
  const h = useApprovalDelegations({ setLoading });
  const err = (key) => key && tx(key);
  const others = h.users.filter((u) => Number(u.value) !== h.sessionUserId);

  return (
    <Row>
      <Colxx xxs="12">
        <Card className="mb-3"><CardBody>
          <h6>{tx('page.approvalDelegations.section.new')}</h6>
          <p className="small text-muted">{tx('page.approvalDelegations.help')}</p>
          <Row>
            {h.canManageAll && (
              <Colxx xxs="12" md="3"><SearchSelect label="page.approvalDelegations.field.delegator" name="delegatorUserId" inputValue={h.form.delegatorUserId} options={[{ value: '', label: tx('page.approvalDelegations.field.me') }, ...h.users]} onChange={(ev) => h.change('delegatorUserId', ev.target.value)} /></Colxx>
            )}
            <Colxx xxs="12" md={h.canManageAll ? 3 : 4}><SearchSelect label="page.approvalDelegations.field.delegate" name="delegateUserId" inputValue={h.form.delegateUserId} options={h.canManageAll ? h.users : others} onChange={(ev) => h.change('delegateUserId', ev.target.value)} invalid={!!h.errors.delegateUserId} feedbackText={err(h.errors.delegateUserId)} /></Colxx>
            <Colxx xxs="12" md="2"><DateCalendar label="page.approvalDelegations.field.dateFrom" name="dateFrom" value={h.form.dateFrom} onChange={(ev) => h.change('dateFrom', ev.target.value)} feedbackText={err(h.errors.dateFrom)} /></Colxx>
            <Colxx xxs="12" md="2"><DateCalendar label="page.approvalDelegations.field.dateTo" name="dateTo" value={h.form.dateTo} onChange={(ev) => h.change('dateTo', ev.target.value)} feedbackText={err(h.errors.dateTo)} /></Colxx>
            <Colxx xxs="12" md={h.canManageAll ? 2 : 4}><InputField label="page.approvalDelegations.field.note" name="note" value={h.form.note} maxLength={200} onChange={(ev) => h.change('note', ev.target.value)} invalid={!!h.errors.note} feedbackText={err(h.errors.note)} /></Colxx>
          </Row>
          <Button color="primary" onClick={h.save}><i className="bi bi-save" /> {tx('page.approvalDelegations.button.save')}</Button>
        </CardBody></Card>

        <Card className="mb-3"><CardBody>
          <div className="d-flex align-items-center mb-2">
            <h6 className="mb-0">{tx('page.approvalDelegations.section.list')}</h6>
            {h.canManageAll && (
              <div className="form-check ms-auto">
                <Input type="checkbox" id="showAll" checked={h.showAll} onChange={(ev) => h.toggleAll(ev.target.checked)} />
                <label className="form-check-label" htmlFor="showAll">{tx('page.approvalDelegations.field.showAll')}</label>
              </div>
            )}
          </div>
          <Table hover responsive size="sm">
            <thead><tr>
              <th>{tx('page.approvalDelegations.table.delegator')}</th><th>{tx('page.approvalDelegations.table.delegate')}</th><th>{tx('page.approvalDelegations.table.from')}</th>
              <th>{tx('page.approvalDelegations.table.to')}</th><th>{tx('page.approvalDelegations.table.note')}</th><th>{tx('page.approvalDelegations.table.state')}</th><th />
            </tr></thead>
            <tbody>
              {h.rows.length === 0 && <tr><td colSpan="7" className="text-center text-muted">{tx('page.approvalDelegations.empty')}</td></tr>}
              {h.rows.map((r) => {
                const state = delegationState(r);
                const mine = r.delegatorUserId === h.sessionUserId || h.canManageAll;
                return (
                  <tr key={r.id}>
                    <td>{r.delegatorName}</td><td>{r.delegateName}</td><td>{showDate(r.dateFrom)}</td><td>{showDate(r.dateTo)}</td><td>{r.note}</td>
                    <td><Badge color={stateColor(state)}>{tx(`page.approvalDelegations.state.${state}`)}</Badge></td>
                    <td className="text-end">{mine && <Button size="sm" color="danger" outline onClick={() => h.setToDelete(r)}><i className="bi bi-trash" /></Button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </CardBody></Card>
      </Colxx>
      <Confirmation open={Boolean(h.toDelete)} setOpen={(v) => { if (!v) h.setToDelete(null); }} textLegend={h.toDelete ? `${h.toDelete.delegatorName} → ${h.toDelete.delegateName}` : ''} fnOnOk={h.remove} />
    </Row>
  );
};

export default ApprovalDelegations;
