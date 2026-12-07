import { useState } from 'react';
import { Button, Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { useInventory } from './useInventory';
import { Separator } from '@Components/common/CustomBootstrap';
import ControlPanel from '@Components/controlPanel';
import Modal from "@Components/modal";
import Confirmation from '@Containers/ui/confirmationMsg';
import ModalVoidInvoice from '@Views/app/billing/process/pointSales/ModalVoidInvoice';
import ModalAddManyProducts from '../transactions/shared/ModalAddManyProducts';
import ModalSearchTransferProduct from '../transferToStores/ModalSearchTransferProduct';
import ModalTransferLine from '../transferToStores/ModalTransferLine';
import FormInventory from './FormInventory';
import DetailTable from '../transactions/shared/DetailTable';
import ModalViewTransfers from '../transactions/shared/ModalViewTransfers';
import DocumentCostCenters from '@Components/costCenter/DocumentCostCenters';
import { useIntl } from 'react-intl';

const InventoryAdjustment = ({ setLoading }) => {
  const intl = useIntl();
  const [inventoryDetail, setInventoryDetail] = useState([]);

  const {
    propsToControlPanel, formState, onInputChange, listDocuments, listStores, sendForm,
    formValidation, openModalViewInventoryAd,
    setOpenModalViewInventoryAd, fnGetDataDetail, openMsgDeleteDocument, setOpenMsgDeleteDocument,
    fnOkDeleteDocument, disabled, isProcessed, isVoided, openMsgProcess, setOpenMsgProcess, fnProcessAdjustment,
    openModalVoid, setOpenModalVoid, fnVoidAdjustment, openMsgAddRemaining, setOpenMsgAddRemaining, fnAddRemaining, openModalAddMany, setOpenModalAddMany, fnAddManyLine, dateWarning,
    propsToModalViewPdf,
    openModalSearch, setOpenModalSearch, openModalLine, setOpenModalLine, lineItem, editingLine, fnOpenSearch, fnSelectProduct, fnEditLine, fnAcceptLine,
    costCenters, centersRequired
  } = useInventory({ inventoryDetail, setInventoryDetail, setLoading });

  const { sourceStoreId, documentCode, documentId, pdaNumber } = formState;


  const propsToFormInventory = {
    ...formState,
    onInputChange,
    listDocuments,
    listStores,
    sendForm,
    formValidation,
    disabled,
    isProcessed,
    isVoided,
    pdaNumber,
    dateWarning
  }

  const propsToDetailTable = {
    transferDetail: inventoryDetail,
    setTransferDetail: setInventoryDetail,
    // La tabla "edita" entregando la línea: aquí abre la modal del conteo (no hay formulario en línea).
    setBulkFormDeta: fnEditLine,
    disabled,
    showLot: true
  }

  const propsToModalSearchProduct = {
    ModalContent: ModalSearchTransferProduct,
    title: "page.transfersToStores.modal.searchProduct.title",
    open: openModalSearch,
    setOpen: setOpenModalSearch,
    maxWidth: 'lg',
    data: {
      url: 'inventory/process/adjustments/availableProducts',
      storeId: sourceStoreId,
      onSelectProduct: fnSelectProduct
    }
  }

  // La cantidad es la existencia CONTADA (0 vale); la del sistema solo se muestra. Un producto con lote o vencimiento los exige.
  const propsToModalLine = {
    ModalContent: ModalTransferLine,
    title: editingLine ? "page.transfersToStores.modal.line.editTitle" : "page.transfersToStores.modal.line.addTitle",
    open: openModalLine,
    setOpen: setOpenModalLine,
    maxWidth: 'md',
    data: {
      item: lineItem || {},
      isEdit: Boolean(editingLine),
      onAccept: fnAcceptLine,
      qtyLabel: 'page.inventoryAdjustment.input.physicalQty',
      stockLabel: 'page.inventoryAdjustment.input.systemQty',
      allowZero: true,
      warnStock: false
    }
  }

  const propsToModalAddMany = {
    ModalContent: ModalAddManyProducts,
    title: "page.transfersToStores.button.addMany",
    open: openModalAddMany,
    setOpen: setOpenModalAddMany,
    maxWidth: 'lg',
    data: {
      url: 'inventory/process/adjustments/availableProducts',
      storeId: sourceStoreId,
      showLot: true,
      fnAddLine: fnAddManyLine
    }
  }

  const propsToModalViewInventoryAd = {
    ModalContent: ModalViewTransfers,
    title: "page.inventoryAdjustment.modal.viewInventoryAd.title",
    open: openModalViewInventoryAd,
    setOpen: setOpenModalViewInventoryAd,
    maxWidth: "lg",
    data: { url: 'inventory/process/adjustments', onSelect: fnGetDataDetail }
  }

  const propsToMsgDeleteDocument = {
    open: openMsgDeleteDocument,
    setOpen: setOpenMsgDeleteDocument,
    fnOnOk: fnOkDeleteDocument,
    title: "alert.question.title"
  }

  const propsToModalVoid = {
    ModalContent: ModalVoidInvoice,
    title: "button.cancel2",
    open: openModalVoid,
    setOpen: setOpenModalVoid,
    maxWidth: 'md',
    data: {
      invoiceNumber: `${documentCode}-${documentId}`,
      fnConfirm: fnVoidAdjustment
    }
  }

  const propsToMsgProcess = {
    open: openMsgProcess,
    setOpen: setOpenMsgProcess,
    fnOnOk: fnProcessAdjustment,
    title: "msg.question.processAdjustment.title"
  }

  const propsToMsgAddRemaining = {
    open: openMsgAddRemaining,
    setOpen: setOpenMsgAddRemaining,
    fnOnOk: fnAddRemaining,
    title: "msg.question.addRemaining.title"
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-4" />
              <FormInventory {...propsToFormInventory} />
              <DocumentCostCenters costCenters={costCenters} required={centersRequired} disabled={disabled} />
              {!disabled && (
                <Row className="mb-3">
                  <Colxx xxs="12">
                    <Button color="primary" onClick={fnOpenSearch}>
                      <i className="bi bi-plus-lg" /> {intl.formatMessage({ id: 'button.addProduct' })}
                    </Button>
                  </Colxx>
                </Row>
              )}
              <DetailTable {...propsToDetailTable} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalSearchProduct} />
      {openModalLine && <Modal {...propsToModalLine} />}
      <Modal {...propsToModalAddMany} />
      <Modal {...propsToModalViewInventoryAd} />
      <Modal {...propsToModalVoid} />
      <Modal {...propsToModalViewPdf} />
      <Confirmation {...propsToMsgDeleteDocument} />
      <Confirmation {...propsToMsgProcess} />
      <Confirmation {...propsToMsgAddRemaining} />
    </>
  );
}
export default InventoryAdjustment;
