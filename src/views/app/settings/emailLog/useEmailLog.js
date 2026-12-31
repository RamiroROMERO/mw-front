import { useEffect, useRef, useState } from 'react';
import { useForm } from '@Hooks';
import { request, buildUrl, notifyError } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import { BASE_PATH, PAGE_SIZE, validateRange, buildParams, normalizeLog } from './emailLogRules';

// Bitácora de Correos (SPEC v2-226-sr): solo consulta. Al entrar muestra lo último; Mostrar más agrega con el filtro de la última búsqueda.
export const useEmailLog = ({ setLoading }) => {
  const { formState, onInputChange } = useForm({ dateStart: '', dateEnd: '', documentType: '0', result: '0', to: '' });
  const [rows, setRows] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [openId, setOpenId] = useState(0);
  const applied = useRef(formState);
  const requestId = useRef(0);

  const load = (offset) => {
    const current = requestId.current + 1;
    requestId.current = current;
    setLoading(true);
    request.GET(buildUrl(BASE_PATH, buildParams(applied.current, { offset, limit: PAGE_SIZE })), (resp) => {
      if (current !== requestId.current) return;
      const data = normalizeLog(resp);
      setRows((previous) => (offset === 0 ? data.rows : [...previous, ...data.rows]));
      setTotalRecords(data.totalRecords);
      setLoaded(true);
      setLoading(false);
    }, (err) => {
      if (current !== requestId.current) return;
      setLoading(false);
      notifyError(err, 'page.emailLog.msg.error');
    });
  };

  useEffect(() => {
    load(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fnSearch = () => {
    const error = validateRange(formState);
    if (error) {
      createNotification('warning', error, 'alert.warning.title');
      return;
    }
    applied.current = formState;
    setRows([]);
    setOpenId(0);
    load(0);
  };

  return {
    propsToHeader: { ...formState, onInputChange, fnSearch },
    propsToTable: {
      rows,
      loaded,
      totalRecords,
      openId,
      fnToggle: (id) => setOpenId((previous) => (previous === id ? 0 : id)),
      canLoadMore: rows.length < totalRecords,
      fnLoadMore: () => load(rows.length)
    }
  };
};
