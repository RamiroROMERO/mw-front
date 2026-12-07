import { useState } from 'react';
import { Button, Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { useRefunds } from './useRefunds';
import { Separator } from '@Components/common/CustomBootstrap';
import ControlPanel from '@Components/controlPanel';
import Modal from "@Components/modal";
import Confirmation from '@Containers/ui/confirmationMsg';
import ModalVoidInvoice from '@Views/app/billing/process/pointSales/ModalVoidInvoice';
import FormRefunds from './FormRefunds';
import DetailTable from '../transactions/shared/DetailTable';
import ModalViewTransfers from '../transactions/shared/ModalViewTransfers';
import FooterTransferForm from '../transferToStores/FooterTransferForm';
import ModalSearchTransferProduct from '../transferToStores/ModalSearchTransferProduct';
import ModalTransferLine from '../transferToStores/ModalTransferLine';
import ModalAddManyProducts from '../transactions/shared/ModalAddManyProducts';
import DocumentCostCenters from '@Components/costCenter/DocumentCostCenters';
import { useIntl } from 'react-intl';

const Refunds = ({ setLoading }) => {
  const intl = useIntl();
  const [refundDetail, setRefundDetail] = useState([]);

  const {
    propsToControlPanel, formState, onInputChange, listDocuments, listStores, listDestinations, listAccounts, providerSelectOptions, onProviderSearch,
    onStoreChange, onDestinationChange, onApplyToChange, onProviderChange, onTypeChange, isProviderMode, isStoreMode,
    formValidation, sendForm, openModalViewRefunds, setOpenModalViewRefunds, fnGetDataDetail,
    openMsgDeleteDocument, setOpenMsgDeleteDocument, fnOkDeleteDocument, disabled, isProcessed, isVoided, openMsgProcess, setOpenMsgProcess,
    fnProcessRefund, openModalVoid, setOpenModalVoid, fnVoidRefund, openModalAddMany, setOpenModalAddMany, fnAddManyLine,
    propsToModalViewPdf,
    openModalSearch, setOpenModalSearch, openModalLine, setOpenModalLine, lineItem, editingLine, fnOpenSearch, fnSelectProduct, fnEditLine, fnAcceptLine,
    costCenters, centersRequired
  } = useRefunds({ setLoading, refundDetail, setRefundDetail });

  const { notes, senderName, receiverName, sourceStoreId, documentCode, documentId } = formState;

  const propsToFormRefunds = {
    ...formState,
    onInputChange,
    listDocuments,
    listStores,
    listDestinations,
    listAccounts,
    providerSelectOptions,
    onProviderSearch,
    onStoreChange,
    onDestinationChange,
    onApplyToChange,
    onProviderChange,
    onTypeChange,
    isProviderMode,
    isStoreMode,
    sendForm,
    formValidation,
    disabled,
    isProcessed,
    isVoided
  }

  const propsToDetailTable = {
    transferDetail: refundDetail,
    setTransferDetail: setRefundDetail,
    // La tabla "edita" entregando la línea: aquí abre la modal de cantidad (no hay formulario en línea).
    setBulkFormDeta: fnEditLine,
    disabled
  }

  const propsToFooter = {
    senderName,
    receiverName,
    notes,
    onInputChange,
    formValidation,
    sendForm,
    disabled
  }

  const propsToModalSearchProduct = {
    ModalContent: ModalSearchTransferProduct,
    title: "page.transfersToStores.modal.searchProduct.title",
    open: openModalSearch,
    setOpen: setOpenModalSearch,
    maxWidth: 'lg',
    data: {
      url: 'inventory/process/refunds/availableProducts',
      storeId: sourceStoreId,
      onSelectProduct: fnSelectProduct
    }
  }

  // Un reintegro es una entrada al almacén: la existencia solo se muestra, sin aviso de faltante.
  const propsToModalLine = {
    ModalContent: ModalTransferLine,
    title: editingLine ? "page.transfersToStores.modal.line.editTitle" : "page.transfersToStores.modal.line.addTitle",
    open: openModalLine,
    setOpen: setOpenModalLine,
    maxWidth: 'md',
    data: { item: lineItem || {}, isEdit: Boolean(editingLine), onAccept: fnAcceptLine, warnStock: false }
  }

  const propsToModalViewRefunds = {
    ModalContent: ModalViewTransfers,
    title: "page.refunds.modal.viewRefunds.title",
    open: openModalViewRefunds,
    setOpen: setOpenModalViewRefunds,
    maxWidth: "lg",
    data: { url: 'inventory/process/refunds', onSelect: fnGetDataDetail }
  }

  const propsToModalAddMany = {
    ModalContent: ModalAddManyProducts,
    title: "page.transfersToStores.button.addMany",
    open: openModalAddMany,
    setOpen: setOpenModalAddMany,
    maxWidth: 'lg',
    data: {
      url: 'inventory/process/refunds/availableProducts',
      storeId: sourceStoreId,
      fnAddLine: fnAddManyLine
    }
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
      fnConfirm: fnVoidRefund
    }
  }

  const propsToMsgProcess = {
    open: openMsgProcess,
    setOpen: setOpenMsgProcess,
    fnOnOk: fnProcessRefund,
    title: "msg.question.processRefund.title"
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-4" />
              <FormRefunds {...propsToFormRefunds} />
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
              <FooterTransferForm {...propsToFooter} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalSearchProduct} />
      {openModalLine && <Modal {...propsToModalLine} />}
      <Modal {...propsToModalViewRefunds} />
      <Modal {...propsToModalVoid} />
      <Modal {...propsToModalViewPdf} />
      <Modal {...propsToModalAddMany} />
      <Confirmation {...propsToMsgDeleteDocument} />
      <Confirmation {...propsToMsgProcess} />
    </>
  );
}
export default Refunds;