// Reglas de la asignación de rol a un usuario (SPEC ERP-CRM-13). Puras: las usa el hook y los tests. El back valida y calcula; aquí se ordena lo que llega y se arma la petición.
export const BASE_PATH = 'admin/userModules';
export const PRIVILEGE_ASSIGN = '99.20.011';

const num = (v) => Number(v) || 0;

export const normalizeRoleOptions = (body) => (Array.isArray(body?.data) ? body.data : []).filter((r) => r && r.id).map((r) => ({ id: num(r.id), name: String(r.name || '') }));

export const normalizePreview = (body) => {
  const d = body?.data || {};
  return { created: num(d.created), updated: num(d.updated), deleted: num(d.deleted), keptManual: num(d.keptManual), unchanged: num(d.unchanged), manualToRemove: num(d.manualToRemove), missing: Array.isArray(d.missing) ? d.missing : [] };
};

// ¿Hay algo que aplicar? Con otro rol, o con reemplazo de ajustes y ajustes que borrar, o con cambios calculados.
export const hasChanges = (preview) => Boolean(preview) && (preview.created + preview.updated + preview.deleted + preview.manualToRemove > 0);

export const canApply = ({ selectedRoleId, currentRoleId, preview }) => preview !== null && preview !== undefined && (num(selectedRoleId) !== num(currentRoleId) || hasChanges(preview));

export const previewParams = (userId, roleId, replaceManual) => ({ userId, roleId: num(roleId), replaceManual: replaceManual ? 'true' : 'false' });

export const assignBody = (userId, roleId, replaceManual) => ({ userId: num(userId), roleId: num(roleId), replaceManual: Boolean(replaceManual) });

export const roleName = (options, id) => (num(id) > 0 ? options.find((o) => o.id === num(id))?.name || '' : '');
