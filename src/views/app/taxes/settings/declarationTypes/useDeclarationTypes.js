import { useEffect, useState } from 'react';
import { request, notifyError } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import { EMPTY_TYPE, TYPES_PATH, buildTypePayload, toTypeForm, userOptions, validateType } from '../../process/declarations/declarationRules';

// Tipos de declaración fiscal (SPEC v2-215-sr): catálogo configurable de vencimientos; la baja es el estado (sin eliminar).
export const useDeclarationTypes = () => {
  const [rows, setRows] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(null); // { form, errors, sent }

  const load = () => request.GET(TYPES_PATH, (resp) => setRows(resp?.data || []), () => { });
  useEffect(() => {
    request.GET('admin/users/getSL', (resp) => setUsers(userOptions(resp?.data)), () => { });
    load();
  }, []);

  const openNew = () => setForm({ form: { ...EMPTY_TYPE }, errors: {}, sent: false });
  const openEdit = (row) => setForm({ form: toTypeForm(row), errors: {}, sent: false });
  const changeForm = (name, value) => setForm((prev) => {
    const next = { ...prev.form, [name]: value };
    return { ...prev, form: next, errors: prev.sent ? validateType(next) : prev.errors };
  });
  const save = () => {
    const errors = validateType(form.form);
    if (Object.keys(errors).length) { setForm({ ...form, errors, sent: true }); return; }
    const payload = buildTypePayload(form.form);
    const ok = () => { setForm(null); createNotification('success', 'page.declarationTypes.msg.saved', 'alert.success.title'); load(); };
    const fail = (err) => notifyError(err, 'msg.save.record.error');
    if (form.form.id) request.PUT(`${TYPES_PATH}/${form.form.id}`, payload, ok, fail, false);
    else request.POST(TYPES_PATH, payload, ok, fail, false);
  };

  return { rows, users, form, setForm, openNew, openEdit, changeForm, save };
};
