import { useEffect, useMemo, useState } from 'react';
import { useForm } from '@Hooks';
import { request } from '@Helpers/core';
import { INITIAL_RUBRO_FORM, RUBROS_PATH, buildRubroPayload, mapRubroToForm, validateRubro } from './rubroRules';

// Rubros de proyectos (SPEC v2-177-sr parte D). Validación por campo con las reglas del back: un formulario inválido se marca y NO llama al back. "Eliminar" es una baja lógica con
// bloqueo por uso (el back rechaza con su mensaje real si un presupuesto o documento lo usa); "Activo" saca el rubro de los combos sin eliminarlo.
export const useRubros = ({ setLoading }) => {
  const [tableData, setTableData] = useState([]);
  const [sendForm, setSendForm] = useState(false);
  const [openMsgDelete, setOpenMsgDelete] = useState(false);
  const { formState, onInputChange, onResetForm, setBulkForm } = useForm({ ...INITIAL_RUBRO_FORM });
  const isNew = !(Number(formState.id) > 0);
  const errors = useMemo(() => validateRubro(formState, { isNew }), [formState, isNew]);

  const fnClear = () => { setSendForm(false); onResetForm(); };

  const fnLoad = () => {
    setLoading(true);
    request.GET(RUBROS_PATH, (resp) => { setTableData(Array.isArray(resp.data) ? resp.data : []); setLoading(false); }, () => setLoading(false));
  };

  const fnEdit = (item) => { setSendForm(false); setBulkForm(mapRubroToForm(item)); };

  const fnAskDelete = (item) => { setBulkForm(mapRubroToForm(item)); setOpenMsgDelete(true); };

  const fnDelete = () => {
    setOpenMsgDelete(false);
    if (isNew) return;
    setLoading(true);
    request.DELETE(`${RUBROS_PATH}/${formState.id}`, () => { fnClear(); fnLoad(); }, () => { fnClear(); setLoading(false); });
  };

  const fnSave = () => {
    setSendForm(true);
    if (Object.keys(errors).length > 0) return;
    const data = buildRubroPayload(formState, { isNew });
    setLoading(true);
    const done = () => { fnClear(); fnLoad(); };
    if (isNew) request.POST(RUBROS_PATH, data, done, () => setLoading(false));
    else request.PUT(`${RUBROS_PATH}/${formState.id}`, data, done, () => setLoading(false));
  };

  useEffect(() => { fnLoad(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    formState, errors, sendForm, isNew, onInputChange, fnClear, fnSave, fnEdit, fnAskDelete, tableData,
    propsToMsgDelete: { open: openMsgDelete, setOpen: setOpenMsgDelete, fnOnOk: fnDelete, title: 'alert.question.title' }
  };
};
