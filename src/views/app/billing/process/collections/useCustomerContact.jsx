import { useState } from 'react';
import { request } from '@Helpers/core';
import { BASE_PATH, buildContactPayload, emptyContact, formFromContact, validateContact } from './collectionRules';

// Contacto del cliente dentro de Cobranza: lectura (resumen del modal de gestión) y edición (modal propio). Solo cambia datos de contacto.
export const useCustomerContact = ({ setLoading, onSaved }) => {
  const [info, setInfo] = useState(null); // { id, name, dni, sellerName, ...contacto } del cliente cargado
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(emptyContact());
  const [sendForm, setSendForm] = useState(false);

  const load = (customerId, { edit = false } = {}) => {
    setInfo(null);
    request.GET(`${BASE_PATH}/customers/${customerId}/contact`, (resp) => {
      const data = resp?.data || null;
      setInfo(data);
      if (edit && data) { setForm(formFromContact(data)); setSendForm(false); setEditing(true); }
    }, () => {});
  };
  const clear = () => { setInfo(null); setEditing(false); };
  const openEdit = () => { if (info) { setForm(formFromContact(info)); setSendForm(false); setEditing(true); } };
  const closeEdit = () => setEditing(false);
  const onChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const errors = sendForm ? validateContact(form) : {};

  const save = () => {
    setSendForm(true);
    if (!info || Object.keys(validateContact(form)).length > 0) return;
    const payload = buildContactPayload(form, info);
    if (Object.keys(payload).length === 0) { setEditing(false); return; }
    setLoading(true);
    request.PUT(`${BASE_PATH}/customers/${info.id}/contact`, payload, (resp) => {
      setInfo(resp?.data || info);
      setEditing(false);
      setLoading(false);
      if (onSaved) onSaved();
    }, () => setLoading(false));
  };

  return { info, editing, form, errors, load, clear, openEdit, closeEdit, onChange, save };
};
