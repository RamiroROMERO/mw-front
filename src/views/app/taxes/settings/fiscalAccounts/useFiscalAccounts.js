import { useEffect, useState } from 'react';
import { request, notifyError } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import { ACCOUNTS_PATH, accountOptions, validateAccount } from '../../process/declarations/declarationRules';

// Cuentas fiscales (SPEC v2-216-sr): qué cuentas contables llevan el ISV de ventas, el ISV de compras y las retenciones; se usan en el cuadre con el mayor.
export const useFiscalAccounts = () => {
  const [roles, setRoles] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [adding, setAdding] = useState(null); // { role, accountCode, errors }

  const load = () => {
    request.GET(ACCOUNTS_PATH, (resp) => setRoles(resp?.data || []), () => { });
    request.GET(`${ACCOUNTS_PATH}/suggestions`, (resp) => setSuggestions(resp?.data || []), () => { });
  };
  useEffect(() => {
    request.GET('accounting/settings/accountants/getSL', (resp) => setAccounts(accountOptions(resp?.data)), () => { });
    load();
  }, []);

  const fail = (err) => notifyError(err, 'msg.save.record.error');
  const ok = (msg) => { createNotification('success', msg, 'alert.success.title'); load(); };
  const add = (role, accountCode, close = true) => request.POST(ACCOUNTS_PATH, { role, accountCode }, () => { if (close) setAdding(null); ok('page.fiscalAccounts.msg.saved'); }, fail, false);
  const openAdd = (role) => setAdding({ role, accountCode: '', errors: {} });
  const changeAdding = (value) => setAdding((prev) => ({ ...prev, accountCode: value, errors: {} }));
  const saveAdding = () => {
    const errors = validateAccount(adding);
    if (Object.keys(errors).length) { setAdding({ ...adding, errors }); return; }
    add(adding.role, adding.accountCode);
  };
  const remove = (row) => request.DELETE(`${ACCOUNTS_PATH}/${row.id}`, () => ok('page.fiscalAccounts.msg.removed'), fail);

  return { roles, suggestions, accounts, adding, setAdding, openAdd, changeAdding, saveAdding, add, remove };
};
