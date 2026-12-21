import { useEffect, useState } from 'react';
import { request, notifyError } from '@Helpers/core';
import { getPrivilegeData } from '@Helpers/Utils';
import { buildAccountOption } from '@Helpers/accountOptions';
import createNotification from '@Containers/ui/Notifications';
import { SETTINGS_PRIVILEGE, validateCategory } from '../../process/employeeAdvances/employeeAdvanceRules';

const BASE = 'banks/process/employeeAdvances';
const ACCOUNTS_PATH = 'accounting/settings/accountants/getSL?status=1';
const EMPTY = { id: 0, name: '', expenseCta: '', requiresReceipt: true };

// Categorías de gasto de anticipos y viáticos y la cuenta de anticipos a empleados (SPEC v2-218-sr). Privilegio `05.01.010`.
export const useExpenseCategories = ({ setLoading }) => {
  const screen = getPrivilegeData(SETTINGS_PRIVILEGE) || {};
  const [categories, setCategories] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [names, setNames] = useState({});
  const [advanceCta, setAdvanceCta] = useState('');
  const [saved, setSaved] = useState('');
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const fail = (err) => notifyError(err, 'msg.save.record.error');

  const loadCategories = () => request.GET(`${BASE}/categories`, (resp) => setCategories(resp?.data || []), () => {});

  useEffect(() => {
    loadCategories();
    request.GET(`${BASE}/settings`, (resp) => { setAdvanceCta(resp?.data?.advanceCta || ''); setSaved(resp?.data?.advanceCta || ''); }, () => {});
    request.GET(ACCOUNTS_PATH, (resp) => {
      const items = resp?.data || [];
      setAccounts(items.map((item) => buildAccountOption(item)));
      setNames(Object.fromEntries(items.map((item) => [item.cta, item.nombre])));
    }, () => {});
  }, []);

  const accountOptions = accounts.map((o) => ({ ...o, label: `${o.value} - ${names[o.value] || ''}` }));

  const saveAccount = () => request.PUT(`${BASE}/settings`, { advanceCta }, () => { setSaved(advanceCta); createNotification('success', 'page.expenseCategories.msg.accountSaved', 'alert.success.title'); }, fail, false);

  const openNew = () => setEditing({ form: { ...EMPTY }, errors: {}, sent: false });
  const openEdit = (c) => setEditing({ form: { id: c.id, name: c.name, expenseCta: c.expenseCta, requiresReceipt: c.requiresReceipt }, errors: {}, sent: false });
  const change = (name, value) => setEditing((prev) => {
    const form = { ...prev.form, [name]: value };
    return { ...prev, form, errors: prev.sent ? validateCategory(form) : prev.errors };
  });
  const save = () => {
    const found = validateCategory(editing.form);
    if (Object.keys(found).length) { setEditing({ ...editing, errors: found, sent: true }); return; }
    const payload = { name: editing.form.name.trim(), expenseCta: editing.form.expenseCta, requiresReceipt: Boolean(editing.form.requiresReceipt) };
    const done = () => { setEditing(null); createNotification('success', 'page.expenseCategories.msg.saved', 'alert.success.title'); loadCategories(); };
    if (editing.form.id) request.PUT(`${BASE}/categories/${editing.form.id}`, payload, done, fail, false);
    else request.POST(`${BASE}/categories`, payload, done, fail, false);
  };
  const remove = () => {
    const target = toDelete;
    setToDelete(null);
    setLoading(true);
    request.DELETE(`${BASE}/categories/${target.id}`, () => { setLoading(false); createNotification('success', 'page.expenseCategories.msg.removed', 'alert.success.title'); loadCategories(); }, (err) => { setLoading(false); fail(err); }, false);
  };

  return { screen, categories, accountOptions, names, advanceCta, setAdvanceCta, accountChanged: advanceCta !== saved, saveAccount, editing, setEditing, openNew, openEdit, change, save, toDelete, setToDelete, remove };
};
