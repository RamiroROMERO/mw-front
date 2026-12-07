import { useState } from 'react';
import { Button, Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { useTranfers } from './useTranfers';
import { Separator } from '@Components/common/CustomBootstrap';
import ControlPanel from '@Components/controlPanel';
import Modal from "@Components/modal";
import Confirmation from '@Containers/ui/confirmationMsg';
import ModalVoidInvoice from '@Views/app/billing/process/pointSales/ModalVoidInvoice';
import FormTransfers from './FormTransfers';
import DetailTable from '../transactions/shared/DetailTable';
import ModalViewTransfers from '../transactions/shared/ModalViewTransfers';
import FooterTransferForm from './FooterTransferForm';
import ModalSearchTransferProduct from './ModalSearchTransferProduct';
import ModalTransferLine from './ModalTransferLine';
import ModalAddManyProducts from '../transactions/shared/ModalAddManyProducts';
import { useIntl } from 'react-intl';

const TransferToStores = ({ setLoading }) => {
  const intl = useIntl();
  const [transferDetail, setTransferDetail] = useState([]);

  const {
    propsToControlPanel, formState, onInputChange, listDocuments, listStores,
    formValidation, sendForm, openModalViewTransfers, setOpenModalViewTransfers,
    onBulkForm, listAccounts, fnGetDataDetail, openMsgDeleteDocument, setOpenMsgDeleteDocument, fnOkDeleteDocument,
    disabled, isProcessed, isVoided, openMsgProcess, setOpenMsgProcess, fnProcessTransfer,
    openModalVoid, setOpenModalVoid, fnVoidTransfer, openModalAddMany, setOpenModalAddMany, fnAddManyLine,
    openModalSearch, setOpenModalSearch, openModalLine, setOpenModalLine, lineItem, editingLine, fnOpenSearch, fnSelectProduct, fnEditLine, fnAcceptLine,
    propsToModalViewPdf
  } = useTranfers({ setLoading, transferDetail, setTransferDetail });

  const { notes, senderName, receiverName, sourceStoreId, documentCode, documentId, pdaNumber } = formState;

  const propsToFormTransfers = {
    ...formState,
    onInputChange,
    listDocuments,
    listStores,
    formValidation,
    sendForm,
    listAccounts,
    onBulkForm,
    disabled,
    isProcessed,
    isVoided,
    pdaNumber
  }

  const propsToDetailTable = {
    transferDetail,
    setTransferDetail,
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
      url: 'inventory/process/transfers/availableProducts',
      storeId: sourceStoreId,
      onSelectProduct: fnSelectProduct
    }
  }

  const propsToModalLine = {
    ModalContent: ModalTransferLine,
    title: editingLine ? "page.transfersToStores.modal.line.editTitle" : "page.transfersToStores.modal.line.addTitle",
    open: openModalLine,
    setOpen: setOpenModalLine,
    maxWidth: 'md',
    data: { item: lineItem || {}, isEdit: Boolean(editingLine), onAccept: fnAcceptLine }
  }

  const propsToModalViewTransfers = {
    ModalContent: ModalViewTransfers,
    title: "page.transfersToStores.modal.viewTransfers.title",
    open: openModalViewTransfers,
    setOpen: setOpenModalViewTransfers,
    maxWidth: "lg",
    data: { url: 'inventory/process/transfers', onSelect: fnGetDataDetail }
  }

  const propsToModalAddMany = {
    ModalContent: ModalAddManyProducts,
    title: "page.transfersToStores.button.addMany",
    open: openModalAddMany,
    setOpen: setOpenModalAddMany,
    maxWidth: 'lg',
    data: {
      url: 'inventory/process/transfers/availableProducts',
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
      fnConfirm: fnVoidTransfer
    }
  }

  const propsToMsgProcess = {
    open: openMsgProcess,
    setOpen: setOpenMsgProcess,
    fnOnOk: fnProcessTransfer,
    title: "msg.question.processTransfer.title"
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-4" />
              <FormTransfers {...propsToFormTransfers} />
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
      <Modal {...propsToModalViewTransfers} />
      <Modal {...propsToModalVoid} />
      <Modal {...propsToModalViewPdf} />
      <Modal {...propsToModalAddMany} />
      <Confirmation {...propsToMsgDeleteDocument} />
      <Confirmation {...propsToMsgProcess} />
    </>
  );
}
export default TransferToStores;