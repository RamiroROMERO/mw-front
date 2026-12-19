import { useEffect, useState } from 'react';
import { request, buildUrl } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import { VARIANCE_PATH, validateConfig, validateJustification, buildConfigPayload, buildJustifyPayload, configToForm, userOptions } from './budgetVarianceRules';

// Justificación de variaciones (SPEC v2-214-sr): lista de variaciones en contra de los meses cerrados, justificación por fila y umbral/responsable de la versión.
export const useBudgetVariance = ({ versionId, setLoading }) => {
  const [review, setReview] = useState(null);
  const [users, setUsers] = useState([]);
  const [config, setConfig] = useState(null); // { form, errors }
  const [justifying, setJustifying] = useState(null); // { item, text, error }

  const load = () => {
    setLoading(true);
    request.GET(buildUrl(VARIANCE_PATH, { versionId }), (resp) => {
      setLoading(false);
      setReview(resp?.data || null);
    }, () => setLoading(false));
  };

  useEffect(() => {
    load();
    request.GET('admin/users/getSL', (resp) => setUsers(userOptions(resp?.data)), () => { });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [versionId]);

  const openJustify = (item) => setJustifying({ item, text: item.justification || '', error: '' });
  const changeText = (text) => setJustifying((prev) => ({ ...prev, text, error: '' }));
  const saveJustify = () => {
    const error = validateJustification(justifying.text);
    if (error) { setJustifying({ ...justifying, error }); createNotification('warning', error, 'alert.warning.title'); return; }
    setLoading(true);
    request.POST(`${VARIANCE_PATH}/${versionId}/justify`, buildJustifyPayload(justifying.item, justifying.text), () => {
      setLoading(false);
      setJustifying(null);
      load();
    }, () => setLoading(false));
  };

  const openConfig = () => setConfig({ form: configToForm(review?.config), errors: {} });
  const changeConfig = (name, value) => setConfig((prev) => ({ ...prev, form: { ...prev.form, [name]: value }, errors: {} }));
  const saveConfig = () => {
    const errors = validateConfig(config.form);
    if (Object.keys(errors).length > 0) { setConfig({ ...config, errors }); createNotification('warning', Object.values(errors)[0], 'alert.warning.title'); return; }
    setLoading(true);
    request.PUT(`${VARIANCE_PATH}/${versionId}/config`, buildConfigPayload(config.form), () => {
      setLoading(false);
      setConfig(null);
      load();
    }, () => setLoading(false));
  };

  return { review, users, config, setConfig, openConfig, changeConfig, saveConfig, justifying, setJustifying, openJustify, changeText, saveJustify };
};
