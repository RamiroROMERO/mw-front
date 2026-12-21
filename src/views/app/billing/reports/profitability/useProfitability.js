import { useEffect, useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { getPrivilegeData } from '@Helpers/Utils';
import { useReportPdfPreview } from '@Hooks';
import { buildAccountOption } from '@Helpers/accountOptions';
import createNotification from '@Containers/ui/Notifications';
import { ACCOUNTS_PATH, BASE_PATH, SETTINGS_PRIVILEGE, accountsFromApi, addAccount, buildRequest, defaultForm, normalizeReport, removeAccount, validateForm } from './profitabilityRules';

// Rentabilidad por capas (SPEC v2-220-sr): consulta por cliente o producto, PDF en el visor, Excel directo y cuentas de gasto (01.01.016).
export const useProfitability = ({ setLoading }) => {
  const canConfigure = Boolean(getPrivilegeData(SETTINGS_PRIVILEGE)?.active);
  const [form, setForm] = useState(defaultForm());
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [report, setReport] = useState(normalizeReport());
  const [searched, setSearched] = useState(null); // tipo de la última consulta
  const [downloading, setDownloading] = useState(false);
  const [accounts, setAccounts] = useState(null); // { selling, operating } mientras el modal está abierto
  const [options, setOptions] = useState([]);
  const [names, setNames] = useState({});
  const { previewReport, propsToModalViewPdf } = useReportPdfPreview({ setBusy: setDownloading, errorId: 'page.profitability.msg.reportError' });
  const fail = (err) => notifyError(err, 'page.profitability.msg.reportError');

  const change = (name, value) => {
    const next = { ...form, [name]: value };
    setForm(next);
    if (name === 'type') { setReport(normalizeReport()); setSearched(null); }
    if (sent) setErrors(validateForm(next));
  };

  const check = () => {
    const found = validateForm(form);
    setErrors(found);
    setSent(true);
    return Object.keys(found).length === 0;
  };

  const search = () => {
    if (!check()) return;
    const { url, params } = buildRequest(form);
    setLoading(true);
    request.GET(buildUrl(url, params), (resp) => { setReport(normalizeReport(resp?.data)); setSearched(form.type); setLoading(false); }, (err) => { setLoading(false); fail(err); });
  };

  const download = (format) => {
    if (!check()) return;
    const { url, params } = buildRequest(form, format);
    if (format === 'pdf') { previewReport(url, params); return; }
    setDownloading(true);
    request.GETPdf(url, params, `rentabilidad-${form.type}.xlsx`, (err) => { setDownloading(false); fail(err); }, 'GET', () => setDownloading(false));
  };

  useEffect(() => {
    if (!canConfigure) return;
    request.GET(ACCOUNTS_PATH, (resp) => {
      const items = resp?.data || [];
      setOptions(items.map((i) => buildAccountOption(i)));
      setNames(Object.fromEntries(items.map((i) => [i.cta, i.nombre])));
    }, () => {});
  }, [canConfigure]);

  const openAccounts = () => request.GET(`${BASE_PATH}/accounts`, (resp) => setAccounts(accountsFromApi(resp?.data)), fail);
  const saveAccounts = () => request.PUT(`${BASE_PATH}/accounts`, accounts, () => {
    setAccounts(null);
    createNotification('success', 'page.profitability.msg.accountsSaved', 'alert.success.title');
    if (searched) search();
  }, fail, false);

  return {
    canConfigure, form, errors, change, search, download, downloading, report, searched, propsToModalViewPdf,
    accounts, setAccounts, openAccounts, saveAccounts, addAccount: (layer, code) => setAccounts((prev) => addAccount(prev, layer, code)),
    removeAccount: (layer, code) => setAccounts((prev) => removeAccount(prev, layer, code)),
    accountOptions: options.map((o) => ({ ...o, label: `${o.value} - ${names[o.value] || ''}` })), accountNames: names
  };
};
