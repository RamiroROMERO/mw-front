import { useEffect, useMemo, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import { useForm } from '@Hooks';
import { request, buildUrl, notifyError } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import { BASE_PATH, PAGE_SIZE, validateQuery, buildParams, normalizeHistory, normalizeTables, hasMore } from './changeHistoryRules';

// Historial de Cambios (SPEC ERP-CRM-12): quién, cuándo y qué cambió de un registro, leído de sys_logs. Solo consulta. El back oculta los campos sensibles (contraseñas, claves).
// Mostrar más agrega la siguiente página con el MISMO filtro de la última búsqueda (no lo que se esté digitando); una respuesta vieja nunca pisa a una nueva.
export const useChangeHistory = ({ setLoading }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const { formState, onInputChange } = useForm({ table: '', id: '', keyField: '', dateStart: '', dateEnd: '' });
  const { table, id, keyField, dateStart, dateEnd } = formState;
  const errors = useMemo(() => validateQuery({ table, id, keyField, dateStart, dateEnd }), [table, id, keyField, dateStart, dateEnd]);

  const [tables, setTables] = useState([]);
  const [sendForm, setSendForm] = useState(false);
  const [rows, setRows] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [truncated, setTruncated] = useState(false);
  const [searched, setSearched] = useState(false);
  const applied = useRef(null);
  const requestId = useRef(0);

  useEffect(() => {
    request.GET(`${BASE_PATH}/tables`, (resp) => setTables(normalizeTables(resp)), (err) => notifyError(err, 'page.changeHistory.msg.tablesError'));
  }, []);

  const load = (filter, offset) => {
    const current = requestId.current + 1;
    requestId.current = current;
    setLoading(true);
    request.GET(buildUrl(`${BASE_PATH}/history`, buildParams(filter, { offset, limit: PAGE_SIZE })), (resp) => {
      if (current !== requestId.current) return;
      const data = normalizeHistory(resp);
      setRows((previous) => (offset === 0 ? data.rows : [...previous, ...data.rows]));
      setTotalRecords(data.totalRecords);
      setTruncated(data.truncated);
      setSearched(true);
      setLoading(false);
    }, (err) => {
      if (current !== requestId.current) return;
      setLoading(false);
      notifyError(err, 'page.changeHistory.msg.searchError');
    });
  };

  const fnSearch = () => {
    setSendForm(true);
    if (Object.keys(errors).length > 0) {
      createNotification('warning', Object.values(errors)[0], 'alert.warning.title');
      return;
    }
    applied.current = { table, id, keyField, dateStart, dateEnd };
    setRows([]);
    load(applied.current, 0);
  };

  const fnLoadMore = () => {
    if (!applied.current || !hasMore(rows.length, totalRecords)) return;
    load(applied.current, rows.length);
  };

  const options = useMemo(() => tables.map((item) => ({ id: item.name, name: `${item.name} (${item.total})` })), [tables]);

  const propsToHeader = { table, id, keyField, dateStart, dateEnd, options, errors, sendForm, onInputChange, fnSearch };
  const propsToTimeline = {
    rows,
    searched,
    totalRecords,
    truncated,
    canLoadMore: hasMore(rows.length, totalRecords),
    fnLoadMore,
    labels: {
      empty: t('page.changeHistory.empty'),
      noUser: t('page.changeHistory.noUser'),
      field: t('page.changeHistory.table.field'),
      before: t('page.changeHistory.table.before'),
      after: t('page.changeHistory.table.after'),
      noChanges: t('page.changeHistory.noChanges'),
      hidden: t('page.changeHistory.hidden'),
      truncated: t('page.changeHistory.truncated'),
      loadMore: t('page.changeHistory.loadMore'),
      summary: (shown, total) => intl.formatMessage({ id: 'page.changeHistory.summary' }, { shown, total })
    },
    actionLabel: (key) => (key ? t(key) : '')
  };

  return { propsToHeader, propsToTimeline };
};
