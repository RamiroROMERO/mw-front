import DateHelper from '@Helpers/DateHelper';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { useForm, usePdfPreview } from '@Hooks'
import { useEffect, useMemo, useState } from 'react';
import { validInt } from '@Helpers/Utils';
import createNotification from '@Containers/ui/Notifications';
import { printOptions } from './requisitionPrintRules';
import useEmployeeOptions from './useEmployeeOptions';
import {
  REQUISITION_DOCUMENT, DEFAULT_APPLY_TO, buildRequisitionPayload, canOpenAddMany, detailsFromApi, lineFromProduct, lineFromSelection, mergeLine, replaceLine,
  requisitionState, validateRequisition, warningTexts
} from './requisitionRules';
import { withAccountCodes } from '../transactions/shared/accountByApplyTo';
import { useDocumentCostCenters } from '@Components/costCenter/useDocumentCostCenters';
import { isResultApplyTo } from '@Components/costCenter/costCenterRules';

const REQUISITIONS_URL = 'inventory/process/requisitions';
// { campo: id } -> { campoValid: id } (la forma que consumen los componentes).
const toFormValidation = (errors = {}) => Object.fromEntries(Object.entries(errors).map(([field, id]) => [`${field}Valid`, id]));
const toOption = (item) => ({
  label: item.name, value: item.id, invCtaCode: item.invCtaCode, costCtaCode: item.costCtaCode, expenseCtaCode: item.expenseCtaCode
});

