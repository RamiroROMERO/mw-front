import { useState } from 'react';
import { useIntl } from 'react-intl';
import { Badge, Button, Input } from 'reactstrap';
import { canCancel, canDecide, canRequest, needsApproval, statusColor, statusId, stepId, typeId } from './approvalRules';
import { useApproval } from './useApproval';

// Panel de aprobación de un documento (SPEC ERP-CRM-18): estado, historia, y las acciones que le tocan al usuario. Solo aparece si el tipo de documento tiene reglas de aprobación. Un solo
// useIntl arriba: los textos nunca se piden dentro de condiciones.
const ApprovalPanel = ({ documentType, documentId, onChanged, refreshKey = 0 }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const { state, busy, userId, fnRequest, fnCancel, fnDecide } = useApproval({ documentType, documentId, onChanged, refreshKey });
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  if (!state.required) return null;

  const decide = (decision) => {
    const invalid = fnDecide(decision, reason);
    setError(invalid ? t(invalid) : '');
    if (!invalid) setReason('');
  };

  return (
    <div className="mb-3 p-2 border rounded" data-testid="approval-panel">
      <div className="d-flex flex-wrap align-items-center gap-2">
        <b>{t('approval.title')}:</b>
        <Badge color={statusColor(state.status)}>{t(statusId(state.status))}</Badge>
        {state.status === 'pending' && state.next && <span className="small text-muted">{t('approval.waiting', { level: state.next.level, levels: state.request?.levels, name: state.next.approverName })}</span>}
        {state.status === 'rejected' && state.request?.reason && <span className="small text-danger">{t('approval.rejectedReason', { reason: state.request.reason })}</span>}
        {Number(documentId) > 0 && state.status === 'none' && needsApproval(state) && <span className="small text-muted">{t('approval.notRequestedYet', { levels: state.levelsForAmount })}</span>}
        {canRequest({ documentId, state }) && <Button size="xs" color="primary" disabled={busy} onClick={fnRequest}>{t('approval.button.request')}</Button>}
        {canCancel({ state, userId }) && <Button size="xs" color="secondary" outline disabled={busy} onClick={fnCancel}>{t('approval.button.cancel')}</Button>}
      </div>
      {canDecide({ state, userId }) && (
        <div className="mt-2 d-flex flex-wrap gap-2 align-items-center">
          <Input bsSize="sm" className="w-auto" style={{ minWidth: 260 }} maxLength={200} placeholder={t('approval.reasonPlaceholder')} value={reason} onChange={(e) => setReason(e.target.value)} />
          <Button size="xs" color="success" disabled={busy} onClick={() => decide('approve')}>{t('approval.button.approve')}</Button>
          <Button size="xs" color="danger" disabled={busy} onClick={() => decide('reject')}>{t('approval.button.reject')}</Button>
          {error && <span className="small text-danger">{error}</span>}
        </div>
      )}
      {state.steps.length > 0 && (
        <div className="mt-2 small text-muted">
          {state.steps.map((step) => (
            <div key={step.id}>{t(stepId(step.decision))}{step.approverName ? ` · ${step.approverName}` : ''}{step.level > 0 ? ` · ${t('approval.level', { level: step.level })}` : ''}{step.reason ? ` · ${step.reason}` : ''}</div>
          ))}
        </div>
      )}
      <span className="d-none">{t(typeId(documentType))}</span>
    </div>
  );
};

export default ApprovalPanel;
