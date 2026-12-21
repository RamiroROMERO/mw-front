import { useEffect, useState } from 'react';
import { Alert, Card, CardBody, Row } from 'reactstrap';
import { validFloat, validInt, IntlMessagesFn, IntlMessages } from "@Helpers/Utils";
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { getErrorCode } from '@Helpers/errorMessage';
import { useForm, usePdfPreview } from '@Hooks'
import ControlPanel from '@Components/controlPanel';
import notification from '@Containers/ui/Notifications';
import DateHelper from '@Helpers/DateHelper';
import Confirmation from '@Containers/ui/confirmationMsg';
import Modal from "@Components/modal";
import ModalProducts from './ModalProducts';
import ModalGlobalDiscount from './ModalGlobalDiscount';
import ModalInvoices from './ModalViewInvoi';
import ModalSearchParam from './ModalSearchParam';
import ModalPosLine from '../pointSales/ModalPosLine';
import { buildDetail, totalsWithLine } from '../pointSales/posLineRules';
import ModalPrintInvoice from './ModalPrintInvoice';
import ModalGenerateInvoice from './ModalGenerateInvoice';
import ModalSeekQuotes from '../quotes/ModalSeekQuotes';
import { proformaPrintOptions, deliveryPrintOptions, canDeliver, emailUrl } from './invoicePrintRules';
import ModalVoidInvoice from '../pointSales/ModalVoidInvoice';
import ModalCreditStatus from './ModalCreditStatus';
import ModalEditCostDist from './ModalEditCostDist';
import ModalSeekPurchaseOrders from '../purchaseOrders/ModalSeekPurchaseOrders';
import ModalChangeProduct from './ModalChangeProduct';
import ModalEditInvoiceInfo from './ModalEditInvoiceInfo';
import ModalSendEmail from './ModalSendEmail';
import AreaCenterNotice from '@Components/costCenter/AreaCenterNotice';
import InvoicingForm from './InvoicingForm';
import InvoicingDetail from './InvoicingDetail';
import InvoicingTable from './InvoicingTableProd';
import {
  API_PATH, CREDIT_STATUS_PATH, buildInvoicePayload, creditAlertLevel, creditWarningIds, paymentStatusColor, paymentStatusId, hasStockProblem, headerFromApi, headerFromDocument, lineFromApi, lineFromDocument, lineFromProduct, needsLotOrDate,
  totalsFromLines, validateInvoice, warningTexts
} from './invoicingRules';

