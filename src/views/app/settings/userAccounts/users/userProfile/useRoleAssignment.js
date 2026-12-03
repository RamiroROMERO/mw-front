import { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { request, buildUrl, notifyError } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import { BASE_PATH, normalizeRoleOptions, normalizePreview, canApply, previewParams, assignBody, roleName } from './roleAssignmentRules';

// Rol del usuario (SPEC ERP-CRM-13): elegir, ver la vista previa y aplicar. Cambiar la selección o el reemplazo descarta la vista previa (nunca se aplica algo que no se vio).
export const useRoleAssignment = ({ userId, setLoading, onApplied }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const [options, setOptions] = useState([]);
  const [currentRoleId, setCurrentRoleId] = useState(0);
  const [selectedRoleId, setSelectedRoleId] = useState(0);
  const [replaceManual, setReplaceManual] = useState(false);
  const [preview, setPreview] = useState(null);

  const loadRole = () => {
    request.GET(buildUrl(`${BASE_PATH}/role`, { userId }), (resp) => {
      const id = Number(resp?.data?.roleId) || 0;
      setCurrentRoleId(id);
      setSelectedRoleId(id);
    }, (err) => notifyError(err, 'page.users.role.loadError'));
  };

  useEffect(() => {
    request.GET('admin/roles/getSL', (resp) => setOptions(normalizeRoleOptions(resp)), () => { });
    loadRole();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const onSelect = (event) => { setSelectedRoleId(Number(event.target.value) || 0); setPreview(null); };
  const onReplace = (event) => { setReplaceManual(event.target.checked); setPreview(null); };

  const fnPreview = () => {
    setLoading(true);
    request.GET(buildUrl(`${BASE_PATH}/rolePreview`, previewParams(userId, selectedRoleId, replaceManual)), (resp) => {
      setPreview(normalizePreview(resp));
      setLoading(false);
    }, (err) => { setLoading(false); notifyError(err, 'page.users.role.previewError'); });
  };

  const fnApply = () => {
    if (!canApply({ selectedRoleId, currentRoleId, preview })) return;
    setLoading(true);
    request.PUT(`${BASE_PATH}/role`, assignBody(userId, selectedRoleId, replaceManual), (resp) => {
      const d = resp?.data || {};
      createNotification('success', 'alert.success.title', { text: t('page.users.role.applied', { created: d.created || 0, updated: d.updated || 0, deleted: d.deleted || 0 }) });
      setPreview(null);
      setReplaceManual(false);
      loadRole();
      if (typeof onApplied === 'function') onApplied();
      setLoading(false);
    }, () => setLoading(false), false);
  };

  // Lista del combo: "Sin rol" primero, y el rol actual siempre presente aunque esté inactivo (no sale en getSL).
  const roleOptions = [{ id: 0, name: t('page.users.role.none') }, ...options];
  if (currentRoleId > 0 && !options.some((o) => o.id === currentRoleId)) roleOptions.push({ id: currentRoleId, name: `#${currentRoleId}` });

  return {
    roleOptions, selectedRoleId, replaceManual, preview, onSelect, onReplace, fnPreview, fnApply,
    currentName: currentRoleId > 0 ? roleName(roleOptions, currentRoleId) : t('page.users.role.none'),
    canApplyNow: canApply({ selectedRoleId, currentRoleId, preview }),
    texts: {
      title: t('page.users.role.title'), label: t('page.users.role.label'), replaceManual: t('page.users.role.replaceManual'), preview: t('page.users.role.preview'),
      apply: t(replaceManual ? 'page.users.role.applyReplace' : 'page.users.role.apply'), hint: t('page.users.role.hint'), current: t('page.users.role.current', { name: currentRoleId > 0 ? roleName(roleOptions, currentRoleId) : t('page.users.role.none') }),
      summary: preview ? t('page.users.role.summary', { created: preview.created, updated: preview.updated, deleted: preview.deleted, keptManual: preview.keptManual }) : '',
      warning: preview && preview.manualToRemove > 0 ? t('page.users.role.replaceWarning', { manual: preview.manualToRemove }) : ''
    }
  };
};
