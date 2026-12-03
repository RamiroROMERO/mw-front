import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { formatNumber } from '@Helpers/Utils';
import DateHelper from '@Helpers/DateHelper';
import { request, buildUrl } from '@Helpers/core';
import { isUserSearch, isLatestRequest, SEARCH_DEBOUNCE_MS } from '../../../inventory/settings/productsCatalog/pagingRules';
import { getPrivilegeData } from '@Helpers/Utils';
import { BASE_PATH, isCustomerId, normalizeOverview, searchOptions, withSelected } from './customer360Rules';

// Vista 360 de cliente (SPEC ERP-CRM-15): el cliente se elige con un buscador en el servidor (nombre o RTN) o llega por enlace (`location.state.customerId`, desde Clientes o Cuentas por Cobrar). El back
// arma todo; aquí se pide, con la fecha de corte, y una respuesta vieja nunca pisa a una más nueva.
export const useCustomer360 = ({ setLoading }) => {
  const location = useLocation();
  const [customerId, setCustomerId] = useState(Number(location.state?.customerId) > 0 ? Number(location.state.customerId) : 0);
  const [date, setDate] = useState(DateHelper.format(DateHelper.now()));
  const [overview, setOverview] = useState(null);
  const [options, setOptions] = useState([]);
  const [pipeline, setPipeline] = useState(null); // SPEC ERP-CRM-17: oportunidades abiertas y estado de las cotizaciones (solo con el privilegio del pipeline)
  const latestSearch = useRef(0);
  const latestLoad = useRef(0);
  const timer = useRef(null);

  const search = useCallback((text) => {
    latestSearch.current += 1;
    const requestId = latestSearch.current;
    request.GET(buildUrl(`${BASE_PATH}/search`, { search: text || undefined, limit: 20 }), (res) => {
      if (isLatestRequest(requestId, latestSearch.current)) setOptions(searchOptions(res?.data));
    }, () => {
      if (isLatestRequest(requestId, latestSearch.current)) setOptions([]);
    });
  }, []);

  const onCustomerSearch = useCallback((text, meta) => {
    if (isUserSearch(meta)) {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => search(text), SEARCH_DEBOUNCE_MS);
    }
    return text;
  }, [search]);

  const load = useCallback((id, cutoff) => {
    if (!isCustomerId(id)) { setOverview(null); return; }
    latestLoad.current += 1;
    const requestId = latestLoad.current;
    setPipeline(null);
    if (getPrivilegeData('01.02.015')?.active) {
      request.GET(`billing/process/pipeline/customers/${id}`, (res) => { if (isLatestRequest(requestId, latestLoad.current)) setPipeline(res?.data || null); }, () => { });
    }
    setLoading(true);
    request.GET(buildUrl(`${BASE_PATH}/${id}`, { date: cutoff }), (res) => {
      if (!isLatestRequest(requestId, latestLoad.current)) return;
      setOverview(normalizeOverview(res?.data));
      setLoading(false);
    }, () => {
      if (!isLatestRequest(requestId, latestLoad.current)) return;
      setOverview(null);
      setLoading(false);
    });
  }, [setLoading]);

  useEffect(() => {
    search('');
    if (customerId > 0) load(customerId, date);
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onCustomerChange = (e) => {
    const id = Number(e.target.value) || 0;
    setCustomerId(id);
    load(id, date);
  };
  const onDateChange = (e) => setDate(e.target.value);
  const fnRefresh = () => load(customerId, date);

  const customerOptions = withSelected(options, customerId, overview?.profile?.name);
  return { customerId, date, overview, pipeline, customerOptions, onCustomerSearch, onCustomerChange, onDateChange, fnRefresh, formatNumber };
};
