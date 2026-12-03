import { useCallback, useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { Badge, Button, Input, Modal, ModalBody, ModalFooter, ModalHeader } from 'reactstrap';
import { request } from '@Helpers/core';
import { formatNumber } from '@Helpers/Utils';
import { buildDecision, normalizeInbox, typeId, validateReason } from './approvalRules';
import { APPROVALS_PATH } from './useApproval';

// Bandeja del aprobador (SPEC ERP-CRM-18): lo que le toca decidir, con aprobar y rechazar (con motivo). Se abre desde la campana. Un solo useIntl arriba.
const ApprovalInboxModal = ({ isOpen, toggle, onChanged }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const [rows, setRows] = useState([]);
  const [reasons, setReasons] = useState({});
  const [errors, setErrors] = useState({});
  const [busyId, setBusyId] = useState(0);

  const load = useCallback(() => request.GET(`${APPROVALS_PATH}/pending`, (res) => setRows(normalizeInbox(res?.data)), () => setRows([])), []);
  useEffect(() => { if (isOpen) load(); }, [isOpen, load]);

  const decide = (row, decision) => {
    const invalid = validateReason(decision, reasons[row.id]);
    setErrors((prev) => ({ ...prev, [row.id]: invalid ? t(invalid) : '' }));
    if (invalid) return;
    setBusyId(row.id);
    request.PUT(`${APPROVALS_PATH}/${row.id}/decide`, buildDecision(decision, reasons[row.id]), () => { setBusyId(0); load(); if (onChanged) onChanged(); }, () => { setBusyId(0); load(); }, false);
  };

  return (
    <Modal isOpen={isOpen} toggle={toggle} size="lg">
      <ModalHeader toggle={toggle}>{t('approval.inbox.title')}</ModalHeader>
      <ModalBody>
        {rows.length === 0 && <div className="text-muted">{t('approval.inbox.empty')}</div>}
        {rows.map((row) => (
          <div key={row.id} className="mb-3 pb-3 border-bottom" data-testid="approval-inbox-row">
            <div className="d-flex flex-wrap gap-2 align-items-center">
              <Badge color="primary">{t(typeId(row.documentType))}</Badge>
              <b>#{row.documentNumber || row.documentId}</b>
              <span>{row.party}</span>
              <span className="text-muted">{row.documentDate}</span>
              <b className="ms-auto">{formatNumber(row.amount)}</b>
            </div>
            <div className="small text-muted">{t('approval.inbox.requestedBy', { name: row.requestedByName, level: row.currentLevel, levels: row.levels })}</div>
            <div className="mt-2 d-flex flex-wrap gap-2 align-items-center">
              <Input bsSize="sm" className="w-auto" style={{ minWidth: 260 }} maxLength={200} placeholder={t('approval.reasonPlaceholder')} value={reasons[row.id] || ''} onChange={(e) => setReasons((prev) => ({ ...prev, [row.id]: e.target.value }))} />
              <Button size="xs" color="success" disabled={busyId === row.id} onClick={() => decide(row, 'approve')}>{t('approval.button.approve')}</Button>
              <Button size="xs" color="danger" disabled={busyId === row.id} onClick={() => decide(row, 'reject')}>{t('approval.button.reject')}</Button>
              {errors[row.id] && <span className="small text-danger">{errors[row.id]}</span>}
            </div>
          </div>
        ))}
      </ModalBody>
      <ModalFooter><Button color="secondary" onClick={toggle}>{t('approval.button.close')}</Button></ModalFooter>
    </Modal>
  );
};

export default ApprovalInboxModal;
