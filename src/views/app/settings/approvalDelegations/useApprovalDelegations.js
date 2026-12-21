import { useCallback, useEffect, useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { getCurrentUser, getPrivilegeData } from '@Helpers/Utils';
import createNotification from '@Containers/ui/Notifications';
import { DELEGATIONS_PATH, EMPTY_FORM, MANAGE_ALL_PRIVILEGE, buildDelegationPayload, validateDelegation } from './approvalDelegationRules';

// Delegaciones de aprobación por ausencia (SPEC v2-219-sr). Cada usuario ve y administra las suyas; con el privilegio de reglas también las de los demás.
export const useApprovalDelegations = ({ setLoading }) => {
  const sessionUserId = Number(getCurrentUser()?.id) || 0;
  const canManageAll = Boolean(getPrivilegeData(MANAGE_ALL_PRIVILEGE)?.active);
  const [rows, setRows] = useState([]);
  const [users, setUsers] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM());
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const fail = (err) => notifyError(err, 'msg.save.record.error');

  const load = useCallback((all = showAll) => {
    request.GET(buildUrl(DELEGATIONS_PATH, { all: all ? 1 : undefined }), (resp) => setRows(resp?.data || []), () => {});
  }, [showAll]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { request.GET('admin/users/getSL', (res) => setUsers((Array.isArray(res?.data) ? res.data : []).map((u) => ({ value: String(u.id), label: u.name }))), () => {}); }, []);

  const change = (name, value) => {
    const next = { ...form, [name]: value };
    setForm(next);
    if (sent) setErrors(validateDelegation(next, { sessionUserId }));
  };

  const save = () => {
    const found = validateDelegation(form, { sessionUserId });
    if (Object.keys(found).length) { setErrors(found); setSent(true); return; }
    setLoading(true);
    request.POST(DELEGATIONS_PATH, buildDelegationPayload(form), () => {
      setLoading(false);
      createNotification('success', 'page.approvalDelegations.msg.saved', 'alert.success.title');
      setForm(EMPTY_FORM()); setErrors({}); setSent(false);
      load();
    }, (err) => { setLoading(false); fail(err); }, false);
  };

  const remove = () => {
    const target = toDelete;
    setToDelete(null);
    setLoading(true);
    request.DELETE(`${DELEGATIONS_PATH}/${target.id}`, () => { setLoading(false); createNotification('success', 'page.approvalDelegations.msg.removed', 'alert.success.title'); load(); }, (err) => { setLoading(false); fail(err); }, false);
  };

  const toggleAll = (value) => { setShowAll(value); load(value); };

  return { sessionUserId, canManageAll, rows, users, showAll, toggleAll, form, change, errors, save, toDelete, setToDelete, remove };
};
