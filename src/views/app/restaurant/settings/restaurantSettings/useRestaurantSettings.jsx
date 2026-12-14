import { useCallback, useEffect, useMemo, useState } from 'react';
import { request, buildUrl } from '@Helpers/core';
import useProductOptions from '../../../inventory/settings/productsCatalog/useProductOptions';
import { withSelectedOption } from '../../../inventory/settings/productsCatalog/pagingRules';
import { BASE_PATH, ENTITY_UI, MAX_GROUPS_PER_ITEM, TABS, buildPayload, canMove, moveRow, initialForm, mapToForm, toggleId, unitChoices, validateForm } from './restaurantSettingsRules';

// Ajustes del restaurante (SPEC ERP-CRM-22, entrega 1): una sola pantalla con una pestaña por catálogo. Validación por campo con las mismas reglas del back:
// un formulario inválido se marca y NO llama al back. Eliminar es una baja lógica con bloqueo por uso (el back rechaza con su mensaje real).
export const useRestaurantSettings = ({ setLoading }) => {
  const [tab, setTab] = useState(TABS[0]);
  const [lists, setLists] = useState({});
  const [form, setForm] = useState(initialForm(TABS[0]));
  const [open, setOpen] = useState(false);
  const [sendForm, setSendForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [units, setUnits] = useState([]);
  const products = useProductOptions();
  const errors = useMemo(() => validateForm(tab, form), [tab, form]);

  const loadList = useCallback((entity) => {
    request.GET(`${BASE_PATH}/${entity}`, (res) => setLists((prev) => ({ ...prev, [entity]: Array.isArray(res?.data) ? res.data : [] })), () => {});
  }, []);

  const loadAll = useCallback(() => TABS.forEach(loadList), [loadList]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const loadUnits = (productCode) => {
    if (!productCode) { setUnits([]); return; }
    request.GET(buildUrl('inventory/settings/productsDistributions', { productCode }), (res) => {
      const next = unitChoices(res?.data);
      setUnits(next);
      setForm((f) => (f.productCode === productCode && !next.some((u) => u.id === Number(f.unitId)) ? { ...f, unitId: next.length === 1 ? next[0].id : '' } : f));
    }, () => setUnits([]));
  };

  const changeTab = (next) => {
    setTab(next);
    setForm(initialForm(next));
    setSendForm(false);
    setOpen(false);
    setUnits([]);
  };

  const openNew = () => { setForm(initialForm(tab)); setSendForm(false); setUnits([]); setOpen(true); };

  const openEdit = (row) => {
    const next = mapToForm(tab, row);
    setForm(next);
    setSendForm(false);
    setOpen(true);
    if (tab === 'items') loadUnits(next.productCode);
  };

  const onChange = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    if (tab === 'items' && name === 'productCode') { setForm((f) => ({ ...f, productCode: value, unitId: '' })); loadUnits(value); }
  };

  const onToggleGroup = (groupId) => setForm((f) => {
    const next = toggleId(f.groupIds || [], groupId);
    return next.length > MAX_GROUPS_PER_ITEM ? f : { ...f, groupIds: next };
  });

  const finish = () => { setLoading(false); setOpen(false); setForm(initialForm(tab)); loadAll(); products.reload(); };

  const save = () => {
    setSendForm(true);
    if (Object.keys(errors).length > 0) return;
    const entity = tab;
    const payload = buildPayload(entity, form);
    setLoading(true);
    const afterSave = (res) => {
      if (entity !== 'items') { finish(); return; }
      const itemId = res?.data?.id || form.id;
      request.PUT(`${BASE_PATH}/items/${itemId}/groups`, { groupIds: form.groupIds || [] }, finish, () => { setLoading(false); loadAll(); }, false);
    };
    if (form.id > 0) request.PUT(`${BASE_PATH}/${entity}/${form.id}`, payload, afterSave, () => setLoading(false));
    else request.POST(`${BASE_PATH}/${entity}`, payload, afterSave, () => setLoading(false));
  };

  // Orden desde la tabla: sube o baja una fila dentro de su grupo y guarda el orden completo (el back asigna 1..N). Sin cambio posible no hace nada.
  const move = (row, direction) => {
    const ids = moveRow(tab, lists[tab] || [], row.id, direction);
    if (!ids) return;
    setLoading(true);
    request.PUT(`${BASE_PATH}/${tab}/order`, { ids }, () => { setLoading(false); loadList(tab); }, () => { setLoading(false); loadList(tab); }, false);
  };
  const isMovable = (row, direction) => canMove(tab, lists[tab] || [], row.id, direction);

  const askDelete = (row) => setDeleteTarget(row);

  const confirmDelete = () => {
    const row = deleteTarget;
    setDeleteTarget(null);
    if (!row) return;
    setLoading(true);
    request.DELETE(`${BASE_PATH}/${tab}/${row.id}`, () => { setLoading(false); loadList(tab); loadAll(); }, () => setLoading(false));
  };

  const productOptions = withSelectedOption(products.options, form.productCode, []);

  return {
    tab, changeTab, lists, rows: lists[tab] || [], fields: ENTITY_UI[tab].fields, columns: ENTITY_UI[tab].columns,
    form, errors, sendForm, open, setOpen, openNew, openEdit, onChange, onToggleGroup, save, move, isMovable,
    deleteTarget, askDelete, cancelDelete: () => setDeleteTarget(null), confirmDelete,
    units, productOptions, onProductSearch: products.onInputChange
  };
};

export default useRestaurantSettings;
