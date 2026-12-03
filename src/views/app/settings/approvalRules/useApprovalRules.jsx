import { useCallback, useEffect, useState } from 'react';
import { request, buildUrl } from '@Helpers/core';
import { DOCUMENT_TYPES, emptyRule, fromApiRules, toApiRules, validateRules } from '@Components/approvals/approvalRules';
import { APPROVALS_PATH } from '@Components/approvals/useApproval';

// Reglas de aprobación por tipo de documento (SPEC ERP-CRM-18). Se editan en memoria y se guardan completas (el servidor reemplaza el juego del tipo).
export const useApprovalRules = ({ setLoading }) => {
  const [type, setType] = useState(DOCUMENT_TYPES[0]);
  const [rows, setRows] = useState([]);
  const [users, setUsers] = useState([]);
  const [sent, setSent] = useState(false);
  const [dirty, setDirty] = useState(false);

  const load = useCallback((documentType) => {
    setLoading(true);
    request.GET(buildUrl(`${APPROVALS_PATH}/rules`, { documentType }), (res) => { setRows(fromApiRules(res?.data)); setSent(false); setDirty(false); setLoading(false); }, () => setLoading(false));
  }, [setLoading]);

  useEffect(() => { load(type); }, [type, load]);
  useEffect(() => { request.GET('admin/users/getSL', (res) => setUsers((Array.isArray(res?.data) ? res.data : []).map((u) => ({ value: Number(u.id), label: u.name }))), () => {}); }, []);

  const change = (updater) => { setRows(updater); setDirty(true); };
  const onField = (index, field, value) => change((prev) => prev.map((r, i) => (i === index ? { ...r, [field]: value } : r)));
  const addRow = () => change((prev) => [...prev, emptyRule(Math.min((prev.length > 0 ? Math.max(...prev.map((r) => Number(r.level) || 1)) : 0) + 1, 5))]);
  const removeRow = (index) => change((prev) => prev.filter((_, i) => i !== index));
  const selectType = (next) => { if (next !== type) setType(next); };

  const validation = sent ? validateRules(rows) : { rowErrors: {}, general: null };
  const save = () => {
    setSent(true);
    const v = validateRules(rows);
    if (Object.keys(v.rowErrors).length > 0 || v.general) return;
    setLoading(true);
    request.PUT(`${APPROVALS_PATH}/rules`, { documentType: type, rules: toApiRules(rows) }, (res) => { setRows(fromApiRules(res?.data)); setDirty(false); setSent(false); setLoading(false); }, () => setLoading(false));
  };

  return { type, selectType, rows, users, onField, addRow, removeRow, save, validation, dirty };
};
