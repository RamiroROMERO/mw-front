import { useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { formatNumber } from '@Helpers/Utils';
import DateHelper from '@Helpers/DateHelper';
import { useForm, useReportPdfPreview } from '@Hooks';
import { request, notifyError } from '@Helpers/core';
import { NotificationManager } from '@Components/common/react-notifications';
import { TYPES, GROUPS, COLUMNS, validateRange, buildRequest, formatCell, kpiType } from './managementReportRules';

// SPEC v2-194-sr: cinco reportes de gerencia (indicadores, ocupación, egresos y estancia, ingresos y aseguradoras con cartera). El back arma el JSON, el PDF y el Excel con las mismas filas;
// aquí solo se pide, se muestra, se imprime (con vista previa en el visor) y se exporta (descarga directa).
export const useManagementReport = ({ setLoading }) => {
  // Un solo useIntl arriba: IntlMessages es un hook y no puede llamarse dentro de condiciones ni de useMemo.
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const today = DateHelper.format(DateHelper.now());
  const { previewReport, propsToModalViewPdf } = useReportPdfPreview({ setBusy: setLoading, errorId: 'page.managementReport.msg.exportError', title: 'modal.viewDocument.managementReport' });

  const { formState, onInputChange } = useForm({
    type: 'kpis',
    groupBy: 'area',
    dateStart: DateHelper.format(DateHelper.startOf(DateHelper.now(), 'month')),
    dateEnd: today
  });
  const { type, groupBy, dateStart, dateEnd } = formState;

  const [rows, setRows] = useState([]);
  const [totals, setTotals] = useState({});
  const [warnings, setWarnings] = useState([]);
  const [error, setError] = useState('');

  const typeOptions = TYPES.map((id) => ({ id, label: `page.managementReport.type.${id}` }));
  const groupOptions = GROUPS.map((id) => ({ id, name: t(`page.managementReport.group.${id}`) }));

  const fmt = (value, decimals) => formatNumber(value, '', decimals);
  const columns = useMemo(() => COLUMNS[type].map((col) => ({ ...col, text: t(col.label) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [type, intl]);

  // Texto de cada celda; en Indicadores el formato lo decide la unidad de la fila.
  const cellText = (row, col) => {
    const kind = type === 'kpis' && ['current', 'previous'].includes(col.key) ? kpiType(row.unit) : col.type;
    return formatCell(row[col.key], kind, fmt);
  };

  const validate = () => {
    const invalid = validateRange({ dateStart, dateEnd }, today);
    setError(invalid);
    if (invalid) NotificationManager.warning(t(invalid), '', 4000, null, null, '');
    return !invalid;
  };

  const fnSearch = (nextType = type, nextGroup = groupBy) => {
    if (!validate()) return;
    const { url, params } = buildRequest({ type: nextType, dateStart, dateEnd, groupBy: nextGroup });
    setLoading(true);
    request.GET(`${url}?${new URLSearchParams(params).toString()}`, (resp) => {
      setRows(resp.data?.rows || []);
      setTotals(resp.data?.totals || {});
      setWarnings(resp.data?.warnings || []);
      setLoading(false);
    }, () => { setLoading(false); });
  };

  // El PDF se ve en el visor antes de imprimir o descargar; el Excel baja directo.
  const fnPrint = () => {
    if (!validate()) return;
    const { url, params } = buildRequest({ type, dateStart, dateEnd, groupBy }, 'pdf');
    previewReport(url, params);
  };

  const fnExportExcel = () => {
    if (!validate()) return;
    const { url, params } = buildRequest({ type, dateStart, dateEnd, groupBy }, 'xlsx');
    setLoading(true);
    request.GETPdf(url, params, `${type}.xlsx`, (err) => {
      setLoading(false);
      notifyError(err, 'page.managementReport.msg.exportError');
    }, 'GET', () => setLoading(false));
  };

  const onTypeChange = (event) => {
    onInputChange(event);
    setRows([]);
    setTotals({});
    setWarnings([]);
    fnSearch(event.target.value);
  };

  const onGroupChange = (event) => {
    onInputChange(event);
    fnSearch(type, event.target.value);
  };

  useEffect(() => {
    fnSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const propsToHeader = {
    type, typeOptions, groupBy, groupOptions, dateStart, dateEnd, today, error,
    onInputChange, onTypeChange, onGroupChange, fnSearch: () => fnSearch(), fnPrint, fnExportExcel
  };

  return { columns, rows, totals, warnings, cellText, propsToHeader, propsToModalViewPdf, t };
};
