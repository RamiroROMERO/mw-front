import { useCallback, useState } from 'react';
import { request } from '@Helpers/core';
import { REMINDERS_PATH, buildLevelPayload, normalizeDso, normalizePreview, validateLevel } from './reminderRules';

// Recordatorios de cobro por correo y DSO (SPEC v2-205-sr). El back decide quién recibe qué; aquí solo se consulta y se configura.
export const useReminders = ({ setLoading }) => {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState({ enabled: false, ccSeller: false });
  const [levels, setLevels] = useState([]);
  const [preview, setPreview] = useState(normalizePreview(undefined));
  const [log, setLog] = useState([]);
  const [dso, setDso] = useState(normalizeDso(undefined));
  const [editing, setEditing] = useState(null);
  const [sendForm, setSendForm] = useState(false);
  const [lastRun, setLastRun] = useState(null);

  const loadDso = useCallback(() => request.GET(`${REMINDERS_PATH}/dso`, (res) => setDso(normalizeDso(res?.data))), []);
  const loadPreview = useCallback(() => request.GET(`${REMINDERS_PATH}/reminders/preview`, (res) => setPreview(normalizePreview(res?.data))), []);
  const loadLog = useCallback(() => request.GET(`${REMINDERS_PATH}/reminders/log`, (res) => setLog(Array.isArray(res?.data) ? res.data : [])), []);
  const loadConfig = useCallback(() => {
    request.GET(`${REMINDERS_PATH}/reminders/settings`, (res) => setSettings({ enabled: Boolean(res?.data?.enabled), ccSeller: Boolean(res?.data?.ccSeller) }));
    request.GET(`${REMINDERS_PATH}/reminders/levels`, (res) => setLevels(Array.isArray(res?.data) ? res.data : []));
  }, []);

  const openPanel = () => { setOpen(true); setLastRun(null); loadConfig(); loadPreview(); loadLog(); };
  const closePanel = () => { setOpen(false); setEditing(null); };

  const saveSettings = (patch) => {
    setLoading(true);
    request.PUT(`${REMINDERS_PATH}/reminders/settings`, patch, (res) => {
      setSettings({ enabled: Boolean(res?.data?.enabled), ccSeller: Boolean(res?.data?.ccSeller) });
      loadPreview();
      setLoading(false);
    }, () => setLoading(false));
  };

  const editLevel = (lv) => { setSendForm(false); setEditing({ ...lv, minBalance: String(lv.minBalance ?? 0), minDays: String(lv.minDays), repeatDays: String(lv.repeatDays) }); };
  const onEditChange = (e) => setEditing((prev) => ({ ...prev, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const errors = editing && sendForm ? validateLevel(editing) : {};
  const saveLevel = () => {
    setSendForm(true);
    if (Object.keys(validateLevel(editing)).length > 0) return;
    setLoading(true);
    request.PUT(`${REMINDERS_PATH}/reminders/levels/${editing.level}`, buildLevelPayload(editing), () => {
      setEditing(null);
      loadConfig();
      loadPreview();
      setLoading(false);
    }, () => setLoading(false));
  };

  const toggleOptOut = (row) => {
    setLoading(true);
    request.PUT(`${REMINDERS_PATH}/customers/${row.customerId}/emailOptOut`, { optOut: !row.optOut }, () => { loadPreview(); setLoading(false); }, () => setLoading(false));
  };

  const runNow = () => {
    setLoading(true);
    request.POST(`${REMINDERS_PATH}/reminders/run`, {}, (res) => {
      setLastRun(res?.data || null);
      loadPreview();
      loadLog();
      setLoading(false);
    }, () => setLoading(false));
  };

  return { open, openPanel, closePanel, settings, saveSettings, levels, editing, editLevel, setEditing, onEditChange, errors, saveLevel, preview, log, dso, loadDso, toggleOptOut, runNow, lastRun, loadLog };
};
