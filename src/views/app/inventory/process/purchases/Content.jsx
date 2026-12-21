import { useState } from 'react';
import { Card, CardBody, Row } from 'reactstrap';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import ControlPanel from '@Components/controlPanel';
import ScreenAttachments from '@Components/attachments/ScreenAttachments';
import Confirmation from '@Containers/ui/confirmationMsg';
import Modal from "@Components/modal";
import ModalViewProd from '../../settings/productsCatalog/ModalViewProd';
import ModalViewPurchases from './ModalViewPurchases';
import FormPurchase from './FormPurchase';
import DetailProduct from './DetailProduct';
import DetailTable from './DetailTable';
import ModalPurchaseLine from './ModalPurchaseLine';
import Totals from './Totals';
import { usePurchases } from './usePurchases';
import { usePurchaseDeta } from './usePurchaseDeta';
import ModalViewOrders from '../purchaseOrders/ModalViewOrders';
import ModalApplyInventory from './ModalApplyInventory';
import ModalDistAdvance from './ModalDistAdvance';
import ModalExonerated from './ModalExonerated';
import ModalImportation from './ModalImportation';
import ModalComplementaryInvoices from './ModalComplementaryInvoices';
import ProcessedNotice from './ProcessedNotice';
import CostCenterFields from '@Components/costCenter/CostCenterFields';

