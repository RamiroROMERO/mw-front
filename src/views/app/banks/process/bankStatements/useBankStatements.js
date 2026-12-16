import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { getPrivilegeData, formatNumber } from '@Helpers/Utils';
import { buildAccountOption } from '@Helpers/accountOptions';
import notification from '@Containers/ui/Notifications';
import { useDocumentCostCenters } from '@Components/costCenter/useDocumentCostCenters';
import { parseStatementRows, summarizeParsed, buildImportBody } from './statementParser';
import {
  BASE, PAGE_SIZE, PRIVILEGE, linesParams, statementOption, emptyForm, validateCreateForm, buildCreateBody, confirmationValues, typesForLine
} from './bankStatementRules';

const readPrivilege = () => {
  try {
    const data = getPrivilegeData(PRIVILEGE);
    return { canCreate: Boolean(data.fnCreate), canDelete: Boolean(data.fnDelete) };
  } catch {
    return { canCreate: false, canDelete: false };
  }
};

// Estados de cuenta bancarios (SPEC ERP-CRM-20). El archivo del banco se lee AQUÍ (SheetJS) y se manda ya limpio; el back revalida todo,
// cruza con el libro y, a pedido, crea y contabiliza el documento de UNA fila. Una respuesta vieja nunca pisa a una más nueva.
export const useBankStatements = ({ setLoading }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const privileges = useMemo(readPrivilege, []);

  // --- archivo por importar
  const [fileState, setFileState] = useState({ fileName: '', parsed: null, summary: null, error: '' });
  const [importing, setImporting] = useState(false);

  // --- estados importados y el seleccionado
  const [statements, setStatements] = useState([]);
  const [selectedId, setSelectedId] = useState(0);
  const [detail, setDetail] = useState(null);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const latest = useRef(0);

  // --- catálogos para crear documentos
  const [documentTypes, setDocumentTypes] = useState({});
  const [accounts, setAccounts] = useState([]);
  const [bankOptions, setBankOptions] = useState([]);
  const accountTypeOf = useCallback((code) => (accounts.find((a) => a.value === code) || {}).accountType, [accounts]);
  const costCenters = useDocumentCostCenters(accountTypeOf);

  // --- crear documento
  const [createLine, setCreateLine] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [errors, setErrors] = useState({});
  const [confirming, setConfirming] = useState(false);
  const [creating, setCreating] = useState(false);

  // --- eliminar estado
  const [openDelete, setOpenDelete] = useState(false);

  const loadStatements = useCallback((selectId) => {
    request.GET(buildUrl(BASE, { limit: 200 }), (resp) => {
      const rows = Array.isArray(resp?.data) ? resp.data : [];
      setStatements(rows);
      if (selectId) setSelectedId(selectId);
    }, (err) => notifyError(err, 'page.bankStatements.msg.loadError'));
  }, []);

  const loadDetail = useCallback((id, filters) => {
    if (!id) { setDetail(null); return; }
    latest.current += 1;
    const requestId = latest.current;
    setLoading(true);
    request.GET(buildUrl(`${BASE}/${id}`, linesParams(filters)), (resp) => {
      if (requestId !== latest.current) return;
      setDetail(resp.data);
      setLoading(false);
    }, (err) => {
      if (requestId !== latest.current) return;
      setLoading(false);
      notifyError(err, 'page.bankStatements.msg.loadError');
    });
  }, [setLoading]);

  useEffect(() => {
    loadStatements();
    request.GET(`${BASE}/documentTypes`, (resp) => setDocumentTypes(resp.data || {}), () => {});
    request.GET('banks/settings/banksAccounts/getSL', (resp) => setBankOptions((resp.data || []).map((b) => ({ value: b.code, label: `${b.code} - ${b.name}` }))), () => {});
    request.GET('accounting/settings/accountants/getSL', (resp) => setAccounts((resp.data || []).map((item) => buildAccountOption(item))), () => {});
  }, [loadStatements]);

  useEffect(() => { loadDetail(selectedId, { status, search, page }); }, [selectedId, status, search, page, loadDetail]);

  const reload = () => { loadStatements(); loadDetail(selectedId, { status, search, page }); };

  // ---------------------------------------------------------------- importar
  const parseErrorText = (err) => {
    if (err && err.code) return t(`page.bankStatements.parse.${err.code}`, err.values || {});
    return t('page.bankStatements.parse.unknown');
  };

  const fnPickFile = async (file) => {
    if (!file) return;
    try {
      const XLSX = await import('xlsx');
      const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '', raw: false });
      const parsed = parseStatementRows(rows);
      setFileState({ fileName: file.name, parsed, summary: summarizeParsed(parsed), error: '' });
    } catch (err) {
      setFileState({ fileName: file.name, parsed: null, summary: null, error: parseErrorText(err) });
    }
  };

  const [applyRules, setApplyRules] = useState(false);
  const fnClearFile = () => setFileState({ fileName: '', parsed: null, summary: null, error: '' });

  const canImport = Boolean(fileState.parsed && fileState.summary?.chain.ok && privileges.canCreate && !importing);

  const fnImport = () => {
    if (!canImport) return;
    setImporting(true);
    setLoading(true);
    request.POST(BASE, buildImportBody(fileState.parsed, fileState.fileName, applyRules), (resp) => {
      setImporting(false);
      setLoading(false);
      const r = resp.data || {};
      notification('success', { text: t('page.bankStatements.msg.imported', { lines: r.lines, matched: r.matched, suggested: r.suggested, none: r.none }) }, 'alert.success.title');
      if (r.rules) {
        const warn = r.rules.failed > 0 || r.rules.error;
        notification(warn ? 'warning' : 'success', { text: t('page.bankStatements.msg.rulesApplied', { created: r.rules.created, failed: r.rules.failed }) }, warn ? 'alert.warning.title' : 'alert.success.title');
      }
      fnClearFile();
      setStatus('');
      setSearch('');
      setPage(1);
      loadStatements(r.id);
    }, (err) => {
      setImporting(false);
      setLoading(false);
      notifyError(err, 'page.bankStatements.msg.importError');
    }, false);
  };

  // ---------------------------------------------------------------- cruce
  const fnConfirmSuggestion = (line) => {
    setLoading(true);
    request.POST(`${BASE}/${selectedId}/lines/${line.id}/link`, { bookId: line.bookId }, () => {
      setLoading(false);
      notification('success', 'page.bankStatements.msg.linked', 'alert.success.title');
      reload();
    }, (err) => {
      setLoading(false);
      notifyError(err, 'page.bankStatements.msg.linkError');
    }, false);
  };

  const fnRematch = () => {
    setLoading(true);
    request.POST(`${BASE}/${selectedId}/rematch`, {}, (resp) => {
      setLoading(false);
      const r = resp.data || {};
      notification('success', { text: t('page.bankStatements.msg.rematched', { matched: r.matched, suggested: r.suggested, none: r.none }) }, 'alert.success.title');
      reload();
    }, (err) => {
      setLoading(false);
      notifyError(err, 'page.bankStatements.msg.rematchError');
    }, false);
  };

  // ---------------------------------------------------------------- crear el documento de una fila
  const fnOpenCreate = (line) => {
    setCreateLine(line);
    setForm(emptyForm(line));
    setErrors({});
    setConfirming(false);
    costCenters.reset();
  };
  const fnCloseCreate = () => { if (!creating) setCreateLine(null); };

  const onFormChange = ({ target: { name, value } }) => {
    setForm((prev) => {
      const next = { ...prev, [name]: value === '0' && ['type', 'documentCode', 'accountCode'].includes(name) ? '' : value };
      if (name === 'type') {
        // el documento depende del tipo; si el tipo solo tiene uno (Cheque) se elige solo
        const options = (documentTypes && documentTypes[next.type]) || [];
        next.documentCode = options.length === 1 ? options[0].code : '';
      }
      return next;
    });
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const documentOptions = useMemo(
    () => ((documentTypes && documentTypes[form.type]) || []).map((d) => ({ value: d.code, label: `${d.code} - ${d.name}` })),
    [documentTypes, form.type]
  );
  const typeOptions = useMemo(
    () => (createLine ? typesForLine(createLine) : []).map((type) => ({ value: type, label: t(`page.bankStatements.type.${type}`) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [createLine, intl.locale]
  );
  const accountLabel = (accounts.find((a) => a.value === form.accountCode) || {}).label || form.accountCode;

  // Primer paso: valida SIN llamar al back y muestra el resumen de lo que se creará.
  const fnContinue = () => {
    const found = validateCreateForm(form, createLine);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (costCenters.warnMissing(form.accountCode)) return;
    setConfirming(true);
  };

  const fnCreate = () => {
    setCreating(true);
    setLoading(true);
    request.POST(`${BASE}/${selectedId}/lines/${createLine.id}/createDocument`, buildCreateBody(form, costCenters.payloadFor(form.accountCode)), (resp) => {
      setCreating(false);
      setLoading(false);
      const r = resp.data || {};
      notification('success', { text: t('page.bankStatements.msg.created', { document: `${r.documentCode}-${r.documentId}`, pda: r.pdaNumber }) }, 'alert.success.title');
      setConfirming(false);
      setCreateLine(null);
      reload();
    }, (err) => {
      setCreating(false);
      setLoading(false);
      setConfirming(false);
      notifyError(err, 'page.bankStatements.msg.createError');
    }, false);
  };

  // ---------------------------------------------------------------- deshacer el documento creado desde una fila
  const [undoLine, setUndoLine] = useState(null);
  const fnUndo = () => {
    const line = undoLine;
    setUndoLine(null);
    if (!line) return;
    setLoading(true);
    request.DELETE(`${BASE}/${selectedId}/lines/${line.id}/document`, (resp) => {
      setLoading(false);
      const r = resp.data || {};
      notification('success', { text: t('page.bankStatements.msg.undone', { document: r.document || `${r.documentCode}-${r.documentId}` }) }, 'alert.success.title');
      reload();
    }, (err) => {
      setLoading(false);
      notifyError(err, 'page.bankStatements.msg.undoError');
    }, false);
  };

  // ---------------------------------------------------------------- eliminar el estado
  const fnDelete = () => {
    setOpenDelete(false);
    setLoading(true);
    request.DELETE(`${BASE}/${selectedId}`, () => {
      setLoading(false);
      notification('success', 'page.bankStatements.msg.deleted', 'alert.success.title');
      setSelectedId(0);
      setDetail(null);
      loadStatements();
    }, (err) => {
      setLoading(false);
      notifyError(err, 'page.bankStatements.msg.deleteError');
    }, false);
  };

  const onSelectStatement = ({ target: { value } }) => {
    setSelectedId(value === '0' ? 0 : Number(value));
    setStatus('');
    setSearch('');
    setPage(1);
  };
  const onFilterStatus = (value) => { setStatus(value === status ? '' : value); setPage(1); };

  const totalPages = detail ? Math.max(1, Math.ceil((Number(detail.pagination.totalRecords) || 0) / (Number(detail.pagination.limit) || PAGE_SIZE))) : 1;
  const money = (value) => formatNumber(value, '', 2);

  return {
    t, money, privileges, intl,
    fileState, importing, canImport, applyRules, setApplyRules, fnPickFile, fnClearFile, fnImport,
    statementOptions: statements.map(statementOption), selectedId, onSelectStatement, detail, status, onFilterStatus, search, setSearch, page, setPage, totalPages,
    fnConfirmSuggestion, fnRematch, reload,
    accounts, documentTypes, bankOptions, costCenters, createLine, form, errors, confirming, creating, typeOptions, documentOptions, accountLabel, onFormChange, fnOpenCreate, fnCloseCreate, fnContinue, fnCreate,
    setConfirming,
    confirmValues: createLine ? confirmationValues(form, createLine, accountLabel) : null,
    propsToMsgDelete: { open: openDelete, setOpen: setOpenDelete, fnOnOk: fnDelete, setCurrentItem: () => {}, title: 'page.bankStatements.msg.deleteConfirm', textLegend: t('page.bankStatements.msg.deleteLegend') },
    propsToMsgUndo: { open: Boolean(undoLine), setOpen: (v) => { if (!v) setUndoLine(null); }, fnOnOk: fnUndo, setCurrentItem: () => {}, title: 'page.bankStatements.msg.undoConfirm', textLegend: t('page.bankStatements.msg.undoLegend', { document: undoLine?.createdDocument || '' }) },
    fnAskUndo: setUndoLine,
    fnAskDelete: () => setOpenDelete(true)
  };
};