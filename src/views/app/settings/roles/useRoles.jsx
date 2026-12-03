import { useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { request, notifyError } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import {
  BASE_PATH, FULL, validateRole, toggleAccess, setFlag, setMany, selectionFromRole, buildPayload, groupScreens, normalizeRoles, normalizeCatalog
} from './roleRules';

const EMPTY = { id: 0, name: '', description: '', status: true, selection: {} };

// Roles de usuario (SPEC ERP-CRM-13): lista, editor con la matriz de pantallas y baja. Cambiar un rol actualiza a todos los usuarios que lo tienen (lo hace el back en una transacción;
// aquí solo se avisa cuántos). Solo valida lo básico antes de llamar: el back decide.
export const useRoles = ({ setLoading }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const [roles, setRoles] = useState([]);
  const [groups, setGroups] = useState([]);
  const [editor, setEditor] = useState(null); // null = sin editar
  const [sendForm, setSendForm] = useState(false);
  const [open, setOpen] = useState({}); // módulos expandidos de la matriz
  const [deleteItem, setDeleteItem] = useState(null);
  const [openMsgQuestion, setOpenMsgQuestion] = useState(false);

  const errors = useMemo(() => (editor ? validateRole(editor) : {}), [editor]);

  const fnGetData = () => {
    setLoading(true);
    request.GET(BASE_PATH, (resp) => { setRoles(normalizeRoles(resp)); setLoading(false); }, (err) => { setLoading(false); notifyError(err, 'page.roles.msg.loadError'); });
  };

  useEffect(() => {
    fnGetData();
    request.GET(`${BASE_PATH}/catalog`, (resp) => setGroups(groupScreens(normalizeCatalog(resp))), (err) => notifyError(err, 'page.roles.msg.catalogError'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fnNew = () => { setSendForm(false); setEditor({ ...EMPTY }); setOpen({}); };

  const fnEdit = (item) => {
    setLoading(true);
    request.GET(`${BASE_PATH}/${item.id}`, (resp) => {
      const role = resp.data;
      setEditor({ id: role.id, name: role.name, description: role.description || '', status: Number(role.status) === 1, selection: selectionFromRole(role) });
      setSendForm(false);
      setOpen({});
      setLoading(false);
    }, (err) => { setLoading(false); notifyError(err, 'page.roles.msg.loadError'); });
  };

  const fnCancel = () => { setEditor(null); setSendForm(false); };

  const onField = (name, value) => setEditor((prev) => ({ ...prev, [name]: value }));
  const onToggle = (code, on) => setEditor((prev) => ({ ...prev, selection: toggleAccess(prev.selection, code, on) }));
  const onFlag = (code, flag, value) => setEditor((prev) => ({ ...prev, selection: setFlag(prev.selection, code, flag, value) }));
  const onSetMany = (codes, on, full = false) => setEditor((prev) => ({ ...prev, selection: setMany(prev.selection, codes, on, full ? FULL : undefined) }));
  const onToggleOpen = (moduleId) => setOpen((prev) => ({ ...prev, [moduleId]: !prev[moduleId] }));

  const fnSave = () => {
    setSendForm(true);
    if (Object.keys(errors).length > 0) {
      createNotification('warning', Object.values(errors)[0], 'alert.warning.title');
      return;
    }
    const payload = buildPayload(editor, editor.selection);
    setLoading(true);
    const done = (resp) => {
      const users = Number(resp?.data?.usersUpdated) || 0;
      if (users > 0) createNotification('success', 'alert.success.title', { text: t('page.roles.msg.usersUpdated', { count: users }) });
      setEditor(null);
      setSendForm(false);
      fnGetData();
    };
    const fail = () => setLoading(false);
    if (editor.id > 0) request.PUT(`${BASE_PATH}/${editor.id}`, payload, done, fail);
    else request.POST(BASE_PATH, payload, done, fail);
  };

  const fnAskDelete = (item) => { setDeleteItem(item); setOpenMsgQuestion(true); };

  const fnDelete = () => {
    setOpenMsgQuestion(false);
    if (!deleteItem) return;
    setLoading(true);
    request.DELETE(`${BASE_PATH}/${deleteItem.id}`, () => { setDeleteItem(null); if (editor?.id === deleteItem.id) setEditor(null); fnGetData(); }, () => setLoading(false));
  };

  const yes = <i className="medium-icon bi bi-check2-square" />;
  const no = <i className="medium-icon bi bi-square" />;
  const table = {
    title: t('page.roles.table.title'),
    columns: [
      { text: t('page.roles.table.name'), dataField: 'name', headerStyle: { width: '22%' } },
      { text: t('page.roles.table.description'), dataField: 'description', headerStyle: { width: '34%' }, classes: 'd-sm-none-table-cell', headerClasses: 'd-sm-none-table-cell' },
      { text: t('page.roles.table.users'), dataField: 'users', headerStyle: { width: '10%' }, cell: ({ row }) => String(row.original.users) },
      { text: t('page.roles.table.accesses'), dataField: 'accessCount', headerStyle: { width: '12%' }, cell: ({ row }) => String(row.original.accessCount) },
      { text: t('page.roles.table.status'), dataField: 'status', headerStyle: { width: '10%' }, cell: ({ row }) => (row.original.status ? yes : no) }
    ],
    data: roles,
    actions: [
      { color: 'warning', icon: 'pencil', toolTip: t('button.edit'), onClick: fnEdit },
      { color: 'danger', icon: 'trash', toolTip: t('button.delete'), onClick: fnAskDelete }
    ]
  };

  const propsToMsgDelete = { open: openMsgQuestion, setOpen: setOpenMsgQuestion, fnOnOk: fnDelete, title: 'alert.question.title' };

  const propsToEditor = {
    editor, errors, sendForm, groups, open, onField, onToggle, onFlag, onSetMany, onToggleOpen, fnSave, fnCancel,
    labels: {
      matrix: t('page.roles.matrix.title'), access: t('page.roles.matrix.access'), create: t('page.roles.matrix.create'), update: t('page.roles.matrix.update'), delete: t('page.roles.matrix.delete'),
      all: t('page.roles.matrix.all'), full: t('page.roles.matrix.full'), none: t('page.roles.matrix.none'), other: t('page.roles.matrix.other'),
      selected: (selected, total) => t('page.roles.matrix.selected', { selected, total })
    }
  };

  return { table, fnNew, propsToEditor, propsToMsgDelete, editing: Boolean(editor) };
};
