import { useEffect, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { useCostCenterSettings } from "@Components/costCenter/useCostCenterSettings";
import { centerProblem, needsCenters } from "@Components/costCenter/costCenterRules";
import createNotification from "@Containers/ui/Notifications";
import { request, buildUrl, notifyError } from "@Helpers/core";
import { validInt } from "@Helpers/Utils";
import { useForm, usePdfPreview } from "@Hooks"
import {
  buildPayload, emptyForm, formFromTicket, isProcessed, lineFromOrder, lineFromServer, sumTotals, toFormValidation, validateHeader, validateLines
} from "./ticketPurchaseRules";
import { accountAction, caiFormPatch, genCaiAction } from "./ticketCaiRules";
import { printOptions } from "./ticketPrintRules";

const MAX_LINE_ERRORS = 5;
// El combo solo ofrece lo que el back acepta: un registro inactivo (status 0 o false) se omite.
const isActive = (item) => item.status === undefined || item.status === null || (item.status !== false && Number(item.status) !== 0);

export const useTicketPurchase = ({ setLoading, setTicketDetail, ticketDetail, onResetFormDeta, accountingActive }) => {
  const intl = useIntl();

  const [listDocuments, setListDocuments] = useState([]);
  const [approvalVersion, setApprovalVersion] = useState(0);
  const [listProviders, setListProviders] = useState([]);
  const [listPaymentTypes, setListPaymentTypes] = useState([]);
  const [listAccounts, setListAccounts] = useState([]);
  const [listStores, setListStores] = useState([]);
  const [dataOrders, setDataOrders] = useState([]);
  const [sendForm, setSendForm] = useState(false);
  const [openModalViewTicket, setOpenModalViewTickets] = useState(false);
  const [openModalViewOrders, setOpenModalViewOrders] = useState(false);
  const [openMsgAccountDocument, setOpenMsgAccountDocument] = useState(false);
  const [openMsgGenCai, setOpenMsgGenCai] = useState(false);
  const [openMsgCancelDocument, setOpenMsgCancelDocument] = useState(false);
  const [openModalSettings, setOpenModalSettings] = useState(false);
  const [openModalReport, setOpenModalReport] = useState(false);
  const [openModalBulkLoad, setOpenModalBulkLoad] = useState(false);
  const [bulkLoadOptions, setBulkLoadOptions] = useState({ storeId: 0, expenseCtaCode: '', toInventory: false });

  const { formState, onInputChange, onBulkForm } = useForm(emptyForm());

  const { id, providerId, pdaNumber } = formState;
  const processed = isProcessed(formState);

  // Mismas reglas que el back (ticketPurchaseRules.js): errores por campo y sin llamar al back si alguna falla.
  const headerErrors = useMemo(() => validateHeader(formState), [formState]);
  const formValidation = useMemo(() => toFormValidation(headerErrors), [headerErrors]);

  // SPEC ERP-CRM-14 (entrega C): centro de costo de la boleta cuando alguna línea va a una cuenta de resultados.
  const costSettings = useCostCenterSettings();
  const accountTypeOf = (code) => listAccounts.find((a) => a.value === code)?.accountType;
  const centersRequired = ticketDetail.some((line) => Number(line.total) > 0 && needsCenters({ control: costSettings.control, structure: costSettings.dimensions, accountType: accountTypeOf(line.expenseCtaCode) }));

  const fnNewDocument = () => {
    onBulkForm(emptyForm());
    onResetFormDeta();
    setSendForm(false);
    setTicketDetail([]);
  }

  // Buscar: el modal pagina y busca en el servidor (solo las columnas de la lista).
  const fnSearchDocument = () => {
    setOpenModalViewTickets(true);
  }

  const fnViewTicket = (item) => {
    setLoading(true);
    // La boleta completa y su detalle se piden al elegirla.
    request.GET(`inventory/process/ticketPurchase/${item.id}`, (header) => {
      request.GET(`inventory/process/ticketPurchase/${item.id}/detail`, (resp) => {
        const lines = resp.data.map(lineFromServer);
        setTicketDetail(lines);
        onBulkForm(formFromTicket(header.data, lines));
        setSendForm(false);
        setOpenModalViewTickets(false);
        setLoading(false);
      }, () => { setLoading(false); });
    }, () => { setLoading(false); });
  }

  // Un texto por línea con error ("Línea 2: ..."), hasta MAX_LINE_ERRORS, para el aviso de guardado.
  const linesErrorText = (lineErrors) => {
    const rows = lineErrors.slice(0, MAX_LINE_ERRORS).map(({ index, errors }) => intl.formatMessage(
      { id: 'page.ticketPurchase.error.line' },
      { number: index, message: intl.formatMessage({ id: Object.values(errors)[0] }) }
    ));
    if (lineErrors.length > MAX_LINE_ERRORS) rows.push('…');
    return rows.join('\n');
  }

  const fnSaveDocument = () => {
    setSendForm(true);
    if (Object.keys(headerErrors).length > 0) {
      return;
    }

    if (processed) {
      createNotification('error', 'msg.error.ticketPurchase.already.processed', 'alert.error.title');
      return;
    }

    if (!ticketDetail || ticketDetail.length === 0) {
      createNotification('warning', 'msg.required.addProducts', 'alert.warning.title');
      return;
    }

    const lineErrors = validateLines(ticketDetail, { accountingActive });
    if (lineErrors.length > 0) {
      createNotification('warning', { text: linesErrorText(lineErrors) }, 'alert.warning.title');
      return;
    }

    // Antes de guardar: si alguna línea va a una cuenta de resultados y falta algún centro de costo de la boleta, se avisa cuál (el back valida igual al contabilizar).
    if (centersRequired) {
      const issue = centerProblem({ control: costSettings.control, structure: costSettings.dimensions, accountType: 'Gastos', centers: formState.costCenters });
      if (issue) {
        createNotification('warning', { text: intl.formatMessage({ id: 'costCenter.msg.selectDoc' }, issue.values) }, 'alert.warning.title');
        return;
      }
    }

    const built = buildPayload(formState, ticketDetail, { accountingActive });
    const payload = centersRequired ? built : { ...built, costCenters: [] };

    setLoading(true);
    if (validInt(id) === 0) {
      request.POST('inventory/process/ticketPurchase', payload, (resp) => {
        onBulkForm({ id: resp.data.id });
        setSendForm(false);
        setLoading(false);
      }, () => { setLoading(false); });
    } else {
      request.PUT(`inventory/process/ticketPurchase/${id}`, payload, () => {
        setApprovalVersion((value) => value + 1);
        setSendForm(false);
        setLoading(false);
      }, () => { setLoading(false); });
    }
  }

  // Impresión (SPEC v2-40-sr): boleta, proforma y boleta vacía por GET, siempre de lo guardado. Sin boleta guardada avisa "guarde primero"
  // sin llamar al back; un rechazo (la vacía de una boleta ya contabilizada) muestra su mensaje real. Reporte y Exportar: otra spec.
  // El PDF se arma en memoria en el back y se ve en el visor antes de imprimirlo o descargarlo (boleta, proforma o boleta vacía).
  const { previewPdf, propsToModalViewPdf } = usePdfPreview({ setLoading, title: 'modal.viewDocument.ticketPurchase' });
  const TITLES = { ticket: 'modal.viewDocument.ticketPurchase', proforma: 'modal.viewDocument.ticketProforma', empty: 'modal.viewDocument.ticketEmpty' };
  const fnPrintKind = (kind) => () => {
    const { path, suffix } = printOptions(id, kind);
    previewPdf({ path, id, suffix, valueTitle: formState.documentId || id, title: TITLES[kind] });
  };
  const fnPrintDocument = fnPrintKind('ticket');
  const fnPrintProforma = fnPrintKind('proforma');
  const fnPrintEmpty = fnPrintKind('empty');

  // Gen CAI (SPEC v2-38-sr): paso propio, con confirmación (el número fiscal consumido no se devuelve). Sin boleta guardada o con el número
  // ya generado no llama al back (`genCaiAction`); el back valida el resto (líneas, total, período) y su mensaje real llega por `notifyError`.
  const fnGenCai = () => {
    const action = genCaiAction(formState);
    if (action === 'saveFirst') {
      createNotification('warning', 'msg.required.saveDocument', 'alert.warning.title');
      return;
    }
    if (action === 'alreadyGenerated') {
      createNotification('warning', 'msg.warning.ticketPurchase.cai.already', 'alert.warning.title');
      return;
    }
    setOpenMsgGenCai(true);
  }

  const fnOkGenCai = () => {
    setOpenMsgGenCai(false);
    setLoading(true);
    request.POST(`inventory/process/ticketPurchase/${id}/generateCai`, {}, (resp) => {
      onBulkForm(caiFormPatch(resp.data));
      createNotification('success', 'msg.success.genCai', 'alert.success.title');
      setLoading(false);
    }, (err) => {
      notifyError(err, 'msg.save.record.error');
      setLoading(false);
    }, false);
  }

  const fnAccountDocument = () => {
    const action = accountAction(formState);
    if (action === 'saveFirst') {
      createNotification('warning', 'msg.required.saveDocument', 'alert.warning.title');
      return;
    }
    if (action === 'processed') {
      createNotification('error', 'msg.error.ticketPurchase.already.processed', 'alert.error.title');
      return;
    }
    // SPEC v2-38-sr: contabilizar ya no genera el número fiscal; sin él el back respondería ticketPurchase.cai.required.
    if (action === 'genCaiFirst') {
      createNotification('warning', 'msg.warning.ticketPurchase.cai.required', 'alert.warning.title');
      return;
    }
    setOpenMsgAccountDocument(true);
  }

  const fnOkAccountDocument = () => {
    setLoading(true);
    request.POST(`inventory/process/ticketPurchase/${id}/accountDocument`, {}, (resp) => {
      onBulkForm({ pdaNumber: resp.data.numberPDA });
      createNotification('success', 'msg.success.accountDocument', 'alert.success.title');
      setOpenMsgAccountDocument(false);
      setLoading(false);
    }, (err) => {
      // El back responde con la descripción real del rechazo (cuenta del proveedor, total en cero, pagos aplicados...).
      notifyError(err, 'msg.save.record.error');
      setOpenMsgAccountDocument(false);
      setLoading(false);
    }, false);
  }

  const fnCancelDocument = () => {
    if (validInt(id) === 0) return;
    setOpenMsgCancelDocument(true);
  }

  const fnOkCancelDocument = () => {
    setLoading(true);
    request.POST(`inventory/process/ticketPurchase/${id}/cancel`, {}, () => {
      createNotification('success', 'msg.success.cancelPurchase', 'alert.success.title');
      setOpenMsgCancelDocument(false);
      setLoading(false);
      fnNewDocument();
    }, (err) => {
      notifyError(err, 'msg.save.record.error');
      setOpenMsgCancelDocument(false);
      setLoading(false);
    }, false);
  }

  const fnSettings = () => {
    setOpenModalSettings(true);
  }

  // Reporte y Exportar abren el mismo modal: rango de fechas y descarga en PDF o Excel (SPEC v2-41-sr).
  const fnReport = () => setOpenModalReport(true);

  const fnExport = () => setOpenModalReport(true);

  const fnConfirmBulkLoad = (options) => {
    setBulkLoadOptions(options);
    setOpenModalBulkLoad(false);
    setLoading(true);
    request.GET(buildUrl('inventory/process/purchaseOrders', { providerId }), (resp) => {
      const orders = resp.data.map((item) => ({
        ...item,
        provider: item.providerData?.name || '',
        address: item.providerData?.address || ''
      }));
      setDataOrders(orders);
      setOpenModalViewOrders(true);
      setLoading(false);
    }, () => { setLoading(false); });
  }

  // Legacy Controlpanel21.OptPages.Page1.Controlpanelbtn1.Click (líneas 1849-1913): antes de traer las líneas de la Orden de Compra, pide
  // Almacén + Cuenta Contable + "Aplica a Inventario" (solo con Contabilidad activa) y los aplica a TODAS las líneas importadas.
  const fnViewPurchaseOrders = () => {
    if (processed) {
      createNotification('error', 'msg.error.ticketPurchase.already.processed', 'alert.error.title');
      return;
    }
    if (validInt(providerId) === 0) {
      createNotification('warning', 'msg.error.ticketPurchase.selectProviderFirst', 'alert.warning.title');
      return;
    }
    if (accountingActive) {
      setOpenModalBulkLoad(true);
    } else {
      fnConfirmBulkLoad({ storeId: 0, expenseCtaCode: '', toInventory: false });
    }
  }

  const fnViewOrder = (item) => {
    setLoading(true);
    request.GET(buildUrl('inventory/process/purchaseOrderDetail', { purchaseOrderId: item.id }), (resp) => {
      const lines = resp.data.map((line) => lineFromOrder(line, bulkLoadOptions));
      setTicketDetail(lines);
      onBulkForm({ purchaseOrderId: item.id, valueTotal: sumTotals(lines) });
      setOpenModalViewOrders(false);
      setLoading(false);
    }, () => { setLoading(false); });
  }

  useEffect(() => {
    setLoading(true);
    request.GET('admin/documents/getSL?status=1&useInv=1&useTaxDocument=1', (resp) => {
      const documents = resp.data.map((item) => {
        return {
          value: item.code,
          code: item.code,
          label: `${item.code} | ${item.name}`
        }
      });
      setListDocuments(documents);
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    setLoading(true);
    request.GET(`inventory/process/providers/getSL`, (resp) => {
      const providers = resp.data.filter(isActive).map((item) => {
        return {
          label: item.name,
          value: item.id
        }
      });
      setListProviders(providers);
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    setLoading(true);
    request.GET(`admin/paymentTypes/getForDocuments`, (resp) => {
      const paymentMethods = resp.data.map((item) => {
        return {
          label: item.name,
          value: item.id,
          usageType: item.usageType
        }
      })
      const filterPayments = paymentMethods.filter((item) => {
        return item.usageType === 2 || item.usageType === 3
      });
      setListPaymentTypes(filterPayments);
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    setLoading(true);
    request.GET('accounting/settings/accountants/getSL', (resp) => {
      const account = resp.data.map((item) => {
        return {
          label: `${item.cta} - ${item.nombre}`,
          value: item.cta,
          accountType: item.tipocta
        }
      });
      setListAccounts(account);
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    setLoading(true);
    request.GET('inventory/settings/stores/getSL?type=1', (resp) => {
      const stores = resp.data.filter(isActive).map((item) => {
        return {
          label: item.name,
          value: item.id
        }
      });
      setListStores(stores);
      setLoading(false);
    }, () => {
      setLoading(false);
    });
  }, []);

  const propsToControlPanel = {
    fnNew: fnNewDocument,
    fnSearch: fnSearchDocument,
    fnSave: fnSaveDocument,
    fnPrint: fnPrintDocument,
    fnCancel: fnCancelDocument,
    buttonsHome: [
      {
        title: "button.genCai",
        icon: "bi bi-123",
        onClick: fnGenCai
      },
      // Contabilizar (kardex, CxP y partida) solo existe con Contabilidad activa, igual que en el legacy.
      ...(accountingActive ? [{
        title: "button.count",
        icon: "bi bi-journal-check",
        onClick: fnAccountDocument
      }] : []),
      {
        title: "button.viewPurchaseOrders",
        icon: "bi bi-file-earmark-text",
        onClick: fnViewPurchaseOrders
      }
    ],
    buttonsOptions: [
      {
        title: "button.ticketProforma",
        icon: "bi bi-file-earmark-text",
        onClick: fnPrintProforma
      },
      {
        title: "button.ticketEmpty",
        icon: "bi bi-file-earmark",
        onClick: fnPrintEmpty
      },
      {
        title: "button.settings",
        icon: "bi bi-sliders",
        onClick: fnSettings
      },
      {
        title: "button.report",
        icon: "bi bi-file-earmark-bar-graph",
        onClick: fnReport
      },
      {
        title: "button.exportOrder",
        icon: "bi bi-file-earmark-excel",
        onClick: fnExport
      }
    ],
    buttonsAdmin: []
  }

  return (
    {
      propsToControlPanel,
      propsToModalViewPdf,
      formState,
      onInputChange,
      approvalVersion,
      listDocuments,
      listProviders,
      listPaymentTypes,
      listAccounts,
      costSettings,
      centersRequired,
      listStores,
      dataOrders,
      onBulkForm,
      sendForm,
      formValidation,
      processed,
      pdaNumber,
      openModalViewTicket,
      setOpenModalViewTickets,
      openModalViewOrders,
      setOpenModalViewOrders,
      fnViewOrder,
      fnViewTicket,
      openMsgAccountDocument,
      setOpenMsgAccountDocument,
      fnOkAccountDocument,
      openMsgGenCai,
      setOpenMsgGenCai,
      fnOkGenCai,
      openMsgCancelDocument,
      setOpenMsgCancelDocument,
      fnOkCancelDocument,
      openModalSettings,
      setOpenModalSettings,
      openModalReport,
      setOpenModalReport,
      openModalBulkLoad,
      setOpenModalBulkLoad,
      fnConfirmBulkLoad
    }
  )
}
