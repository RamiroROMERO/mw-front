import { useCallback, useMemo, useState } from 'react';
import { request, notifyError } from '@Helpers/core';
import notification from '@Containers/ui/Notifications';
import { useDocumentCostCenters } from '@Components/costCenter/useDocumentCostCenters';
import { BASE } from './bankStatementRules';
import {
  RULE_TYPES, emptyRule, ruleToForm, validateRuleForm, buildRuleBody, defaultSelection, toggleSelection, selectionTotals, resultCounts
} from './statementRuleRules';

// Reglas y lotes de estados de cuenta (SPEC ERP-CRM-21). `s` es el hook de la pantalla (estado seleccionado, catálogos y recarga).
export const useStatementRules = ({ s, setLoading }) => {
  const t = s.t;
  const accountTypeOf = useCallback((code) => (s.accounts.find((a) => a.value === code) || {}).accountType, [s.accounts]);
  const costCenters = useDocumentCostCenters(accountTypeOf);

  // --- reglas
  const [rulesOpen, setRulesOpen] = useState(false);
  const [rules, setRules] = useState([]);
  const [form, setForm] = useState(emptyRule());
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteRule, setDeleteRule] = useState(null);

  const loadRules = useCallback(() => {
    request.GET(`${BASE}/rules`, (resp) => setRules(Array.isArray(resp?.data) ? resp.data : []), (err) => notifyError(err, 'page.bankStatements.rules.msg.loadError'));
  }, []);

  const fnOpenRules = () => { setForm(emptyRule()); setErrors({}); costCenters.reset(); loadRules(); setRulesOpen(true); };
  const fnCloseRules = () => { if (!saving) setRulesOpen(false); };
  const fnNewRule = () => { setForm(emptyRule()); setErrors({}); costCenters.reset(); };
  const fnEditRule = (rule) => { setForm(ruleToForm(rule)); setErrors({}); costCenters.setCenters(rule.costCenters || []); };

  const onFormChange = ({ target: { name, value } }) => {
    setForm((prev) => {
      const next = { ...prev, [name]: value === '0' && ['docType', 'documentCode', 'accountCode', 'bankCode'].includes(name) ? '' : value };
      if (name === 'docType') {
        const options = (s.documentTypes && s.documentTypes[next.docType]) || [];
        next.documentCode = options.length === 1 ? options[0].code : '';
      }
      return next;
    });
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const fnSaveRule = () => {
    const found = validateRuleForm(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (costCenters.warnMissing(form.accountCode)) return;
    const body = buildRuleBody(form, costCenters.payloadFor(form.accountCode));
    setSaving(true);
    const done = () => { setSaving(false); notification('success', 'page.bankStatements.rules.msg.saved', 'alert.success.title'); fnNewRule(); loadRules(); };
    const fail = (err) => { setSaving(false); notifyError(err, 'page.bankStatements.rules.msg.saveError'); };
    if (form.id) request.PUT(`${BASE}/rules/${form.id}`, body, done, fail, false);
    else request.POST(`${BASE}/rules`, body, done, fail, false);
  };

  const fnConfirmDelete = () => {
    const rule = deleteRule;
    setDeleteRule(null);
    request.DELETE(`${BASE}/rules/${rule.id}`, () => { notification('success', 'page.bankStatements.rules.msg.deleted', 'alert.success.title'); if (form.id === rule.id) fnNewRule(); loadRules(); }, (err) => notifyError(err, 'page.bankStatements.rules.msg.deleteError'), false);
  };

  const documentOptions = useMemo(
    () => ((s.documentTypes && s.documentTypes[form.docType]) || []).map((d) => ({ value: d.code, label: `${d.code} - ${d.name}` })),
    [s.documentTypes, form.docType]
  );
  const typeOptions = useMemo(
    () => RULE_TYPES.map((type) => ({ value: type, label: t(`page.bankStatements.type.${type}`) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [s.intl.locale]
  );

  // --- lote
  const [batchOpen, setBatchOpen] = useState(false);
  const [preview, setPreview] = useState(null);
  const [selected, setSelected] = useState([]);
  const [confirming, setConfirming] = useState(false);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);

  const fnOpenBatch = () => {
    if (!s.selectedId) return;
    setPreview(null); setResult(null); setConfirming(false); setBatchOpen(true);
    setLoading(true);
    request.GET(`${BASE}/${s.selectedId}/batch/preview`, (resp) => {
      setLoading(false);
      setPreview(resp.data);
      setSelected(defaultSelection(resp.data?.rows));
    }, (err) => { setLoading(false); setBatchOpen(false); notifyError(err, 'page.bankStatements.rules.msg.previewError'); });
  };
  const fnCloseBatch = () => { if (!running) { setBatchOpen(false); if (result) s.reload(); } };
  const fnToggle = (lineId) => setSelected((prev) => toggleSelection(prev, lineId, preview?.rows));
  const fnSelectAll = () => setSelected(defaultSelection(preview?.rows));
  const fnSelectNone = () => setSelected([]);
  const totals = useMemo(() => selectionTotals(preview?.rows, selected), [preview, selected]);

  const fnRun = () => {
    setRunning(true);
    setLoading(true);
    request.POST(`${BASE}/${s.selectedId}/batch`, { lineIds: selected }, (resp) => {
      setRunning(false); setLoading(false); setConfirming(false);
      const r = resp.data || {};
      setResult(r);
      const c = resultCounts(r);
      notification(c.failed > 0 ? 'warning' : 'success', { text: t('page.bankStatements.rules.msg.batchDone', c) }, c.failed > 0 ? 'alert.warning.title' : 'alert.success.title');
    }, (err) => { setRunning(false); setLoading(false); setConfirming(false); notifyError(err, 'page.bankStatements.rules.msg.batchError'); }, false);
  };

  return {
    t, intl: s.intl, money: s.money,
    rulesOpen, rules, form, errors, saving, typeOptions, documentOptions, accounts: s.accounts, costCenters, banks: s.bankOptions, deleteRule, setDeleteRule,
    fnOpenRules, fnCloseRules, fnNewRule, fnEditRule, onFormChange, fnSaveRule, fnConfirmDelete,
    batchOpen, preview, selected, confirming, running, result, totals, setConfirming,
    fnOpenBatch, fnCloseBatch, fnToggle, fnSelectAll, fnSelectNone, fnRun
  };
};
