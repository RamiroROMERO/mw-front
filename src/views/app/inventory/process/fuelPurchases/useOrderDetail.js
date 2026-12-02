import { useCallback, useEffect, useRef, useState } from 'react';
import { validInt } from '@Helpers/Utils';
import { request, buildUrl } from '@Helpers/core';
import { buildComboParams, isUserSearch, isLatestRequest, withSelectedOption, SEARCH_DEBOUNCE_MS } from '../../settings/productsCatalog/pagingRules';

const STOCKS_URL = 'inventory/process/stocks/getStocks';

// Productos del almacén elegido con búsqueda en el servidor: pide las primeras 50 al elegir el almacén y, al escribir, vuelve a pedir con
// `search` (retrasado 300 ms). Antes cargaba las existencias de TODOS los almacenes (más de 8,000 filas) al abrir la pantalla.
export const useOrderDetail = ({ onBulkForm, listCars, storeId, productCode }) => {
  const [options, setOptions] = useState([]);
  const latest = useRef(0);
  const timer = useRef(null);
  const store = validInt(storeId);

  const load = useCallback((text) => {
    latest.current += 1;
    const requestId = latest.current;
    const params = { ...buildComboParams(text), ...(store > 0 ? { storeId: store } : {}) };
    request.GET(buildUrl(STOCKS_URL, params), (resp) => {
      if (!isLatestRequest(requestId, latest.current)) return;
      setOptions((resp.data || []).map((item) => ({ value: item.productCode, label: `${item.productCode} - ${item.productName}` })));
    }, () => {
      if (isLatestRequest(requestId, latest.current)) setOptions([]);
    });
  }, [store]);

  const onProductSearch = useCallback((text, meta) => {
    if (isUserSearch(meta)) {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => load(text), SEARCH_DEBOUNCE_MS);
    }
    return text;
  }, [load]);

  useEffect(() => {
    load('');
    return () => clearTimeout(timer.current);
  }, [load]);

  const onStoreChange = (e) => {
    onBulkForm({ storeId: e.target.value });
  };

  const onMachineChange = (e) => {
    const machine = e.target.value;
    const filterMachine = listCars.find((item) => item.value === machine);
    onBulkForm({ machineId: machine, plate: filterMachine?.code ?? '' });
  };

  return {
    // El producto elegido (por ejemplo, el de una orden cargada) sigue apareciendo aunque la búsqueda actual no lo traiga.
    listFilterProducts: withSelectedOption(options, productCode),
    onProductSearch,
    onStoreChange,
    onMachineChange
  };
};
