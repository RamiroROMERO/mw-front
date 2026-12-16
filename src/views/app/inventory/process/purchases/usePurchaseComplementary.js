import { useEffect, useState } from 'react';
import notification from '@Containers/ui/Notifications';
import { useForm } from '@Hooks';
import { request, buildUrl } from '@Helpers/core';
import { formatDate, formatNumber, validFloat, validInt } from '@Helpers/Utils';
import { useCostCenterSettings } from '@Components/costCenter/useCostCenterSettings';
import { centersPayload } from '@Components/costCenter/costCenterRules';
import { COMPLEMENTARY_CENTERS_PATH, centersUrl, normalizeCentersResponse, shouldSaveCenters } from './complementaryCenterRules';

// Legacy inv_compras_import_comp.sc2 ("Facturas Complementarias"): compras de gasto
// (isExpense=1) enlazadas a la compra padre por fatherId — PurchaseApplyInventoryService ya
// las prorratea sobre el costo de las líneas del padre (ver _getExternalCost, WHERE id_father).
// Cada una es un documento independiente con su propia CxP y su propia partida contable,
// generadas juntas al "Contabilizar" (PurchaseAccountingService, rama isExpense).
export const usePurchaseComplementary = ({ setLoading, fatherId, listProviders, listPaymentTypes }) => {
  const [openModalComplementary, setOpenModalComplementary] = useState(false);
  const [complementaryList, setComplementaryList] = useState([]);
  const [listDocumentsComplementary, setListDocumentsComplementary] = useState([]);
  const [listLedgerAccounts, setListLedgerAccounts] = useState([]);
  const [listTaxStatNames, setListTaxStatNames] = useState([]);
  const [sendFormComplementary, setSendFormComplementary] = useState(false);
  const [openMsgCancelComplementary, setOpenMsgCancelComplementary] = useState(false);
  // Centro de costo por defecto de la complementaria (SPEC ERP-CRM-14): se guarda aparte; sin uno propio se usa el de la compra padre (`inheritedCenters`).
  const costSettings = useCostCenterSettings();
  const [centersComplementary, setCentersComplementary] = useState([]);
  const [inheritedCenters, setInheritedCenters] = useState([]);

  // Legacy Commandbutton btnSaveDocument.Click: la validación de CAI está comentada
  // (IF EMPTY(cCAI)... deshabilitado) — a diferencia de la compra padre, aquí es opcional.
  const complementaryValid = {
    documentCode: [(val) => val !== "", "msg.required.select.typeDocument"],
    typeTax: [(val) => validInt(val) > 0, "msg.required.select.typeTax"],
    providerId: [(val) => validInt(val) > 0, "msg.required.select.provider"],
    invoiceNumber: [(val) => val !== "", "msg.required.input.numInvoice"],
    date: [(val) => val !== "", "msg.required.input.date"],
    dateOut: [(val) => val !== "", "msg.required.input.date"],
    paymentTypeId: [(val) => validInt(val) > 0, "msg.required.select.paymentType"],
    typeFp: [(val) => validInt(val) > 0, "msg.required.select.typePurchase"],
    description: [(val) => val !== "", "msg.required.input.description"],
    expenseCtaCode: [(val) => val !== "", "msg.required.select.noCtaExpense"]
  };

  const initialComplementary = {
    id: 0,
    fatherId: 0,
    pdaNumber: 0,
    documentCode: '',
    documentId: 0,
    typeTax: 0,
    providerId: 0,
    cai: '',
    invoiceNumber: '',
    date: '',
    dateOut: '',
    paymentTypeId: 0,
    typeFp: 0,
    description: '',
    expenseCtaCode: '',
    subtotal: 0,
    discount: 0,
    valueExonerated: 0,
    valueExempt: 0,
    valueTaxable: 0,
    tax: 0,
    freight: 0,
    otherCharges: 0,
    total: 0,
    exemptedCertificate: '',
    exemptedNumber: '',
    exemptedRecord: ''
  };

  const { formState: formStateComplementary, formValidation: formValidationComplementary, isFormValid: isFormValidComplementary,
    onInputChange: onInputChangeComplementary, onResetForm: onResetFormComplementary, setBulkForm: setBulkFormComplementary
  } = useForm(initialComplementary, complementaryValid);

  const { id: idComplementary, total: totalComplementary, valueExonerated, valueExempt, valueTaxable, tax, freight, otherCharges, invoiceNumber: invoiceNumberComplementary, providerId: providerIdComplementary, pdaNumber: pdaNumberComplementary } = formStateComplementary;

  // Legacy fnCalculateTotal: Total = Exonerado + Exento + Gravado + Impuesto + Flete + Otros Recargos
  // (no incluye Subtotal ni Descuento — ese monto ya queda repartido entre Exento/Gravado).
  useEffect(() => {
    const total = validFloat(valueExonerated) + validFloat(valueExempt) + validFloat(valueTaxable) + validFloat(tax) + validFloat(freight) + validFloat(otherCharges);
    setBulkFormComplementary({ total: Number(total.toFixed(2)) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valueExonerated, valueExempt, valueTaxable, tax, freight, otherCharges]);

  const fnLoadComplementaryLists = () => {
    request.GET('admin/documents/getSL?status=1&useInv=1&useTaxDocument=0', (resp) => {
      const documents = resp.data.map((item) => ({ value: item.code, code: item.code, label: `${item.code} | ${item.name}` }));
      setListDocumentsComplementary(documents);
    }, () => { });

    request.GET('accounting/settings/accountants/getSL', (resp) => {
      const listAccounts = resp.data.map((item) => ({ label: `${item.cta} - ${item.nombre}`, value: item.cta }));
      setListLedgerAccounts(listAccounts);
    }, () => { });

    request.GET('admin/taxStatNames/getSL?shopping=1', (resp) => {
      const taxNames = resp.data.map((item) => ({ label: item.name, value: item.id, useCai: item.useCai }));
      setListTaxStatNames(taxNames);
    }, () => { });
  }

  // Una complementaria NUEVA muestra el centro de la compra padre (el que usaría si no se elige uno): se pide a la compra con su detalle.
  const fnLoadParentCenters = () => {
    setCentersComplementary([]);
    setInheritedCenters([]);
    if (!costSettings.control || costSettings.dimensions.length === 0 || validInt(fatherId) === 0) return;
    request.GET(`${COMPLEMENTARY_CENTERS_PATH}/${fatherId}`, (resp) => setInheritedCenters(Array.isArray(resp?.data?.costCenters) ? resp.data.costCenters : []), () => { });
  }

  // Una complementaria existente: sus centros propios y, si no tiene, los heredados.
  const fnLoadCenters = (id) => {
    setCentersComplementary([]);
    setInheritedCenters([]);
    if (!costSettings.control || costSettings.dimensions.length === 0 || validInt(id) === 0) return;
    request.GET(centersUrl(id), (resp) => {
      const { centers, inherited } = normalizeCentersResponse(resp?.data);
      setCentersComplementary(centers);
      setInheritedCenters(inherited);
    }, () => { });
  }

  // Guarda el centro por defecto DESPUÉS de crear o editar la factura (la ruta genérica no recibe centros). Un error ya lo avisa `request` y no se repite la operación.
  const fnPersistCenters = (id, isNew, done) => {
    if (!shouldSaveCenters({ control: costSettings.control, dimensions: costSettings.dimensions, isNew, centers: centersComplementary })) { done(); return; }
    request.PUT(centersUrl(id), { centers: centersPayload(centersComplementary) }, () => done(), () => done(), false);
  }

  const fnRefreshComplementaryList = () => {
    request.GET(`inventory/process/purchases?fatherId=${fatherId}&isExpense=1`, (resp) => {
      const list = resp.data.map((item) => ({
        ...item,
        provider: item.providerData?.name || '',
        dateIn: formatDate(item.date),
        valueTotal: formatNumber(item.total),
        accounted: validInt(item.pdaNumber) > 0 ? 'Sí' : 'No'
      }));
      setComplementaryList(list);
    }, () => { });
  }

  const fnComplementaryInvoices = () => {
    if (validInt(fatherId) === 0) {
      notification('warning', 'msg.required.saveDocument', 'alert.warning.title');
      return;
    }
    if (listDocumentsComplementary.length === 0) fnLoadComplementaryLists();
    onResetFormComplementary();
    setBulkFormComplementary({ fatherId });
    setSendFormComplementary(false);
    fnLoadParentCenters();
    fnRefreshComplementaryList();
    setOpenModalComplementary(true);
  }

  const fnNewComplementary = () => {
    onResetFormComplementary();
    setBulkFormComplementary({ fatherId });
    setSendFormComplementary(false);
    fnLoadParentCenters();
  }

  const fnSelectComplementary = (item) => {
    setBulkFormComplementary(item);
    setSendFormComplementary(false);
    fnLoadCenters(item.id);
  }

  // Legacy: Thisform.Controlpanel21.fnGetNoPda() != 0 se revisa ANTES que cualquier otra cosa en
  // btnSaveDocument.Click — un documento ya contabilizado no se puede volver a guardar.
  const fnSaveComplementary = () => {
    setSendFormComplementary(true);
    if (validInt(pdaNumberComplementary) > 0) {
      notification('error', 'msg.error.purchase.alreadyAccounted', 'alert.error.title');
      return;
    }
    if (!isFormValidComplementary) return;
    if (validInt(totalComplementary) === 0) {
      notification('warning', 'msg.required.input.totalOrderProcess', 'alert.warning.title');
      return;
    }

    const payload = { ...formStateComplementary, fatherId, isExpense: 1, providerType: 1 };
    delete payload.id;

    setLoading(true);
    // Legacy: WHERE coddoc = numero AND codprov = provider sobre cont_cxp, antes de crear/actualizar
    // el registro — evita registrar dos veces la misma factura de un proveedor.
    request.GET(buildUrl('accounting/process/accountsPayable', { documentCode: invoiceNumberComplementary, providerId: providerIdComplementary }), (resp) => {
      if (Array.isArray(resp.data) && resp.data.length > 0) {
        notification('error', 'msg.error.purchase.documentAlreadyRegistered', 'alert.error.title');
        setLoading(false);
        return;
      }

      const fnPersist = (finalPayload) => {
        if (validInt(idComplementary) === 0) {
          request.POST('inventory/process/purchases', finalPayload, (resp2) => {
            setBulkFormComplementary({ id: resp2.data.id, documentId: finalPayload.documentId });
            fnPersistCenters(resp2.data.id, true, () => {
              notification('success', 'msg.success.save', 'alert.success.title');
              fnRefreshComplementaryList();
              setLoading(false);
            });
          }, () => { setLoading(false); });
        } else {
          request.PUT(`inventory/process/purchases/${idComplementary}`, finalPayload, () => {
            fnPersistCenters(idComplementary, false, () => {
              notification('success', 'msg.success.save', 'alert.success.title');
              fnRefreshComplementaryList();
              setLoading(false);
            });
          }, () => { setLoading(false); });
        }
      }

      // Legacy oDocto = Thisform.Crudvfp1.fnGendoctofiscal(cDocument): genera el número de
      // documento fiscal interno al crear (igual que fnSavePurchase de la compra padre).
      if (validInt(idComplementary) === 0) {
        request.POST('admin/documents/getCurrentNumber', { code: payload.documentCode }, (resp3) => {
          fnPersist({ ...payload, documentId: resp3.data.codeInt });
        }, () => { setLoading(false); });
      } else {
        fnPersist(payload);
      }
    }, () => { setLoading(false); });
  }

  const fnAccountComplementary = () => {
    if (validInt(idComplementary) === 0) return;
    setLoading(true);
    request.POST(`inventory/process/purchases/${idComplementary}/accountDocument`, {}, () => {
      notification('success', 'msg.success.accountDocument', 'alert.success.title');
      fnRefreshComplementaryList();
      setLoading(false);
    }, () => { setLoading(false); });
  }

  const fnCancelComplementary = () => {
    if (validInt(idComplementary) === 0) return;
    setOpenMsgCancelComplementary(true);
  }

  const fnOkCancelComplementary = () => {
    setLoading(true);
    request.POST(`inventory/process/purchases/${idComplementary}/cancel`, {}, () => {
      notification('success', 'msg.success.cancelPurchase', 'alert.success.title');
      setOpenMsgCancelComplementary(false);
      fnNewComplementary();
      fnRefreshComplementaryList();
      setLoading(false);
    }, (resp) => {
      const messageKey = resp?.messages?.[0]?.message || 'msg.save.record.error';
      notification('error', messageKey, 'alert.error.title');
      setOpenMsgCancelComplementary(false);
      setLoading(false);
    }, false);
  }

  return {
    openModalComplementary, setOpenModalComplementary, complementaryList,
    listDocumentsComplementary, listLedgerAccounts, listTaxStatNames, listProviders, listPaymentTypes,
    formStateComplementary, formValidationComplementary, onInputChangeComplementary, setBulkFormComplementary,
    sendFormComplementary, openMsgCancelComplementary, setOpenMsgCancelComplementary,
    costSettings, centersComplementary, setCentersComplementary, inheritedCenters,
    fnComplementaryInvoices, fnNewComplementary, fnSelectComplementary, fnSaveComplementary,
    fnAccountComplementary, fnCancelComplementary, fnOkCancelComplementary
  };
}