const Purchases = (props) => {
  const { setLoading } = props;
  const [purchaseDetail, setPurchaseDetail] = useState([]);

  const { formStateDeta, formValidationDeta, onInputChangeDeta, onResetFormDeta, setBulkFormDeta, openModalProducts, openModalLine, setOpenModalLine, setOpenModalProducts, fnViewProducts, fnSelectProduct } = usePurchaseDeta({ setLoading, setPurchaseDetail })

  const { listDocuments, listPaymentTypes, listProviders, listStores, listProjects, listAccounts, propsToControlPanel, propsToModalViewPdf, openModalPurchases, setOpenModalPurchases, openMsgCancelPurchase, setOpenMsgCancelPurchase, fnOkCancelPurchase, sendForm, formState, formValidation, onInputChange, setBulkForm, fnSelectPurchase, sendFormDeta, setSendFormDeta, dataOrders, openModalViewOrders, setOpenModalViewOrders, fnViewOrder, openMsgReplaceDetail, setOpenMsgReplaceDetail, fnOkReplaceDetail, openModalApplyInventory, setOpenModalApplyInventory, applyInventoryRows, fnUpdateApplyInventoryRow, fnConfirmApplyInventory, openMsgAccountDocument, setOpenMsgAccountDocument, fnOkAccountDocument, openModalExonerated, setOpenModalExonerated, openModalImportation, setOpenModalImportation, propsToComplementary, propsToAdvances, processing, costSettings } = usePurchases({ setLoading, onResetFormDeta, purchaseDetail, setPurchaseDetail })

  const { documentCode, storeId, workOrderId, rubroId, expenseCtaCode, providerId, paymentTypeId, cai, invoiceNumber, date, dateOut, requestedBy, purchaseOrderId,
    typeFp, valueSubtotal, valueDiscount, valueExempt, valueExonerated, valueTaxable, valueTax, freight, otherCharges, valueTotal, bonification,
    exemptedCertificate, exemptedNumber, exemptedRecord, importNumberDua, importTicket, importCif, importDai, importSelectiveTax } = formState;

  const { idProd, productCode, nameProduct, qty, price, subTotal, discountPercent, discount, taxPercent, taxValue, total, packQty, lotCode,
    dateOut: dateOutDeta, isExonerated, isBonus, previousCost, currentExistence } = formStateDeta;

  const propsToFormPurchase = {
    documentId: formState.documentId > 0 ? formState.documentId : '',
    documentCode,
    storeId,
    workOrderId,
    rubroId,
    expenseCtaCode,
    listProjects,
    listAccounts,
    providerId,
    paymentTypeId,
    cai,
    invoiceNumber,
    date,
    dateOut,
    requestedBy,
    purchaseOrderId,
    typeFp,
    listDocuments,
    listStores,
    listProviders,
    listPaymentTypes,
    onInputChange,
    setBulkForm,
    formValidation,
    sendForm,
    processing
  }

  const propsToTotals = {
    valueSubtotal,
    valueDiscount,
    valueExempt,
    valueExonerated,
    valueTaxable,
    valueTax,
    freight,
    otherCharges,
    valueTotal,
    bonification
  }

  const propsToDetailTable = {
    purchaseDetail,
    setPurchaseDetail,
    setBulkForm,
    setBulkFormDeta,
    setOpenModalLine,
    locked: processing.isProcessed
  }

  // Un borrador de línea sin aceptar se descarta al cerrar la modal (X, Salir o clic fuera).
  const propsToDetailProduct = {
    storeId,
    fnViewProducts,
    sendFormDeta,
    formValidationDeta,
    isProcessed: processing.isProcessed
  }

  const propsToModalLine = {
    ModalContent: ModalPurchaseLine,
    title: idProd > 0 ? 'page.purchases.modal.line.titleEdit' : 'page.purchases.modal.line.titleAdd',
    open: openModalLine,
    setOpen: (value) => {
      setOpenModalLine(value);
      if (!value) { onResetFormDeta(); setSendFormDeta(false); }
    },
    maxWidth: 'md',
    data: {
      line: { idProd, productCode, nameProduct, qty, price, subTotal, discountPercent, discount, taxPercent, taxValue, total, lotCode, dateOut: dateOutDeta, isExonerated, isBonus, packQty, previousCost, currentExistence },
      onInputChangeDeta, setBulkFormDeta, setPurchaseDetail, setSendFormDeta, formValidationDeta, sendFormDeta
    }
  }

  const propsToModalViewProd = {
    ModalContent: ModalViewProd,
    title: "page.productsCatalog.modal.viewProduct.title",
    open: openModalProducts,
    setOpen: setOpenModalProducts,
    maxWidth: 'lg',
    data: {
      // ModalViewProd espera `fnSelectItem` (ver src/views/app/settings/productsCatalog/
      // ModalViewProd.jsx) — faltaba, así que el botón "ver" del catálogo nunca
      // seleccionaba nada: agregar productos a la compra estaba roto siempre.
      fnSelectItem: fnSelectProduct
    }
  }

  const propsToModalPurchases = {
    ModalContent: ModalViewPurchases,
    title: "page.purchases.modal.viewPurchases.title",
    open: openModalPurchases,
    setOpen: setOpenModalPurchases,
    maxWidth: 'lg',
    data: {
      fnSelect: fnSelectPurchase
    }
  }

  const propsToModalViewOrders = {
    ModalContent: ModalViewOrders,
    title: "page.purchaseOrders.modal.viewOrder.title",
    open: openModalViewOrders,
    setOpen: setOpenModalViewOrders,
    maxWidth: 'lg',
    data: {
      dataOrders,
      fnViewOrder
    }
  }

  const propsToModalApplyInventory = {
    ModalContent: ModalApplyInventory,
    title: "page.purchases.modal.applyInventory.title",
    open: openModalApplyInventory,
    setOpen: setOpenModalApplyInventory,
    maxWidth: 'xl',
    data: {
      applyInventoryRows,
      fnUpdateApplyInventoryRow,
      fnConfirmApplyInventory
    }
  }

  const propsToModalExonerated = {
    ModalContent: ModalExonerated,
    title: "page.purchases.modal.exonerated.title",
    open: openModalExonerated,
    setOpen: setOpenModalExonerated,
    // La mitad del ancho de un modal grande (800 px).
    dialogStyle: { maxWidth: 400 },
    data: {
      exemptedCertificate,
      exemptedNumber,
      exemptedRecord,
      onInputChange
    }
  }

  const propsToModalImportation = {
    ModalContent: ModalImportation,
    title: "page.purchases.modal.importation.title",
    open: openModalImportation,
    setOpen: setOpenModalImportation,
    maxWidth: 'lg',
    data: {
      importNumberDua,
      importTicket,
      importCif,
      importDai,
      importSelectiveTax,
      onInputChange
    }
  }

  const propsToModalComplementary = {
    ModalContent: ModalComplementaryInvoices,
    title: "page.purchases.modal.complementary.title",
    open: propsToComplementary.openModalComplementary,
    setOpen: propsToComplementary.setOpenModalComplementary,
    maxWidth: 'lg',
    data: propsToComplementary
  }

  const providerName = listProviders.find((item) => Number(item.value) === Number(providerId))?.label || '';

  const propsToModalDistAdvance = {
    ModalContent: ModalDistAdvance,
    title: "page.purchases.modal.distAdvance.title",
    open: propsToAdvances.openModal,
    setOpen: propsToAdvances.setOpenModal,
    maxWidth: 'lg',
    data: {
      preview: propsToAdvances.preview,
      rows: propsToAdvances.rows,
      providerName,
      fnChangeAmount: propsToAdvances.fnChangeAmount,
      fnDistribute: propsToAdvances.fnDistribute,
      fnAskUndo: propsToAdvances.fnAskUndo
    }
  }

  const propsToMsgUndoAdvance = {
    open: propsToAdvances.openMsgUndo,
    setOpen: propsToAdvances.setOpenMsgUndo,
    fnOnOk: propsToAdvances.fnOkUndo,
    title: "msg.question.undoAdvance.title"
  }

  const propsToMsgCancelPurchase = {
    open: openMsgCancelPurchase,
    setOpen: setOpenMsgCancelPurchase,
    fnOnOk: fnOkCancelPurchase,
    title: "msg.question.cancel.document.title"
  }

  const propsToMsgReplaceDetail = {
    open: openMsgReplaceDetail,
    setOpen: setOpenMsgReplaceDetail,
    fnOnOk: fnOkReplaceDetail,
    title: "msg.question.replaceDetail.title"
  }

  const propsToMsgAccountDocument = {
    open: openMsgAccountDocument,
    setOpen: setOpenMsgAccountDocument,
    fnOnOk: fnOkAccountDocument,
    title: "msg.question.accountDocument.title"
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-5" />
              {processing.isProcessed && <ProcessedNotice reasons={processing.reasons} />}
              <FormPurchase {...propsToFormPurchase} />
              {costSettings.control && costSettings.dimensions.length > 0 && (
                <Row>
                  <CostCenterFields dimensions={costSettings.dimensions} value={formState.costCenters || []} onChange={(centers) => setBulkForm({ costCenters: centers })} disabled={processing.isProcessed} size={{ xxs: 12, sm: 4 }} />
                </Row>
              )}
              <DetailProduct {...propsToDetailProduct} />
              <DetailTable {...propsToDetailTable} />
              <Totals {...propsToTotals} />
              <ScreenAttachments documentType="PURCHASE" documentId={formState.id} privilege="02.02.003" />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalViewProd} />
      <Modal {...propsToModalLine} />
      <Modal {...propsToModalPurchases} />
      <Modal {...propsToModalViewOrders} />
      <Modal {...propsToModalApplyInventory} />
      <Modal {...propsToModalExonerated} />
      <Modal {...propsToModalImportation} />
      <Modal {...propsToModalComplementary} />
      <Modal {...propsToModalDistAdvance} />
      <Modal {...propsToModalViewPdf} />
      <Confirmation {...propsToMsgCancelPurchase} />
      <Confirmation {...propsToMsgAccountDocument} />
      <Confirmation {...propsToMsgUndoAdvance} />
      <Confirmation {...propsToMsgReplaceDetail} />
    </>
  );
}
export default Purchases;