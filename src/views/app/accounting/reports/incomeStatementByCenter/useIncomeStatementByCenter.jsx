import { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { formatNumber } from '@Helpers/Utils';
import DateHelper from '@Helpers/DateHelper';
import { useForm, useExportExcel, useReportPdfPreview } from '@Hooks';
import { request, buildUrl } from '@Helpers/core';
import { NotificationManager } from '@Components/common/react-notifications';
import { useCostCenterSettings } from '@Components/costCenter/useCostCenterSettings';
import { BASE_PATH, buildQuery, normalizeReport, validateFilter } from './incomeStatementByCenterRules';

// Estado de Resultado por Centro de Costo (reporte APARTE del Estado de Resultado, SPEC ERP-CRM-14, entrega E2): una columna por centro de la dimensión elegida, más "Sin centro" y el total. El back arma
// todo; aquí solo se pide, se muestra, se imprime (PDF completo o solo resumen, con vista previa en el visor) y se exporta a Excel.
export const useIncomeStatementByCenter = ({ setLoading }) => {
  const intl = useIntl();
  const { fnExport } = useExportExcel(setLoading);
  const { dimensions } = useCostCenterSettings();
  // El PDF se muestra en el visor antes de descargar (regla de impresiones del proyecto); el Excel baja directo.
  const { previewReport, propsToModalViewPdf } = useReportPdfPreview({ setBusy: setLoading, errorId: 'msg.print.error', title: 'modal.viewDocument.incomeStatementByCenter' });
  const today = DateHelper.now();
  const { formState, onInputChange } = useForm({
    dateStart: DateHelper.format(DateHelper.startOf(today, 'month')),
    dateEnd: DateHelper.format(today),
    level: 0,
    summaryOnly: false,
    dimensionId: 0
  });
  const { dateStart, dateEnd, level, summaryOnly, dimensionId } = formState;

  const [levels, setLevels] = useState([]);
  const [report, setReport] = useState(normalizeReport(undefined));

  useEffect(() => {
    request.GET(`${BASE_PATH}/levels`, (resp) => {
      const list = Array.isArray(resp.data) ? resp.data : [];
      setLevels(list);
      // Por defecto el nivel más detallado que permite la estructura (el último).
      if (list.length) onInputChange({ target: { name: 'level', value: list[list.length - 1].value } });
    }, () => { });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isValid = () => {
    const error = validateFilter({ dateStart, dateEnd, level, dimensionId });
    if (error) NotificationManager.warning(intl.formatMessage({ id: error }), '', 4000, null, null, '');
    return !error;
  };

  const fnSearch = () => {
    if (!isValid()) return;
    setLoading(true);
    request.GET(buildUrl(`${BASE_PATH}/report`, buildQuery({ dateStart, dateEnd, level, dimensionId })), (resp) => {
      setReport(normalizeReport(resp.data));
      setLoading(false);
    }, () => { setLoading(false); });
  };

  const fnPrint = () => {
    if (!isValid()) return;
    previewReport(`${BASE_PATH}/exportPDF`, { ...buildQuery({ dateStart, dateEnd, level, dimensionId }), summaryOnly }, 'POST');
  };

  const fnExportXlsx = () => {
    if (!isValid()) return;
    fnExport(`${BASE_PATH}/exportXLSX`, buildQuery({ dateStart, dateEnd, level, dimensionId }), 'EstadoDeResultadoPorCentro.xlsx');
  };

  const t = (id) => intl.formatMessage({ id });
  const propsToHeader = { dateStart, dateEnd, level, levels, summaryOnly, dimensionId, dimensions, onInputChange, fnSearch, fnPrint, fnExportXlsx };
  return { report, propsToHeader, propsToModalViewPdf, formatNumber, t };
};
