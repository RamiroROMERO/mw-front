import { useCallback, useEffect, useState } from 'react';
import { request, notifyError } from '@Helpers/core';
import notification from '@Containers/ui/Notifications';
import { canShowPanel, DEFAULT_SETTINGS, normalizeList, normalizeSettings, validateFile } from './attachmentRules';

export const ATTACHMENTS_PATH = 'admin/attachments';

// La configuración de Drive es de la instalación: se pide una sola vez por sesión de la página y se comparte entre todos los paneles.
let settingsPromise = null;
const loadSettings = () => {
  if (!settingsPromise) {
    settingsPromise = new Promise((resolve) => {
      request.GET(`${ATTACHMENTS_PATH}/settings`, (res) => resolve(normalizeSettings(res?.data)), () => { settingsPromise = null; resolve(DEFAULT_SETTINGS); });
    });
  }
  return settingsPromise;
};

// Adjuntos de UN documento (SPEC ERP-CRM-19). El servidor decide permisos y reglas; aquí solo se pide y se refresca. `documentId` en 0 = documento sin guardar (no consulta).
export const useAttachments = ({ documentType, documentId, refreshKey = 0 }) => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    loadSettings().then((value) => { if (alive) setSettings(value); });
    return () => { alive = false; };
  }, []);

  const visible = canShowPanel({ settings, documentId });

  const refresh = useCallback(() => {
    if (!visible) { setRows([]); return undefined; }
    let alive = true;
    request.GET(`${ATTACHMENTS_PATH}?documentType=${encodeURIComponent(documentType)}&documentId=${Number(documentId)}`, (res) => { if (alive) setRows(normalizeList(res?.data)); }, () => { if (alive) setRows([]); });
    return () => { alive = false; };
  }, [visible, documentType, documentId]);

  // `refreshKey` cambia cuando la pantalla guardó el documento: se vuelve a pedir la lista.
  useEffect(() => refresh(), [refresh, refreshKey]);

  // Devuelve { id, values } si el archivo no se envía (problema local) o null si se envió.
  const fnUpload = (file) => {
    const invalid = validateFile(file, settings, rows.length);
    if (invalid) return invalid;
    setBusy(true);
    request.uploadFile(ATTACHMENTS_PATH, { documentType, documentId: Number(documentId) }, file, () => {
      setBusy(false);
      notification('success', 'attachments.msg.uploaded', 'alert.success.title');
      refresh();
    }, (err) => {
      setBusy(false);
      notifyError(err, 'attachments.msg.uploadError');
    }, false);
    return null;
  };

  const fnDownload = (row) => request.GETPdf(`${ATTACHMENTS_PATH}/${row.id}/download`, undefined, row.name, (err) => notifyError(err, 'attachments.msg.downloadError'), 'GET');

  const fnDelete = (row) => {
    setBusy(true);
    request.DELETE(`${ATTACHMENTS_PATH}/${row.id}`, () => { setBusy(false); refresh(); }, () => setBusy(false), true);
  };

  return { settings, rows, busy, visible, fnUpload, fnDownload, fnDelete };
};