export const useRequisitions = ({ setLoading, requisitionDetail, setRequisitionDetail, onResetFormDeta = () => { } }) => {
  const [listDocuments, setListDocuments] = useState([]);
  const [listStores, setListStores] = useState([]);
  const [listDestinations, setListDestinations] = useState([]);
  const [listProjects, setListProjects] = useState([]);
  const [listAccounts, setListAccounts] = useState([]);
  const [rrhhActive, setRrhhActive] = useState(false);
  const [sendForm, setSendForm] = useState(false);
  const [openModalViewRequisitions, setOpenModalViewRequisitions] = useState(false);
  const [openMsgDeleteDocument, setOpenMsgDeleteDocument] = useState(false);
  const [openModalVoid, setOpenModalVoid] = useState(false);
  const [openMsgProcess, setOpenMsgProcess] = useState(false);
  const [openModalAddMany, setOpenModalAddMany] = useState(false);
  const userData = JSON.parse(localStorage.getItem('mw_current_user'));
  const { employees, onEmployeeSearch } = useEmployeeOptions(rrhhActive);

  const validRequisitions = {
    documentCode: [(val) => val !== "", "msg.required.select.typeDocument"],
    sourceStoreId: [(val) => validInt(val) > 0, "msg.required.select.warehouse"],
    assignStoreId: [(val) => validInt(val) > 0, "msg.required.select.destinationId"]
  }

  const { formState, formValidation: baseValidation, onInputChange, onResetForm, onBulkForm } = useForm({
    id: 0,
    documentId: 0,
    documentCode: REQUISITION_DOCUMENT,
    date: DateHelper.format(new Date()),
    physicalNumber: 0,
    sourceStoreId: 0,
    assignStoreId: 0,
    workOrderId: 0,
    rubroId: 0,
    notes: '',
    senderName: '',
    receiverName: '',
    userId: userData ? userData.id : 0,
    applyTo: DEFAULT_APPLY_TO,
    pdaNumber: 0,
    isApplied: false,
    originCtaCode: '',
    assignCtaCode: '',
    status: true
  }, validRequisitions);

  const { id, applyTo, pdaNumber, isApplied, sourceStoreId, assignStoreId, status } = formState;
  // SPEC ERP-CRM-14 (entrega C): centro de costo del documento cuando va a una cuenta de resultados.
  const costCenters = useDocumentCostCenters();
  const centersRequired = isResultApplyTo(applyTo);

  // Mismas reglas del DTO del back ("Aplicar a" obligatorio, fecha no futura, máximos): los errores de campo se muestran junto al
  // campo y, si hay alguno, no se llama al back.
  const fieldErrors = useMemo(() => validateRequisition(formState, requisitionDetail), [formState, requisitionDetail]);
  const formValidation = useMemo(() => ({ ...baseValidation, ...toFormValidation(fieldErrors) }), [baseValidation, fieldErrors]);

  const state = requisitionState({ id, isApplied, pdaNumber, status });
  const isProcessed = state.applied;
  const isVoided = state.voided;
  const isSaved = state.saved;
  const disabled = state.locked;

  const fnNewDocument = () => {
    onResetForm();
    costCenters.reset();
    onResetFormDeta();
    setSendForm(false);
    setRequisitionDetail([]);
  }

  const fnSearchDocument = () => {
    setOpenModalViewRequisitions(true);
  }

  // Cabecera y detalle (con el empleado de cada línea) en una sola lectura.
  const fnGetDataDetail = (idReq) => {
    setLoading(true);
    request.GET(`${REQUISITIONS_URL}/${idReq}`, (resp) => {
      const { details, ...header } = resp.data;
      onBulkForm(withAccountCodes(header));
      costCenters.load(header.costCenters);
      setRequisitionDetail(detailsFromApi(details));
      setLoading(false);
    }, () => {
      setLoading(false);
    });
  }

  // Un solo POST o PUT con la cabecera y el detalle: el back calcula costo, total y cuentas, asigna el correlativo y guarda todo
  // en una transacción. Tras guardar se muestran los avisos de existencia (el documento queda guardado igual).
  const fnSaveDocument = () => {
    setSendForm(true);
    if (Object.keys(fieldErrors).length > 0) {
      if (fieldErrors.details) createNotification('warning', fieldErrors.details, 'alert.warning.title');
      return;
    }

    // Antes de guardar: si el documento va a costo o gasto y falta algún centro, se avisa cuál (el back valida igual al contabilizar).
    if (costCenters.warnMissingIf(centersRequired)) return;
    const payload = { ...buildRequisitionPayload(formState, requisitionDetail, { withEmployees: rrhhActive }), costCenters: costCenters.payloadIf(centersRequired) };
    const names = new Map(requisitionDetail.map((item) => [item.productCode, item.nameProduct]));

    const onSaved = (resp) => {
      const saved = resp.data;
      onBulkForm({ id: saved.id, documentId: saved.documentId });
      // El back guarda el detalle en el mismo orden: el nombre del empleado de cada línea se conserva por posición.
      const employeeNames = requisitionDetail.map((item) => item.employeeName || '');
      setRequisitionDetail(detailsFromApi(saved.details).map((item, index) => ({
        ...item, nameProduct: names.get(item.productCode) || '', employeeName: item.employeeId > 0 ? employeeNames[index] : ''
      })));
      setSendForm(false);
      warningTexts(saved.warnings).forEach((text) => createNotification('warning', 'alert.warning.title', { text }));
      setLoading(false);
    };
    const onError = () => setLoading(false);

    setLoading(true);
    if (id === 0) request.POST(REQUISITIONS_URL, payload, onSaved, onError);
    else request.PUT(`${REQUISITIONS_URL}/${id}`, payload, onSaved, onError);
  }

  // Imprime lo guardado por GET; sin documento guardado avisa "guarde primero" y no llama al back.
  // Regla de impresiones del proyecto: el PDF se ve en pantalla antes de descargarlo (el back lo arma en memoria y lo envía en línea).
  const { previewPdf, propsToModalViewPdf } = usePdfPreview({ setLoading, title: 'modal.viewDocument.inventoryMovement' });
  const fnPrintDocument = () => { const { path, suffix } = printOptions(id); previewPdf({ path, id, suffix, valueTitle: `${formState.documentCode}-${formState.documentId}` }); };

  // Eliminación física: solo antes de Contabilizar. Una vez aplicado se usa Anular.
  const fnDeleteDocument = () => {
    if (id > 0 && !disabled) {
      setOpenMsgDeleteDocument(true);
    }
  }

  const fnOkDeleteDocument = () => {
    setOpenMsgDeleteDocument(false);
    setLoading(true);
    request.DELETE(`${REQUISITIONS_URL}/${id}`, () => {
      onResetForm();
      onResetFormDeta();
      setRequisitionDetail([]);
      setLoading(false);
    }, () => {
      setLoading(false);
    });
  }

  // "Agregar varios" (modal compartido): suma la cantidad si el producto (con el mismo empleado) ya está en el detalle.
  const fnOpenAddMany = () => {
    // Antes de agregar líneas: si el documento va a costo o gasto y falta algún centro de costo, se avisa cuál (así no se repite el trabajo al guardar).
    if (costCenters.warnMissingIf(centersRequired)) return;
    if (!canOpenAddMany({ sourceStoreId, assignStoreId, disabled })) {
      createNotification('warning', 'page.transfersToStores.msg.addManyRequires', 'alert.warning.title');
      return;
    }
    setOpenModalAddMany(true);
  }

  // Agregar producto (como Compras y Órdenes de compra): botón -> buscador -> modal de cantidad (con empleado si RRHH está activo). La misma modal edita una línea.
  const [openModalSearch, setOpenModalSearch] = useState(false);
  const [openModalLine, setOpenModalLine] = useState(false);
  const [lineItem, setLineItem] = useState(null);
  const [editingLine, setEditingLine] = useState(null);

  const fnOpenSearch = () => {
    // Antes de agregar líneas: si el documento va a costo o gasto y falta algún centro de costo, se avisa cuál (así no se repite el trabajo al guardar).
    if (costCenters.warnMissingIf(centersRequired)) return;
    if (!canOpenAddMany({ sourceStoreId, assignStoreId, disabled })) {
      createNotification('warning', 'page.transfersToStores.msg.addManyRequires', 'alert.warning.title');
      return;
    }
    setOpenModalSearch(true);
  }

  const fnSelectProduct = (row) => {
    setLineItem({ productCode: row.productCode, nameProduct: row.name, cost: row.cost, stock: row.stock, qty: 1, lotCode: '', expirationDate: '', employeeId: 0, employeeName: '' });
    setEditingLine(null);
    setOpenModalSearch(false);
    setOpenModalLine(true);
  }

  const fnEditLine = (line) => {
    setLineItem(line);
    setEditingLine(line);
    setOpenModalLine(true);
  }

  const fnAcceptLine = (values) => {
    if (editingLine) setRequisitionDetail((current) => replaceLine(current, editingLine, values));
    else setRequisitionDetail((current) => mergeLine(current, lineFromProduct(lineItem, values)));
    setOpenModalLine(false);
  }

  const fnAddManyLine = (product, qty, employee) => {
    if (!(Number(qty) > 0)) {
      createNotification('warning', 'msg.required.input.qty', 'alert.warning.title');
      return false;
    }
    setRequisitionDetail((current) => mergeLine(current, lineFromSelection(product, qty, employee)));
    return true;
  }

  // Recarga el documento guardado (cabecera y detalle) para reflejar su estado real tras contabilizar o anular.
  const fnReloadDocument = (idDoc) => {
    request.GET(`${REQUISITIONS_URL}/${idDoc}`, (resp) => {
      const header = { ...resp.data };
      ['details', 'invStore', 'invAssign', 'documentData'].forEach((key) => { delete header[key]; });
      onBulkForm(header);
      setRequisitionDetail(detailsFromApi(resp.data.details));
      setLoading(false);
    }, () => {
      setLoading(false);
    });
  }

  const fnAskProcess = () => {
    if (!state.canProcess) return;
    setOpenMsgProcess(true);
  }

  // Contabilizar: un solo POST; el back valida existencias, período y cuentas y responde el motivo real de cada rechazo.
  const fnProcessRequisition = () => {
    setOpenMsgProcess(false);
    setLoading(true);
    request.POST(`${REQUISITIONS_URL}/${id}/process`, {}, () => {
      createNotification('success', 'msg.success.processDocument', 'alert.success.title');
      fnReloadDocument(id);
    }, (err) => {
      notifyError(err, 'msg.error.processDocument');
      setLoading(false);
    }, false);
  }

  const fnAskVoid = () => {
    if (!state.canVoid) return;
    setOpenModalVoid(true);
  }

  // Anular: DELETE con el motivo; el documento queda anulado y se muestra como tal (no se limpia el formulario).
  const fnVoidRequisition = (reason) => {
    setLoading(true);
    request.DELETE(buildUrl(`${REQUISITIONS_URL}/${id}/void`, { reason }), () => {
      setOpenModalVoid(false);
      createNotification('success', 'msg.success.voidDocument', 'alert.success.title');
      fnReloadDocument(id);
    }, (err) => {
      notifyError(err, 'msg.delete.record.error');
      setLoading(false);
    }, false);
  }

  useEffect(() => {
    setLoading(true);
    request.GET('admin/documents/getSL?status=1&useInv=1', (resp) => {
      const documents = resp.data.filter((item) => item.code === REQUISITION_DOCUMENT).map((item) => ({
        value: item.code, code: item.code, label: `${item.code} | ${item.name}`
      }));
      setListDocuments(documents);
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    // Origen: almacenes tipo 1. Destino: centros de costo (tipo 2).
    setLoading(true);
    request.GET('inventory/settings/stores/getSL?type=1', (resp) => {
      setListStores(resp.data.map(toOption));
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    request.GET('accounting/process/projects/getSL', (resp) => {
      setListProjects(resp.data.map((item) => ({ value: item.id, label: item.name })));
    }, () => { });

    setLoading(true);
    request.GET('inventory/settings/stores/getSL?type=2', (resp) => {
      setListDestinations(resp.data.map(toOption));
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    setLoading(true);
    request.GET('accounting/settings/accountants/getSL', (resp) => {
      setListAccounts(resp.data.map((item) => ({ label: `${item.cta} - ${item.nombre}`, value: item.cta })));
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    // El selector de empleado por línea solo existe con RRHH activo (mw_setting.rrhh_menu).
    const companyData = JSON.parse(localStorage.getItem('mw_current_company'));
    if (companyData?.id) {
      request.GET(`admin/companyInternalSettings?companyId=${companyData.id}`, (resp) => {
        const [settings] = resp.data;
        setRrhhActive(!!settings?.rrhhMenu);
      }, () => { });
    }
  }, [setLoading]);

  const propsToControlPanel = {
    fnNew: fnNewDocument,
    fnSearch: fnSearchDocument,
    fnSave: !disabled ? fnSaveDocument : null,
    fnPrint: fnPrintDocument,
    fnDelete: !disabled ? fnDeleteDocument : null,
    fnCancel: state.canVoid ? fnAskVoid : null,
    // Contabilizar solo se ofrece en una requisición guardada y sin aplicar ni anular.
    buttonsHome: state.canProcess ? [
      {
        title: "button.count",
        icon: "bi bi-journal-check",
        onClick: fnAskProcess
      }
    ] : [],
    buttonsOptions: [
      {
        title: 'page.transfersToStores.button.addMany',
        icon: 'bi bi-plus-square-dotted',
        onClick: fnOpenAddMany
      }
    ],
    buttonsAdmin: []
  }

  return (
    {
      propsToControlPanel,
      formState,
      onInputChange,
      listDocuments,
      listStores,
      listDestinations,
      listProjects,
      formValidation,
      sendForm,
      setSendForm,
      openModalViewRequisitions,
      setOpenModalViewRequisitions,
      onBulkForm,
      listAccounts,
      fnGetDataDetail,
      openMsgDeleteDocument,
      setOpenMsgDeleteDocument,
      fnOkDeleteDocument,
      disabled,
      isProcessed,
      isVoided,
      isSaved,
      openMsgProcess,
      setOpenMsgProcess,
      fnProcessRequisition,
      openModalVoid,
      setOpenModalVoid,
      fnVoidRequisition,
      openModalAddMany,
      setOpenModalAddMany,
      fnAddManyLine, propsToModalViewPdf,
      openModalSearch,
      setOpenModalSearch,
      openModalLine,
      setOpenModalLine,
      lineItem,
      editingLine,
      fnOpenSearch,
      fnSelectProduct,
      fnEditLine,
      fnAcceptLine,
      employees,
      onEmployeeSearch,
      rrhhActive,
      costCenters,
      centersRequired,
      applyTo
    }
  )
}