const Invoicing = (props) => {
  const { setLoading, voidControl, editInfoControl, changeProductControl } = props;
  const [listTypeDocuments, setListTypeDocuments] = useState([]);
  const [listCustomers, setListCustomers] = useState([]);
  const [listAreas, setListAreas] = useState([]);
  const [listWarehouse, setListWarehouse] = useState([]);
  const [listSellers, setListSellers] = useState([]);
  const [discountOptions, setDiscountOptions] = useState([]);
  const [pendingLoad, setPendingLoad] = useState(null);
  const [openMsgLoadDocument, setOpenMsgLoadDocument] = useState(false);
  const [openModalSeekQuotes, setOpenModalSeekQuotes] = useState(false);
  const [invoiceDetail, setInvoiceDetail] = useState([]);
  const [openModalProducts, setOpenModalProducts] = useState(false);
  const [openModalGlobalDiscount, setOpenModalGlobalDiscount] = useState(false);
  const [openModalInvoices, setOpenModalInvoices] = useState(false);
  const [openModalSearchParam, setOpenModalSearchParam] = useState(false);
  const [invoiceSearchText, setInvoiceSearchText] = useState('');
  const [openModalLine, setOpenModalLine] = useState(false);
  const [currentLine, setCurrentLine] = useState({});
  const [editingId, setEditingId] = useState(0);
  const [canEditPrice, setCanEditPrice] = useState(false);
  const [openModalPrint, setOpenModalPrint] = useState(false);
  const [openModalGenerate, setOpenModalGenerate] = useState(false);
  const [openModalVoidInvoice, setOpenModalVoidInvoice] = useState(false);
  const [openMsgGenerateInvoice, setOpenMsgGenerateInvoice] = useState(false);
  const [sendFormIndex, setSendFormIndex] = useState(false);
  const [openMsgQuestion, setOpenMsgQuestion] = useState(false);
  const [idProd, setIdProd] = useState(0);
  const [hasSellerControl, setHasSellerControl] = useState(false);
  const [hasDateOutControl, setHasDateOutControl] = useState(false);
  const [hasStoreControl, setHasStoreControl] = useState(false);
  const [hasStockControl, setHasStockControl] = useState(false);
  const [hasDualCurrency, setHasDualCurrency] = useState(false);
  const [creditStatus, setCreditStatus] = useState(null);
  const [openModalCreditStatus, setOpenModalCreditStatus] = useState(false);
  const [openModalEditCostDist, setOpenModalEditCostDist] = useState(false);
  const [openModalSeekPurchaseOrders, setOpenModalSeekPurchaseOrders] = useState(false);
  const [dateFormat, setDateFormat] = useState('DMY');
  const [openModalChangeProduct, setOpenModalChangeProduct] = useState(false);
  const [selectedChangeLine, setSelectedChangeLine] = useState(null);
  const [openModalEditInfo, setOpenModalEditInfo] = useState(false);
  const [openSendEmail, setOpenSendEmail] = useState(false);
  const { previewPdf, propsToModalViewPdf } = usePdfPreview({ setLoading, title: 'modal.viewDocument.invoice' });

  const [recordSelected, setRecordSelected] = useState({});

  const invoicingValid = {
    documentCode: [(val) => val !== "0" && val !== "", "msg.required.select.typeDocument"],
    customerId: [(val) => validInt(val) > 0, "msg.required.select.customer"],
    documentType: [(val) => validInt(val) > 0, "msg.required.select.salesType"],
    currency: [(val) => validInt(val) > 0, "msg.required.select.currency"]
  }

  const { formState: formIndex, formValidation: formValidationIndex, isFormValid: isFormValidIndex, onInputChange: onInputChangeIndex, onResetForm: onResetFormIndex, setBulkForm: setBulkFormIndex } = useForm({
    id: 0,
    customerId: 0,
    customerDNI: '',
    customerName: '',
    notes: '',
    documentCode: '',
    documentType: 1,
    currency: 1,
    date: DateHelper.format(new Date()),
    dateInProcess: DateHelper.format(new Date()),
    cashierId: 0,
    documentExo: false,
    paymentStatus: null,
    exonerationOrderNumber: '',
    quoteId: 0,
    documentId: 0,
    isDeleted: 0,
    nulledNotes: '',
    numcai: '',
    subTotalValue: 0,
    discountValue: 0,
    subTotExeValue: 0,
    subTotExoValue: 0,
    subtotTaxValue: 0,
    taxValue: 0,
    total: 0
  }, invoicingValid);

  const { formState: formDetail, onInputChange: onInputDetaChange, setBulkForm: setBulkFormDetail } = useForm({
    areaId: 0,
    storeId: 0,
    typePrice: 2
  });

  const { typePrice, areaId, storeId } = formDetail;

  const { id, customerId, notes, documentCode, documentType, currency, date, dateInProcess, cashierId,
    documentExo, paymentStatus, exonerationOrderNumber, documentId, isDeleted, nulledNotes, numcai, subTotalValue, discountValue: discount, subTotExeValue, subTotExoValue, subtotTaxValue, taxValue:
    taxValueInvoice, total } = formIndex;

  // Documento Fiscal ya fue Generado (CAI asignado) — igual que el legacy
  // (fac_facturacion.sc2: si Textbox_hw48/documentId != 0, bloquea modificar el
  // documento): ya no se puede editar la cabecera ni el detalle, solo consultar/imprimir.
  // Anulada (SPEC v2-70-sr): también es de solo lectura.
  const isVoided = validInt(isDeleted) === 1;
  const isInvoiceSaved = validInt(documentId) > 0 || isVoided;
  const voidedNotice = IntlMessages('page.invoicing.voided.notice');
  // Estado de pago de una factura fiscal (SPEC v2-73-sr, desde la CxC en el servidor): el texto se pide siempre (IntlMessages es un hook) y se muestra solo si aplica.
  const paymentStatusText = IntlMessages(paymentStatusId(paymentStatus) || 'page.invoicing.paymentStatus.pending');

  // Estado del crédito del cliente (SPEC v2-73-sr): el servidor calcula límite, saldo de la CxC, disponible, porcentaje y nivel (`GET creditStatus`); solo aplica a
  // ventas a Crédito (como el legacy) y solo AVISA. Sin límite configurado no hay alerta.
  const creditStatusLevel = validInt(documentType) === 2 && validInt(customerId) > 0 ? creditAlertLevel(creditStatus) : null;

  const fnViewCreditStatus = () => {
    setOpenModalCreditStatus(true);
  }

  const handleAreaChange = e => {
    let valueStore = "0";
    let typePricelocal = 2;
    if (validInt(e.target.value) > 0) {
      const dataArea = listAreas.find((item) => {
        return validInt(item.id) === validInt(e.target.value);
      });
      valueStore = dataArea && dataArea.invStore !== null ? dataArea.invStore?.id : "0";
      typePricelocal = dataArea?.localPriceType;
    } else {
      valueStore = "0";
      typePricelocal = 2;
    }
    const newArea = {
      areaId: e.target.value,
      storeId: valueStore,
      typePrice: typePricelocal
    }
    setBulkFormDetail(newArea);
  }

  const handleExemptChange = e => {
    const sumTaxes = invoiceDetail.map(item => validFloat(item.taxValue)).reduce((prev, curr) => prev + curr, 0);
    const sumTaxed = invoiceDetail.map(item => validFloat(item.subtotTaxValue)).reduce((prev, curr) => prev + curr, 0);
    const sumTotal = invoiceDetail.map(item => validFloat(item.total)).reduce((prev, curr) => prev + curr, 0);

    let valueExonerated = 0;
    let valueTaxed = 0;
    let valueTaxes = 0;
    let totalInvoice = 0;
    if (!e.target.checked === true || !e.target.checked === 1) {
      valueExonerated = sumTaxed;
      valueTaxed = 0;
      valueTaxes = 0;
      totalInvoice = sumTotal - sumTaxes
    } else {
      valueExonerated = 0;
      valueTaxed = sumTaxed;
      valueTaxes = sumTaxes;
      totalInvoice = sumTotal;
    }

    const addProduct = {
      subTotExoValue: valueExonerated,
      subtotTaxValue: valueTaxed,
      taxValue: valueTaxes,
      total: totalInvoice,
      documentExo: e.target.checked
    }
    setBulkFormIndex(addProduct);
  }

  const fnNewInvoicing = () => {
    setInvoiceDetail([]);
    onResetFormIndex();
    setBulkFormDetail({ areaId: 0, storeId: 0, typePrice: 2 });
    setSendFormIndex(false);
  }

  // GET /:id trae la cabecera y las líneas (nombres nuevos, SPEC v2-68-sr): se traducen a los nombres que usa el formulario.
  const fnViewInvoice = (item) => {
    onResetFormIndex();
    setLoading(true);
    request.GET(`${API_PATH}/${item.id}`, (resp) => {
      const { details, ...header } = resp.data;
      setRecordSelected(headerFromApi(header));
      setInvoiceDetail((details || []).map(lineFromApi));
      setOpenModalInvoices(false);
      setLoading(false);
    }, () => {
      setLoading(false);
    });
  }

  // El buscador de facturas pide al servidor sus propias páginas (con búsqueda), no una lista fija.
  // Como el legacy: primero se pide el dato a buscar (cliente, RTN, número de factura o interno); con el dato se consulta y sin él se listan las más recientes.
  const fnSearchInvoicing = () => {
    setOpenModalSearchParam(true);
  }

  const fnAcceptSearchParam = (text) => {
    setInvoiceSearchText(text);
    setOpenModalSearchParam(false);
    setOpenModalInvoices(true);
  }

  // Un solo POST (alta) o PUT (edición) con la cabecera y las líneas: el servidor las guarda en una transacción y calcula importes, costo y distribución
  // (SPEC v2-68-sr). El formulario solo avisa lo que ya sabe que el servidor rechazaría; los errores de negocio los muestra `request` con su mensaje real.
  const fnSaveInvoicing = () => {
    if (isVoided) {
      notification('warning', 'page.invoicing.voided.alreadyVoided', 'alert.warning.title');
      return;
    }
    setSendFormIndex(true);
    if (!isFormValidIndex) {
      return;
    }

    const errors = validateInvoice(formIndex, invoiceDetail, { hasSellerControl });
    const firstError = Object.values(errors)[0];
    if (firstError) {
      notification('warning', firstError, 'alert.warning.title');
      return;
    }

    const payload = buildInvoicePayload(formIndex, invoiceDetail);
    setLoading(true);
    // Se recarga lo guardado: los importes de las líneas son los que calculó el servidor.
    const onSaved = (resp) => {
      // Existencia insuficiente: solo aviso (el servidor bloquea al generar el documento fiscal).
      warningTexts(resp.data?.warnings, (item) => `${item.productCode}: ${item.requested} / ${item.available}`).forEach((text) => notification('warning', { text }, 'alert.warning.title'));
      // Crédito del cliente: solo avisa (SPEC v2-73-sr).
      creditWarningIds(resp.data?.warnings).forEach((warningId) => notification('warning', warningId, 'alert.warning.title'));
      fnViewInvoice({ id: resp.data.id });
    };
    const onFailed = () => {
      setLoading(false);
    };
    if (id && id > 0) {
      request.PUT(`${API_PATH}/${id}`, payload, onSaved, onFailed);
    } else {
      request.POST(API_PATH, payload, onSaved, onFailed);
    }
  }

  // Antes imprimía directo en formato Detallada; ahora abre ModalPrintInvoice para que
  // el usuario elija Detallada/Resumida por Tipo (ese modal existía pero no estaba
  // conectado a ningún botón).
  const fnPrintInvoicing = () => {
    if (id > 0) {
      setOpenModalPrint(true);
    }
  }

  // Anular (SPEC v2-70-sr): un borrador solo se marca anulado; un documento fiscal revierte además kardex, partida y CxC. En los dos casos pide el motivo.
  const fnCancelInvoicing = () => {
    if (!(id > 0)) return;
    if (isVoided) {
      notification('warning', 'page.invoicing.voided.alreadyVoided', 'alert.warning.title');
      return;
    }
    setOpenModalVoidInvoice(true);
  }

  // DELETE .../:id/void?reason=: una transacción en el servidor (período, lock, reversa, bitácora y auditoría). Se recarga el documento anulado; los errores muestran su
  // mensaje real (pagos aplicados, período cerrado, sin privilegio...).
  const fnVoidInvoice = (reason) => {
    setLoading(true);
    request.DELETE(buildUrl(`${API_PATH}/${id}/void`, { reason }), () => {
      setOpenModalVoidInvoice(false);
      notification('success', 'msg.success.voidInvoice', 'alert.success.title');
      fnViewInvoice({ id });
    }, (err) => {
      if (getErrorCode(err) === 'invoice.hasPayments') {
        notification('error', 'msg.error.voidInvoice.hasPayments', 'alert.error.title');
      } else {
        notifyError(err, 'msg.delete.record.error');
      }
      setLoading(false);
    }, false);
  }

  const fnInvoice = () => {
    if (isVoided) {
      notification('warning', 'page.invoicing.voided.alreadyVoided', 'alert.warning.title');
    } else if (id > 0 && documentId === 0) {
      setOpenMsgGenerateInvoice(true);
    } else if (documentId > 0) {
      notification('warning', 'msg.generateInvoice', 'alert.warning.title');
    }
  }

  const fnGenerateInvoice = () => {
    setOpenMsgGenerateInvoice(false);
    setOpenModalGenerate(true);
  }

  // Botón "Cargar Orden de Compra": solo aplica a un documento nuevo/sin guardar, igual
  // que el legacy (fac_facturacion.sc2:3960, Textbox_hw1.Value != 0 -> Return). Requiere
  // Área/Almacén ya seleccionados (y Vendedor si hasSellerControl está activo).
  const fnSearchPurchaseOrderToLoad = () => {
    if (id > 0) {
      return;
    }
    if (validInt(areaId) === 0 || validInt(storeId) === 0 || (hasSellerControl && validInt(cashierId) === 0)) {
      notification('warning', 'msg.required.areaStoreSeller', 'alert.warning.title');
      return;
    }
    // El buscador de órdenes pide sus propias páginas al servidor (SPEC v2-67-sr).
    setOpenModalSeekPurchaseOrders(true);
  }

  // Solo trae las líneas de productos de la Orden de Compra (se agregan al detalle
  // actual, sin reemplazarlo) — igual que el flujo activo del legacy, que NO copia
  // cliente/cabecera de la orden, solo sus productos.
  // Cargar una cotización o una orden de compra de clientes en una factura NUEVA (SPEC v2-71-sr): copia las líneas (con los precios del documento; el servidor
  // vuelve a validar todo al guardar) y la cabecera (cliente, vendedor y, de la orden, la exoneración con su constancia). Con líneas ya agregadas pide confirmación
  // y las reemplaza.
  const fnDoLoadDocument = (kind, row) => {
    setLoading(true);
    const url = kind === 'order' ? `billing/process/purchaseOrders/${row.id}` : `billing/process/quotes/${row.id}`;
    request.GET(url, (resp) => {
      const document = resp.data || {};
      const headerPatch = headerFromDocument(document, { kind });
      const sellerId = headerPatch.cashierId || cashierId;
      const sellerData = listSellers.find((item) => item.value === sellerId);
      const newLines = (document.details || []).map((line) => lineFromDocument(line, { areaId: validInt(areaId), storeId: validInt(storeId), sellerCode: sellerData ? sellerData.code : '' }));
      const isExo = headerPatch.documentExo === true || documentExo === true || documentExo === 1;
      setInvoiceDetail(newLines);
      setBulkFormIndex({ ...headerPatch, ...totalsFromLines(newLines, isExo) });
      setLoading(false);
    }, () => {
      setLoading(false);
    });
  }

  const fnLoadDocument = (kind, row) => {
    setOpenModalSeekPurchaseOrders(false);
    setOpenModalSeekQuotes(false);
    if (invoiceDetail.length > 0) {
      setPendingLoad({ kind, row });
      setOpenMsgLoadDocument(true);
      return;
    }
    fnDoLoadDocument(kind, row);
  }

  const fnLoadPurchaseOrder = (row) => fnLoadDocument('order', row);
  const fnLoadQuotation = (row) => fnLoadDocument('quote', row);

  const fnConfirmLoadDocument = () => {
    setOpenMsgLoadDocument(false);
    if (pendingLoad) fnDoLoadDocument(pendingLoad.kind, pendingLoad.row);
    setPendingLoad(null);
  }

  // Descuento global (SPEC v2-71-sr): solo en una factura sin guardar y con líneas; reemplaza el descuento de cada línea y recalcula los totales.
  const fnGlobalDiscount = () => {
    if (isInvoiceSaved) return;
    if (invoiceDetail.length === 0) {
      notification('warning', 'msg.required.select.product', 'alert.warning.title');
      return;
    }
    setOpenModalGlobalDiscount(true);
  }

  const fnApplyGlobalDiscount = (newLines) => {
    setInvoiceDetail(newLines);
    setBulkFormIndex(totalsFromLines(newLines, documentExo === true || documentExo === 1));
  }

  const fnSearchQuotationToLoad = () => {
    if (id > 0) {
      return;
    }
    if (validInt(areaId) === 0 || validInt(storeId) === 0 || (hasSellerControl && validInt(cashierId) === 0)) {
      notification('warning', 'msg.required.areaStoreSeller', 'alert.warning.title');
      return;
    }
    setOpenModalSeekQuotes(true);
  }

  // Documento de entrega (SPEC v2-74-sr): el back lo arma de lo guardado y exige documento fiscal, teléfono y dirección del cliente (su mensaje llega a pantalla).
  const fnDeliver = () => {
    if (canDeliver({ id, documentId })) {
      previewPdf({ ...deliveryPrintOptions({ id }), title: 'modal.viewDocument.delivery', valueTitle: numcai || id });
    } else if (id > 0) {
      notification('warning', 'msg.deliveryDoc', 'alert.warning.title');
    }
  }

  const fnEditCostDist = () => {
    if (id > 0) {
      setOpenModalEditCostDist(true);
    }
  }

  const fnEditInfo = () => {
    if (id > 0) {
      setOpenModalEditInfo(true);
    }
  }

  // Refleja en el formulario los campos que el modal de "Editar Información" acaba de
  // guardar — evita tener que recargar toda la factura desde el backend.
  // Cambiar tipo de venta o exoneración regenera totales, partida y CxC en el servidor: se recarga la factura guardada.
  const fnEditInfoSuccess = () => {
    fnViewInvoice({ id });
  }
  const fnOpenSendEmail = () => {
    if (id === 0) {
      return;
    }
    setOpenSendEmail(true);
  }

  // Imprime la factura tal como está guardada, con formato simplificado (sin CAI/rango,
  // que normalmente todavía no existen en este punto) — igual que el legacy, que
  // permite (y espera) usar esto ANTES de generar el documento fiscal.
  const fnPrintProforma = () => {
    previewPdf({ ...proformaPrintOptions({ id }), title: 'modal.viewDocument.proforma', valueTitle: id });
  }

  // Solo aplica a una factura con documento fiscal ya generado — antes de eso no hay
  // kardex que corregir, el usuario simplemente edita/borra la línea directo.
  const fnOpenChangeProduct = (item) => {
    if (documentId === 0) {
      return;
    }
    setSelectedChangeLine(item);
    setOpenModalChangeProduct(true);
  }

  const fnChangeProductSuccess = (lineId, newProductCode, newProductName) => {
    setInvoiceDetail((current) => current.map((item) => (
      item.id === lineId ? { ...item, productCode: newProductCode, description: newProductName } : item
    )));
  }

  // Línea nueva a partir de un producto del buscador (SPEC v2-71-sr): precios sin el ISV incluido, costo y comisión los fija el servidor.
  const fnSelectProduct = (item) => {
    const line = lineFromProduct(item, { areaId, storeId, typePrice });
    setEditingId(0);
    setCurrentLine({ ...line, stock: line.existQty, productTax: line.taxPercent, expirationDate: '', lotCode: '', discountPercent: 0, discountId: 0, discountValue: 0 });
    setOpenModalProducts(false);
    setOpenModalLine(true);
  }

  // El buscador pide sus propias páginas al servidor, con la existencia del almacén elegido (antes bajaba el catálogo completo).
  const fnViewProducts = () => {
    // Se valida antes de abrir el buscador: el área, el almacén y (con control de vendedor) el vendedor.
    if (validInt(areaId) === 0) { notification('warning', 'msg.required.select.areaId', 'alert.warning.title'); return; }
    if (validInt(storeId) === 0) { notification('warning', 'msg.required.select.storeId', 'alert.warning.title'); return; }
    if (hasSellerControl && validInt(cashierId) === 0) { notification('warning', 'msg.required.select.seller', 'alert.warning.title'); return; }
    setOpenModalProducts(true);
  }

  // Agregar producto: el buscador elige el producto y el modal de línea pide cantidad, precio, descuento y lote (igual que el Punto de venta). Aquí se valida y se suma al detalle.
  const fnAddLine = (line) => {
    if (hasSellerControl && validInt(cashierId) === 0) {
      notification('warning', 'msg.required.select.seller', 'alert.warning.title');
      return;
    }

    // Igual que el legacy (fac_facturacion.sc2:2941): solo bloquea si el almacén y la
    // empresa tienen control de existencia activos, y solo para productos físicos
    // (type=1) — servicios y materia prima no se validan.
    if (needsLotOrDate({ requireExpLot: line.requireExpLot, lotCode: line.lotCode, dateOut: line.expirationDate }, { hasDateOutControl })) {
      notification('warning', 'page.invoicing.error.line.lot', 'alert.warning.title');
      return;
    }

    if (hasStockProblem({ productType: line.productType, qty: line.qty, qtyDist: line.qtyDist, existQty: line.existQty }, { hasStoreControl, hasStockControl })) {
      notification('warning', 'msg.error.insufficientStock', 'alert.warning.title');
      return;
    }

    const detail = {
      ...buildDetail({ ...line, taxValue: validFloat(line.taxValue) }, { id: editingId || new Date().getTime(), areaId, storeId, typePrice, sellerCode: '' }),
      unitId: validInt(line.unitId),
      unitedOut: line.unitedOut,
      dateOut: line.expirationDate || null,
      // Datos que el modal de línea necesita para volver a editarla.
      productTax: validFloat(line.productTax),
      priceLocalMin: line.priceLocalMin,
      priceLocalMid: line.priceLocalMid,
      priceLocalMax: line.priceLocalMax,
      requireExpLot: line.requireExpLot,
      existQty: line.existQty
    };
    const others = invoiceDetail.filter((item) => item.id !== editingId);
    setBulkFormIndex(totalsWithLine(others, detail, documentExo));
    setInvoiceDetail(editingId ? invoiceDetail.map((item) => (item.id === editingId ? detail : item)) : [...invoiceDetail, detail]);
    setEditingId(0);
    setOpenModalLine(false);
  }

  // Editar una línea de una factura aún sin documento fiscal: se abre el modal de línea con sus valores y, al guardar, la reemplaza.
  const fnEditProduct = (item) => {
    setEditingId(item.id);
    setCurrentLine({
      ...item,
      unitProd: item.unitedOut,
      stock: item.existQty,
      productTax: item.productTax ?? item.taxPercent,
      // 01/01/1900 es el "sin fecha" del legacy: el campo queda vacío.
      expirationDate: !item.dateOut || String(item.dateOut).startsWith('1900-01-01') ? '' : item.dateOut
    });
    setOpenModalLine(true);
  }

  const fnDeleteOkProduct = () => {
    setOpenMsgQuestion(false);
    const newArray = invoiceDetail.filter((item) => item.id !== idProd);
    setInvoiceDetail(newArray);

    const sumSubtotal = newArray.map(item => validFloat(item.subtotal)).reduce((prev, curr) => prev + curr, 0);
    const sumDiscount = newArray.map(item => validFloat(item.discountValue)).reduce((prev, curr) => prev + curr, 0);
    const sumExempt = newArray.map(item => validFloat(item.subTotExeValue)).reduce((prev, curr) => prev + curr, 0);

    const sumTaxes = newArray.map(item => validFloat(item.taxValue)).reduce((prev, curr) => prev + curr, 0);
    const sumTaxed = newArray.map(item => validFloat(item.subtotTaxValue)).reduce((prev, curr) => prev + curr, 0);
    const sumTotal = newArray.map(item => validFloat(item.total)).reduce((prev, curr) => prev + curr, 0);

    let valueExonerated = 0;
    let valueTaxed = 0;
    let valueTaxes = 0;
    let totalInvoice = 0;
    if (documentExo === true || documentExo === 1) {
      valueExonerated = sumTaxed
      valueTaxed = 0;
      valueTaxes = 0;
      totalInvoice = sumTotal - sumTaxes;
    } else {
      valueExonerated = 0;
      valueTaxed = sumTaxed;
      valueTaxes = sumTaxes;
      totalInvoice = sumTotal;
    }

    const deleteProd = {
      subTotalValue: validFloat(sumSubtotal),
      discountValue: sumDiscount,
      subTotExeValue: sumExempt,
      subTotExoValue: valueExonerated,
      subtotTaxValue: valueTaxed,
      taxValue: valueTaxes,
      total: totalInvoice
    }
    setBulkFormIndex(deleteProd);
  }

  const fnDeleteProduct = (itemProd) => {
    setIdProd(itemProd.id);
    if (id > 0) {
      setOpenMsgQuestion(true);
    }
  }

  useEffect(() => {
    setLoading(true);
    request.GET('admin/documents/getSL?status=1&useBill=1', (resp) => {
      const documents = resp.data.map((item) => {
        return {
          id: item.code,
          code: item.code,
          name: `${item.code} | ${item.name}`
        }
      });
      setListTypeDocuments(documents);
      setLoading(false);
    }, () => {
setLoading(false);
    });
    setLoading(true);
    request.GET('billing/settings/customers/getSL', (resp) => {
      const customers = resp.data.map((item) => {
        return {
          id: item.id,
          label: `${item.id} | ${item.dni} | ${item.name}`,
          value: item.id,
          rtn: item.dni,
          name: item.name,
          email: item.email
        }
      });
      setListCustomers(customers);
      setLoading(false);
    }, () => {
setLoading(false);
    });
    setLoading(true);
    request.GET('admin/areas?status=1', (resp) => {
      const areas = resp.data;
      setListAreas(areas);
      setLoading(false);
    }, () => {
setLoading(false);
    });
    setLoading(true);
    request.GET('inventory/settings/stores/getSL?type=1', (resp) => {
      const warehouse = resp.data;
      setListWarehouse(warehouse);
      setLoading(false);
    }, () => {
setLoading(false);
    });
    setLoading(true);
    request.GET('admin/users/getSellers', (resp) => {
      const users = resp.data.map((item) => {
        return {
          label: `${item.sellerCode} | ${item.name}`,
          value: item.id,
          code: item.sellerCode
        }
      });
      setListSellers(users);
      setLoading(false);
    }, () => {
setLoading(false);
    });
    request.GET(`${API_PATH}/settings`, (resp) => setCanEditPrice(!!resp.data.canEditPrice), () => { });
    request.GET('admin/discounts/getSL', (resp) => setDiscountOptions(resp.data.map((item) => ({ ...item, name: `${item.name} (${Number(item.percentValue)}%)` }))), () => { });
    request.GET('admin/companies/getOperationalSettings', (resp) => {
      setHasSellerControl(!!resp.data.hasSellerControl);
      setHasDateOutControl(!!resp.data.hasDateOutControl);
      setHasStoreControl(!!resp.data.hasStoreControl);
      setHasStockControl(!!resp.data.hasStockControl);
      setHasDualCurrency(!!resp.data.hasDualCurrency);
      setDateFormat(resp.data.formatDate || 'DMY');
    }, () => {

    });
  }, []);

  useEffect(() => {
    if (recordSelected.id) {
      setBulkFormIndex(recordSelected);
    } else {
      onResetFormIndex();
    }
  }, [recordSelected]);

  // Consulta el estado de crédito cada vez que cambia el cliente o el tipo de venta, igual que el legacy (al elegir cliente y al alternar Contado/Crédito).
  const fnLoadCreditStatus = (customer) => {
    request.GET(buildUrl(CREDIT_STATUS_PATH, { customerId: customer }), (resp) => {
      setCreditStatus(resp.data);
    }, () => {
      setCreditStatus(null);
    });
  };

  useEffect(() => {
    if (validInt(documentType) !== 2 || validInt(customerId) === 0) {
      setCreditStatus(null);
      return;
    }
    fnLoadCreditStatus(customerId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerId, documentType]);

  const propsToControlPanel = {
    fnNew: fnNewInvoicing,
    fnSearch: fnSearchInvoicing,
    fnSave: fnSaveInvoicing,
    fnPrint: fnPrintInvoicing,
    fnCancel: voidControl.fnDelete ? fnCancelInvoicing : null,
    buttonsHome: [
      {
        title: "button.quotation",
        icon: "bi bi-file-text",
        onClick: fnSearchQuotationToLoad
      },
      {
        title: "button.globalDiscount",
        icon: "bi bi-percent",
        onClick: fnGlobalDiscount
      },
      {
        title: "button.invoice",
        icon: "bi bi-receipt",
        onClick: fnInvoice
      },
      {
        title: "button.deliver",
        icon: "bi bi-clipboard2-check",
        onClick: fnDeliver
      },
      {
        title: "button.loadPurchaseOrder",
        icon: "bi bi-file-earmark-arrow-down",
        onClick: fnSearchPurchaseOrderToLoad
      },
      {
        title: "button.printProforma",
        icon: "bi bi-file-earmark-text",
        onClick: fnPrintProforma
      },
      {
        title: "button.sendEmail",
        icon: "bi bi-envelope",
        onClick: fnOpenSendEmail
      }
    ],
    buttonsOptions: [
      editInfoControl.fnUpdate && {
        title: "button.editCostDistribution",
        icon: "bi bi-sliders",
        onClick: fnEditCostDist
      },
      editInfoControl.fnUpdate && {
        title: "button.editInfo",
        icon: "bi bi-pencil-square",
        onClick: fnEditInfo
      }
    ],
    buttonsAdmin: []
  }

  const propsToModalGlobalDiscount = {
    ModalContent: ModalGlobalDiscount,
    title: "page.invoicing.modal.globalDiscount.title",
    open: openModalGlobalDiscount,
    setOpen: setOpenModalGlobalDiscount,
    maxWidth: 'sm',
    data: {
      lines: invoiceDetail,
      fnApply: fnApplyGlobalDiscount
    }
  }

  const propsToModalProducts = {
    ModalContent: ModalProducts,
    title: "page.invoicing.modal.products.title",
    open: openModalProducts,
    setOpen: setOpenModalProducts,
    maxWidth: 'lg',
    data: {
      storeId: validInt(storeId),
      fnSelect: fnSelectProduct
    }
  }

  const propsToModalLine = {
    ModalContent: ModalPosLine,
    title: editingId ? 'button.editProduct' : 'button.addProduct',
    open: openModalLine,
    setOpen: setOpenModalLine,
    maxWidth: 'md',
    data: { currentLine, fnSave: fnAddLine, canEditPrice, canSeeStock: true, controlStock: false, dateOutControl: hasDateOutControl, discountOptions, isEditing: editingId > 0 }
  }

  const propsToModalInvoices = {
    ModalContent: ModalInvoices,
    title: "page.invoicing.modal.invoices.title",
    open: openModalInvoices,
    setOpen: setOpenModalInvoices,
    maxWidth: 'xl',
    data: {
      fnSelect: fnViewInvoice,
      search: invoiceSearchText
    }
  }

  const propsToModalSearchParam = {
    ModalContent: ModalSearchParam,
    title: "page.invoicing.search.title",
    open: openModalSearchParam,
    setOpen: setOpenModalSearchParam,
    maxWidth: 'sm',
    data: { fnAccept: fnAcceptSearchParam }
  }

  const propsToModalPrint = {
    ModalContent: ModalPrintInvoice,
    title: "page.invoicing.modal.printInvoice.title",
    open: openModalPrint,
    setOpen: setOpenModalPrint,
    maxWidth: 'sm',
    data: {
      id,
      setLoading,
      previewPdf,
      shownNumber: numcai || id
    }
  }

  const propsToModalGenerate = {
    ModalContent: ModalGenerateInvoice,
    title: "page.invoicing.modal.generateInvoice.title",
    open: openModalGenerate,
    setOpen: setOpenModalGenerate,
    maxWidth: 'lg',
    data: {
      id,
      subTotalValue,
      discount,
      subTotExeValue,
      subTotExoValue,
      subtotTaxValue,
      taxValueInvoice,
      total,
      currency,
      documentType,
      setLoading,
      previewPdf,
      onInputChangeIndex
    }
  }

  const propsToModalSeekQuotes = {
    ModalContent: ModalSeekQuotes,
    title: "page.invoicing.modal.seekQuotes.title",
    open: openModalSeekQuotes,
    setOpen: setOpenModalSeekQuotes,
    maxWidth: 'lg',
    data: {
      fnViewItem: fnLoadQuotation,
      dateFormat
    }
  }

  const propsToMsgLoadDocument = {
    open: openMsgLoadDocument,
    setOpen: setOpenMsgLoadDocument,
    fnOnOk: fnConfirmLoadDocument,
    title: "page.invoicing.msg.loadDocument.title"
  }

  const propsToModalCreditStatus = {
    ModalContent: ModalCreditStatus,
    title: "page.invoicing.modal.creditStatus.title",
    open: openModalCreditStatus,
    setOpen: setOpenModalCreditStatus,
    maxWidth: 'sm',
    data: {
      creditStatus
    }
  }

  const propsToModalEditCostDist = {
    ModalContent: ModalEditCostDist,
    title: "page.invoicing.modal.editCostDist.title",
    open: openModalEditCostDist,
    setOpen: setOpenModalEditCostDist,
    maxWidth: 'xl',
    data: {
      id,
      setLoading
    }
  }

  const propsToModalSeekPurchaseOrders = {
    ModalContent: ModalSeekPurchaseOrders,
    title: "page.invoicing.modal.seekPurchaseOrders.title",
    open: openModalSeekPurchaseOrders,
    setOpen: setOpenModalSeekPurchaseOrders,
    maxWidth: 'lg',
    data: {
      fnViewItem: fnLoadPurchaseOrder,
      dateFormat
    }
  }

  const propsToModalChangeProduct = {
    ModalContent: ModalChangeProduct,
    title: "page.invoicing.modal.changeProduct.title",
    open: openModalChangeProduct,
    setOpen: setOpenModalChangeProduct,
    maxWidth: 'lg',
    data: {
      invoiceId: id,
      line: selectedChangeLine,
      storeId,
      setLoading,
      fnSuccess: fnChangeProductSuccess
    }
  }

  const propsToModalEditInfo = {
    ModalContent: ModalEditInvoiceInfo,
    title: "page.invoicing.modal.editInfo.title",
    open: openModalEditInfo,
    setOpen: setOpenModalEditInfo,
    maxWidth: 'lg',
    data: {
      id,
      hasSellerControl,
      listSellers,
      setLoading,
      fnSuccess: fnEditInfoSuccess
    }
  }

  const propsToModalSendEmail = {
    ModalContent: ModalSendEmail,
    title: "button.sendEmail",
    open: openSendEmail,
    setOpen: setOpenSendEmail,
    maxWidth: 'md',
    data: {
      setLoading,
      sendUrl: emailUrl(id),
      documentId: id,
      attachmentName: `Factura_${id}.pdf`,
      defaultTo: listCustomers.find((item) => item.value === customerId)?.email || '',
      defaultSubject: `${IntlMessagesFn('page.invoicing.modal.sendEmail.defaultSubject')} ${id}`,
      defaultBody: IntlMessagesFn('page.invoicing.modal.sendEmail.defaultBody')
    }
  }

  const propsToInvoicingForm = {
    documentCode,
    customerId,
    notes,
    documentType,
    currency,
    date,
    dateInProcess,
    areaId,
    storeId,
    cashierId,
    documentExo,
    documentId,
    numcai,
    listTypeDocuments,
    listCustomers,
    listAreas,
    listWarehouse,
    listSellers,
    handleAreaChange,
    handleExemptChange,
    exonerationOrderNumber,
    recordSelected,
    onInputChangeIndex,
    formValidationIndex,
    sendFormIndex,
    setBulkFormIndex,
    onInputDetaChange,
    hasSellerControl,
    hasDualCurrency,
    isInvoiceSaved,
    creditStatusLevel,
    fnViewCreditStatus
  }

  const propsToInvoicingDetail = { fnViewProducts, isInvoiceSaved }

  const propsToInvoicingTable = {
    invoiceDetail, subTotalValue, discount, subTotExeValue, subTotExoValue, subtotTaxValue, taxValueInvoice, total, onInputChangeIndex,
    fnDeleteProduct, fnEditProduct, isInvoiceSaved, fnOpenChangeProduct, canChangeProduct: changeProductControl.fnUpdate && !isVoided
  }

  const propsToModalVoidInvoice = {
    ModalContent: ModalVoidInvoice,
    title: "button.cancel2",
    open: openModalVoidInvoice,
    setOpen: setOpenModalVoidInvoice,
    maxWidth: "md",
    data: {
      invoiceNumber: validInt(documentId) > 0 ? `${documentCode}-${documentId}` : `${documentCode} #${id}`,
      numcai,
      fnConfirm: fnVoidInvoice
    }
  }

  const propsToMsgGenerateInvoice = {
    open: openMsgGenerateInvoice,
    setOpen: setOpenMsgGenerateInvoice,
    fnOnOk: fnGenerateInvoice,
    title: "msg.question.generateInvoice.title"
  }

  const propsToMsgDelete = {
    open: openMsgQuestion,
    setOpen: setOpenMsgQuestion,
    fnOnOk: fnDeleteOkProduct,
    title: "alert.question.title"
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-4" />
              {!isVoided && paymentStatusId(paymentStatus) && (
                <Alert color={paymentStatusColor(paymentStatus)} className="mb-3 py-2"><strong>{paymentStatusText}</strong></Alert>
              )}
              {isVoided && (
                <Alert color="danger" className="mb-3">
                  <strong>{voidedNotice}</strong>{nulledNotes ? `: ${nulledNotes}` : ''}
                </Alert>
              )}
              <InvoicingForm {...propsToInvoicingForm} />
              <InvoicingDetail {...propsToInvoicingDetail} />
              <InvoicingTable {...propsToInvoicingTable} />
              <AreaCenterNotice />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalProducts} />
      <Modal {...propsToModalSearchParam} />
      <Modal {...propsToModalInvoices} />
      <Modal {...propsToModalLine} />
      <Modal {...propsToModalPrint} />
      <Modal {...propsToModalViewPdf} />
      <Modal {...propsToModalGenerate} />
      <Modal {...propsToModalSeekQuotes} />
      <Modal {...propsToModalGlobalDiscount} />
      <Modal {...propsToModalVoidInvoice} />
      <Modal {...propsToModalCreditStatus} />
      <Modal {...propsToModalEditCostDist} />
      <Modal {...propsToModalSeekPurchaseOrders} />
      <Modal {...propsToModalChangeProduct} />
      <Modal {...propsToModalEditInfo} />
      <Modal {...propsToModalSendEmail} />
      <Confirmation {...propsToMsgDelete} />
      <Confirmation {...propsToMsgGenerateInvoice} />
      <Confirmation {...propsToMsgLoadDocument} />
    </>
  );
}
export default Invoicing;