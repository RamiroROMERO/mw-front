import { useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { useForm, useReportPdfPreview } from '@Hooks';
import { buildReportRequest, normalizeReport, typeOf, validateReport } from './projectReportRules';

// Reportes de proyectos (SPEC v2-177-sr parte D): una lectura `GET projects/reports/projectReports/:type`; el PDF se ve en el visor antes de descargar y el Excel baja directo. Un filtro
// inválido se marca y NO llama al back. `GET` y `GETPdf` no notifican por sí mismos: el error se avisa aquí con `notifyError`.
export const useProjectReports = ({ setLoading }) => {
  const intl = useIntl();
  const { formState, onInputChange } = useForm({ typeId: 'statement', projectId: 0, dateStart: '', dateEnd: '' });
  const { typeId } = formState;
  const [projects, setProjects] = useState([]);
  const [report, setReport] = useState(normalizeReport());
  const [sendForm, setSendForm] = useState(false);
  const { previewReport, propsToModalViewPdf } = useReportPdfPreview({ setBusy: setLoading, errorId: 'page.projectReports.msg.error', title: 'modal.viewDocument.report' });

  const errors = useMemo(() => validateReport(typeId, formState), [typeId, formState]);
  const def = typeOf(typeId);

  useEffect(() => {
    request.GET('accounting/process/projects/getSL?all=1', (resp) => setProjects((Array.isArray(resp.data) ? resp.data : []).map((p) => ({ value: Number(p.id), label: p.name }))), () => { });
  }, []);

  const valid = () => { setSendForm(true); return Object.keys(errors).length === 0; };

  const fnSearch = () => {
    if (!valid()) return;
    const { url, params } = buildReportRequest(typeId, formState);
    setLoading(true);
    request.GET(buildUrl(url, params), (resp) => { setReport(normalizeReport(resp.data)); setLoading(false); }, (err) => { setLoading(false); notifyError(err, 'page.projectReports.msg.error'); });
  };

  const fnPdf = () => {
    if (!valid()) return;
    const { url, params } = buildReportRequest(typeId, formState, 'pdf');
    previewReport(url, params);
  };

  const fnExcel = () => {
    if (!valid()) return;
    const { url, params, fileName } = buildReportRequest(typeId, formState, 'xlsx');
    setLoading(true);
    request.GETPdf(url, params, fileName, (err) => { setLoading(false); notifyError(err, 'page.projectReports.msg.error'); }, 'GET', () => setLoading(false));
  };

  const onTypeChange = (e) => { onInputChange(e); setReport(normalizeReport()); setSendForm(false); };

  return { formState, onInputChange, onTypeChange, errors: sendForm ? errors : {}, def, projects, report, fnSearch, fnPdf, fnExcel, propsToModalViewPdf, t: (id) => intl.formatMessage({ id }) };
};
