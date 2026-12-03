import { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { request, notifyError } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import {
  BASE_PATH, EMPTY_FORM, validateDimension, validateCenter, dimensionBody, centerBody, normalizeDimensions, normalizeDetail
} from './costCenterCatalogRules';

// Dimensiones y centros de costo (SPEC ERP-CRM-14): lista de dimensiones, la dimensión elegida con sus centros y sus formularios. El back decide (duplicados, código inmutable, baja con uso).
export const useCostCenters = ({ setLoading }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const [dimensions, setDimensions] = useState([]);
  const [detail, setDetail] = useState(null);
  const [dimensionForm, setDimensionForm] = useState(EMPTY_FORM);
  const [centerForm, setCenterForm] = useState(EMPTY_FORM);
  const [sendDimension, setSendDimension] = useState(false);
  const [sendCenter, setSendCenter] = useState(false);
  const [toDelete, setToDelete] = useState(null); // { kind: 'dimension' | 'center', id }
  const [openMsgQuestion, setOpenMsgQuestion] = useState(false);

  const dimensionErrors = validateDimension(dimensionForm);
  const centerErrors = validateCenter(centerForm);

  const fnLoadList = () => {
    setLoading(true);
    request.GET(`${BASE_PATH}/dimensions`, (resp) => { setDimensions(normalizeDimensions(resp)); setLoading(false); }, (err) => { setLoading(false); notifyError(err, 'page.costCenters.msg.loadError'); });
  };

  const fnLoadDetail = (id) => {
    request.GET(`${BASE_PATH}/dimensions/${id}`, (resp) => setDetail(normalizeDetail(resp)), (err) => notifyError(err, 'page.costCenters.msg.loadError'));
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fnLoadList(); }, []);

  const fnSelectDimension = (item) => {
    setCenterForm(EMPTY_FORM);
    setSendCenter(false);
    fnLoadDetail(item.id);
  };

  const fnEditDimension = (item) => { setDimensionForm({ id: item.id, code: item.code, name: item.name, status: item.status }); setSendDimension(false); };
  const fnEditCenter = (item) => { setCenterForm({ id: item.id, code: item.code, name: item.name, status: item.status }); setSendCenter(false); };
  const fnClearDimension = () => { setDimensionForm(EMPTY_FORM); setSendDimension(false); };
  const fnClearCenter = () => { setCenterForm(EMPTY_FORM); setSendCenter(false); };

  const warn = (errors) => createNotification('warning', Object.values(errors)[0], 'alert.warning.title');

  const fnSaveDimension = () => {
    setSendDimension(true);
    if (Object.keys(dimensionErrors).length) { warn(dimensionErrors); return; }
    setLoading(true);
    const done = () => { fnClearDimension(); fnLoadList(); if (detail && detail.id === dimensionForm.id) fnLoadDetail(detail.id); };
    if (dimensionForm.id > 0) request.PUT(`${BASE_PATH}/dimensions/${dimensionForm.id}`, dimensionBody(dimensionForm), done, () => setLoading(false));
    else request.POST(`${BASE_PATH}/dimensions`, dimensionBody(dimensionForm), done, () => setLoading(false));
  };

  const fnSaveCenter = () => {
    if (!detail) return;
    setSendCenter(true);
    if (Object.keys(centerErrors).length) { warn(centerErrors); return; }
    setLoading(true);
    const done = () => { fnClearCenter(); fnLoadDetail(detail.id); fnLoadList(); };
    if (centerForm.id > 0) request.PUT(`${BASE_PATH}/centers/${centerForm.id}`, centerBody(centerForm), done, () => setLoading(false));
    else request.POST(`${BASE_PATH}/dimensions/${detail.id}/centers`, centerBody(centerForm), done, () => setLoading(false));
  };

  const askDelete = (kind) => (item) => { setToDelete({ kind, id: item.id }); setOpenMsgQuestion(true); };

  const fnDelete = () => {
    setOpenMsgQuestion(false);
    if (!toDelete) return;
    setLoading(true);
    const path = toDelete.kind === 'dimension' ? `${BASE_PATH}/dimensions/${toDelete.id}` : `${BASE_PATH}/centers/${toDelete.id}`;
    request.DELETE(path, () => {
      if (toDelete.kind === 'dimension' && detail && detail.id === toDelete.id) setDetail(null);
      if (toDelete.kind === 'center' && detail) fnLoadDetail(detail.id);
      fnLoadList();
    }, () => setLoading(false));
  };

  const yes = <i className="medium-icon bi bi-check2-square" />;
  const no = <i className="medium-icon bi bi-square" />;
  const flag = (status) => (status ? yes : no);

  const dimensionTable = {
    title: t('page.costCenters.table.dimensions'),
    columns: [
      { text: t('page.costCenters.table.code'), dataField: 'code', headerStyle: { width: '15%' } },
      { text: t('page.costCenters.table.name'), dataField: 'name', headerStyle: { width: '40%' } },
      { text: t('page.costCenters.table.centers'), dataField: 'centers', headerStyle: { width: '20%' }, cell: ({ row }) => `${row.original.activeCenters} / ${row.original.centers}` },
      { text: t('page.costCenters.table.active'), dataField: 'status', headerStyle: { width: '10%' }, cell: ({ row }) => flag(row.original.status) }
    ],
    data: dimensions,
    actions: [
      { color: 'primary', icon: 'list', toolTip: t('page.costCenters.button.centers'), onClick: fnSelectDimension },
      { color: 'warning', icon: 'pencil', toolTip: t('button.edit'), onClick: fnEditDimension },
      { color: 'danger', icon: 'trash', toolTip: t('button.delete'), onClick: askDelete('dimension') }
    ]
  };

  const centerTable = {
    title: t('page.costCenters.table.centersOf', { name: detail ? detail.name : '' }),
    columns: [
      { text: t('page.costCenters.table.code'), dataField: 'code', headerStyle: { width: '20%' } },
      { text: t('page.costCenters.table.name'), dataField: 'name', headerStyle: { width: '55%' } },
      { text: t('page.costCenters.table.active'), dataField: 'status', headerStyle: { width: '10%' }, cell: ({ row }) => flag(row.original.status) }
    ],
    data: detail ? detail.centers : [],
    actions: [
      { color: 'warning', icon: 'pencil', toolTip: t('button.edit'), onClick: fnEditCenter },
      { color: 'danger', icon: 'trash', toolTip: t('button.delete'), onClick: askDelete('center') }
    ]
  };

  return {
    detail, dimensionForm, setDimensionForm, centerForm, setCenterForm, sendDimension, sendCenter, dimensionErrors, centerErrors,
    fnSaveDimension, fnSaveCenter, fnClearDimension, fnClearCenter, dimensionTable, centerTable,
    propsToMsgDelete: { open: openMsgQuestion, setOpen: setOpenMsgQuestion, fnOnOk: fnDelete, title: 'alert.question.title' }
  };
};
