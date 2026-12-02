import { useEffect, useMemo, useRef, useState } from "react";
import { useIntl } from "react-intl";
import { request, buildUrl } from "@Helpers/core";
import { IntlMessagesFn } from "@Helpers/Utils";
import { NotificationManager } from "@Components/common/react-notifications";
import { useExportExcel } from "@Hooks";
import { FIELD_LABELS, MAX_ROWS, applyRowChange, buildSavePayload, firstProblem, mapOriginalCosts, validateRows } from "./costsAndPricesRules";

const PAGE_SIZE = 50; // productos por página (cada uno con todas sus distribuciones)
const SEARCH_DEBOUNCE_MS = 300;

const listTaxPercent = [{ id: "0.00", name: "0.00" }, { id: "15.00", name: "15.00" }, { id: "18.00", name: "18.00" }];

// Costos y Precios (inv_prod_edit.sc2) — grilla masiva sobre los productos habilitados, una fila por cada combinación
// producto/distribución. Edita los FK normalizados del Catálogo de Productos (typeId/tradeId/packId/undinId); la unidad de salida
// se muestra pero no se edita (es inmutable, SPEC v2-09-sr). Las mismas reglas del back se validan aquí (costsAndPricesRules.js)
// para no llamar al back con un guardado que ya se sabe rechazado; el costo solo se edita con el privilegio 99.02.005.
const useCostsAndPrices = ({ setLoading, canEditCosts = false }) => {

  const intl = useIntl();
  const [dataFull, setDataFull] = useState([]); // filas de la página actual (con lo editado)
  const [edits, setEdits] = useState({}); // filas editadas de todas las páginas, por rowKey: se conservan al cambiar de página o de búsqueda
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState(''); // búsqueda ya enviada al servidor (retrasada)
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({ totalRecords: 0, limit: PAGE_SIZE, offset: 0 });
  const [showErrors, setShowErrors] = useState(false);
  const [listClassifications, setListClassifications] = useState([]);
  const [listMeasurementUnits, setListMeasurementUnits] = useState([]);
  const [listPackagingUnits, setListPackagingUnits] = useState([]);
  const [listMarks, setListMarks] = useState([]);
  const originalCosts = useRef({});
  const latest = useRef(0);
  const { fnExport: fnExportExcel } = useExportExcel(setLoading);

  const msgSaveSuccess = IntlMessagesFn('msg.costsAndPrices.saveSuccess');
  const msgNoChanges = IntlMessagesFn('msg.costsAndPrices.noChanges');
  const t = (id, values) => intl.formatMessage({ id }, values);

  // Una página de productos desde el servidor (GET costsAndPrices?search=&limit=&offset=). Lo editado en otras páginas se conserva y se
  // superpone a lo que llega; solo la última solicitud puede aplicarse. `pending` son las filas editadas que se muestran sobre la página.
  const fnLoadProducts = (pageNumber = currentPage, text = query, pending = edits) => {
    latest.current += 1;
    const requestId = latest.current;
    setLoading(true);
    const params = { limit: PAGE_SIZE, offset: (pageNumber - 1) * PAGE_SIZE, ...(text ? { search: text } : {}) };
    request.GET(buildUrl('inventory/settings/costsAndPrices', params), (resp) => {
      if (requestId !== latest.current) return;
      const rows = resp.data.map((item) => {
        const row = { ...item, rowKey: `${item.productId}_${item.distId || 'new'}`, edited: false };
        return pending[row.rowKey] || row;
      });
      // El costo original de una fila editada no se pisa: la regla del privilegio compara contra el costo guardado.
      const fresh = rows.filter((row) => !pending[row.rowKey]);
      originalCosts.current = { ...originalCosts.current, ...mapOriginalCosts(fresh) };
      setDataFull(rows);
      setPagination(resp.pagination || { totalRecords: rows.length, limit: PAGE_SIZE, offset: 0 });
      setShowErrors(false);
      setLoading(false);
    }, () => {
      if (requestId === latest.current) setLoading(false);
    });
  }

  useEffect(() => {

    request.GET('inventory/settings/productsClassifications', (resp) => {
      setListClassifications(resp.data.map((item) => ({ label: item.name, value: item.id })));
    }, () => { });
    request.GET('inventory/settings/measurementUnits', (resp) => {
      const units = resp.data.map((item) => ({ label: item.name.toUpperCase(), value: item.id, isPackaging: !!item.isPackaging }));
      setListMeasurementUnits(units);
      setListPackagingUnits(units.filter((item) => item.isPackaging));
    }, () => { });
    request.GET('inventory/settings/trademarks', (resp) => {
      setListMarks(resp.data.map((item) => ({ label: item.name, value: item.id })));
    }, () => { });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Búsqueda incremental: el servidor filtra 300 ms después de dejar de teclear y vuelve a la primera página.
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setCurrentPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    fnLoadProducts(currentPage, query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, query]);

  // Errores por fila y campo de las filas editadas; solo se muestran después del primer intento de guardar.
  const editedRows = useMemo(() => Object.values(edits), [edits]);
  const validation = useMemo(
    () => validateRows(editedRows, { originalCosts: originalCosts.current, canEditCosts }),
    [editedRows, canEditCosts]
  );
  const rowErrors = showErrors ? validation.rowErrors : {};

  const fnRowChange = (rowKey, field, value) => {
    const next = applyRowChange(dataFull, rowKey, field, value);
    setDataFull(next);
    setEdits((prev) => ({ ...prev, ...Object.fromEntries(next.filter((row) => row.edited).map((row) => [row.rowKey, row])) }));
  }

  const warn = (text) => NotificationManager.warning(text, '', 6000, null, null, '');

  const fnSave = () => {
    if (editedRows.length === 0) {
      warn(msgNoChanges);
      return;
    }
    if (validation.tooMany) {
      warn(t('page.costsAndPrices.error.tooMany', { max: MAX_ROWS }));
      return;
    }
    const problem = firstProblem(editedRows, validation.rowErrors);
    if (problem) {
      setShowErrors(true);
      warn(t('page.costsAndPrices.error.summary', {
        code: problem.code,
        field: t(FIELD_LABELS[problem.field]),
        message: t(problem.id),
        count: Object.keys(validation.rowErrors).length
      }));
      return;
    }
    setLoading(true);
    request.PUT('inventory/settings/costsAndPrices', { rows: buildSavePayload(editedRows) }, () => {
      // Guardado: ya no hay nada pendiente; se recarga la página actual con lo que quedó en la base.
      originalCosts.current = {};
      setEdits({});
      fnLoadProducts(currentPage, query, {});
      NotificationManager.success(msgSaveSuccess, '', 3000, null, null, '');
    }, () => {
      setLoading(false);
    });
  }

  // Migrado de mw_legacy/exportexcel.prg — el legacy exporta el listado completo
  // (ignora el filtro de búsqueda activo); acá se mantiene esa misma fidelidad.
  // La generación del archivo (columnas, títulos, colores) vive en el backend,
  // reusando el mismo generador de XLSX que ya usa el resto de la app.
  const fnExport = () => {
    fnExportExcel('inventory/settings/costsAndPrices/exportXlsx', {}, 'ListadoProductosPrecios.xlsx');
  }

  return {
    dataFull,
    search,
    setSearch,
    currentPage,
    setCurrentPage,
    pageSize: PAGE_SIZE,
    pagination,
    listClassifications,
    listMeasurementUnits,
    listPackagingUnits,
    listMarks,
    listTaxPercent,
    rowErrors,
    canEditCosts,
    fnRowChange,
    fnSave,
    fnExport
  }
}

export default useCostsAndPrices;
