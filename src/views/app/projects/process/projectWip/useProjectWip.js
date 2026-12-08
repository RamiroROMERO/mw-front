import { useState, useEffect, useMemo } from 'react';
import { useIntl } from 'react-intl';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { getPrivilegeData, formatNumber } from '@Helpers/Utils';
import notification from '@Containers/ui/Notifications';
import {
  PRIVILEGE_UNDO, currentMonth, monthOptions, formatMonth, buildPreviewQuery, buildRunBody, undoPath, previewSummary, blockerTexts, warningTexts, canRun, resolveUndoAction, runRow, runDetailPath, projectsWithRubros
} from './wipRules';

const BASE = 'accounting/process/projectWip';

const readPrivilege = (code) => {
  try {
    return Boolean(getPrivilegeData(code).active);
  } catch {
    return false;
  }
};

const buildMonthNames = (locale) => {
  const formatter = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' });
  return Array.from({ length: 12 }, (_, i) => {
    const name = formatter.format(new Date(Date.UTC(2026, i, 1)));
    return name.charAt(0).toUpperCase() + name.slice(1);
  });
};

export const useProjectWip = ({ setLoading }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);

  const canUndo = useMemo(() => readPrivilege(PRIVILEGE_UNDO), []);
  const monthNames = useMemo(() => buildMonthNames(intl.locale), [intl.locale]);
  const monthList = useMemo(() => monthOptions().map((o) => ({ value: o.value, label: formatMonth(o.value, monthNames) })), [monthNames]);

  const [period, setPeriod] = useState(currentMonth());
  const [preview, setPreview] = useState(null);
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState(false);
  const [openRun, setOpenRun] = useState(false);
  const [openUndo, setOpenUndo] = useState(false);
  const [currentRun, setCurrentRun] = useState(null);
  const [openRubros, setOpenRubros] = useState(false);
  const [runDetail, setRunDetail] = useState(null);

  const loadHistory = () => {
    request.GET(BASE, (resp) => setHistory((resp.data || []).map(runRow)), (err) => notifyError(err, 'page.projectWip.msg.historyError'));
  };

  const loadPreview = (periodToLoad = period) => {
    setLoading(true);
    request.GET(buildUrl(`${BASE}/preview`, buildPreviewQuery(periodToLoad)), (resp) => {
      setPreview(resp.data);
      setLoading(false);
    }, (err) => {
      setPreview(null);
      setLoading(false);
      notifyError(err, 'page.projectWip.msg.previewError');
    });
  };

  const onChangePeriod = (e) => {
    const value = (e && e.target && e.target.value) || '';
    if (value === '' || value === '0') return;
    setPeriod(value);
    loadPreview(value);
  };

  // Desglose por rubro de una corrida guardada (informativo).
  const fnViewRunRubros = (run) => {
    setLoading(true);
    request.GET(runDetailPath(BASE, run), (resp) => {
      setLoading(false);
      setRunDetail({ run, detail: resp.data });
      setOpenRubros(true);
    }, (err) => {
      setLoading(false);
      notifyError(err, 'page.projectWip.msg.detailError');
    });
  };

  const summary = previewSummary(preview);
  const previewRubros = projectsWithRubros(preview);
  const blockers = blockerTexts(preview);
  const warnings = warningTexts(preview);
  const canPressRun = canRun(preview, busy);

  const fnAskRun = () => {
    if (!canPressRun) return;
    setOpenRun(true);
  };

  const runLegend = preview ? t('page.projectWip.msg.runLegend', { month: formatMonth(period, monthNames), total: formatNumber(summary.total, '', 2), projects: summary.projectsCount }) : '';

  const fnRunOk = () => {
    setOpenRun(false);
    setBusy(true);
    setLoading(true);
    request.POST(`${BASE}/run`, buildRunBody(period), (resp) => {
      setBusy(false);
      setLoading(false);
      const pda = resp.data && resp.data.pdaNumber;
      notification('success', { text: t('page.projectWip.msg.ran', { pda: pda > 0 ? pda : '-' }) }, 'alert.success.title');
      loadPreview(period);
      loadHistory();
    }, (err) => {
      setBusy(false);
      setLoading(false);
      notifyError(err, 'page.projectWip.msg.runError');
    }, false);
  };

  // Deshacer: solo la última corrida activa; sin 99.20.004 se avisa sin llamar al back.
  const fnAskUndo = (run) => {
    const action = resolveUndoAction(run, history, canUndo);
    if (action === 'none') {
      notification('warning', 'page.projectWip.msg.undoOnlyLast', 'alert.warning.title');
      return;
    }
    if (action === 'forbidden') {
      notification('warning', 'error.user.forbidden', 'alert.warning.title');
      return;
    }
    setCurrentRun(run);
    setOpenUndo(true);
  };

  const undoLegend = currentRun ? t('page.projectWip.msg.undoLegend', { month: formatMonth(currentRun.period, monthNames), pda: currentRun.pdaNumber || '-' }) : '';

  const fnUndoOk = () => {
    setOpenUndo(false);
    if (!currentRun) return;
    setBusy(true);
    setLoading(true);
    request.DELETE(undoPath(BASE, currentRun), () => {
      setBusy(false);
      setLoading(false);
      setCurrentRun(null);
      notification('success', 'page.projectWip.msg.undone', 'alert.success.title');
      loadPreview(period);
      loadHistory();
    }, (err) => {
      setBusy(false);
      setLoading(false);
      notifyError(err, 'page.projectWip.msg.undoError');
    }, false);
  };

  useEffect(() => {
    loadPreview(period);
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    period, monthList, onChangePeriod, preview, summary, blockers, warnings, history, monthNames, canPressRun, canUndo, fnAskRun, fnAskUndo, fnViewRunRubros, previewRubros, openRubros, setOpenRubros, runDetail,
    fnRefresh: () => { loadPreview(period); loadHistory(); },
    propsToMsgRun: { open: openRun, setOpen: setOpenRun, fnOnOk: fnRunOk, title: 'page.projectWip.msg.runConfirm', textLegend: runLegend },
    propsToMsgUndo: { open: openUndo, setOpen: setOpenUndo, fnOnOk: fnUndoOk, setCurrentItem: setCurrentRun, title: 'page.projectWip.msg.undoConfirm', textLegend: undoLegend }
  };
};
