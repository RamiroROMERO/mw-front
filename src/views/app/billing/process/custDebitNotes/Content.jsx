import { Card, CardBody, Row } from 'reactstrap';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import ControlPanel from '@Components/controlPanel';
import Modal from '@Components/modal';
import Confirmation from '@Containers/ui/confirmationMsg';
import ModalVoidInvoice from '../pointSales/ModalVoidInvoice';
import ModalAddInvoices from '../custCreditNotes/ModalAddInvoices';
import ModalSeekOriginInvoice from '../custCreditNotes/ModalSeekOriginInvoice';
import DebitNoteForm from './DebitNoteForm';
import DebitNoteInvoicesTable from './DebitNoteInvoicesTable';
import DebitNoteProductsTable from './DebitNoteProductsTable';
import ModalSeekDebitNotes from './ModalSeekDebitNotes';
import { useDebitNotes } from './useDebitNotes';
import { ContainerWithLabel } from '@Components/containerWithLabel';
import CostCenterFields from '@Components/costCenter/CostCenterFields';

const CustDebitNotes = ({ setLoading, screenControl }) => {
  const {
    formState, formValidation, onInputChange, sendForm,
    listTypeDocuments, listCustomers, listAccounts,
    detail1, detail2, originInvoice,
    onCustomerChange, onTypeChange,
    fnAddInvoices, onChangeDetail1Row, fnApplyPercentToAll, fnDeleteDetail1Row,
    fnSeekOriginInvoice, onChangeDetail2Qty, onChangeDetail2Price, fnDeleteDetail2Row,
    isVoided, isAdjustment, isLocked,
    openModalAddInvoices, setOpenModalAddInvoices, dataDebitNotes, fnConfirmAddInvoices,
    openModalSeekOrigin, setOpenModalSeekOrigin, fnSelectOriginInvoice,
    openModalSeekDebitNotes, setOpenModalSeekDebitNotes, fnViewDebitNote,
    openModalVoid, setOpenModalVoid, fnVoidDebitNote,
    openMsgProcess, setOpenMsgProcess, fnProcessDebitNote,
    openMsgDelete, setOpenMsgDelete, fnDeleteDebitNote,
    propsToControlPanel, propsToModalViewPdf
    , costCenters
  } = useDebitNotes({ setLoading, screenControl });

  const { documentCode, documentId, numberCAI } = formState;
  const disabled = isLocked || isVoided;

  const propsToDebitNoteForm = {
    ...formState,
    listTypeDocuments,
    listCustomers,
    listAccounts,
    onInputChange,
    onCustomerChange,
    onTypeChange,
    formValidation,
    sendForm,
    disabled,
    isVoided
  }

  const propsToDebitNoteInvoicesTable = {
    detail1,
    discountPercent: formState.discountPercent,
    onInputChange,
    fnAddInvoices,
    onChangeDetail1Row,
    fnApplyPercentToAll,
    fnDeleteDetail1Row,
    disabled
  }

  const propsToDebitNoteProductsTable = {
    detail2,
    originInvoice,
    fnSeekOriginInvoice,
    onChangeDetail2Qty,
    onChangeDetail2Price,
    fnDeleteDetail2Row,
    disabled
  }

  const propsToModalAddInvoices = {
    ModalContent: ModalAddInvoices,
    title: "button.addInvoice",
    open: openModalAddInvoices,
    setOpen: setOpenModalAddInvoices,
    maxWidth: 'lg',
    data: {
      dataPending: dataDebitNotes,
      fnConfirm: fnConfirmAddInvoices
    }
  }

  const propsToModalSeekOrigin = {
    ModalContent: ModalSeekOriginInvoice,
    title: "button.selectInvoice",
    open: openModalSeekOrigin,
    setOpen: setOpenModalSeekOrigin,
    maxWidth: 'lg',
    data: {
      dataInvoices: dataDebitNotes,
      fnSelect: fnSelectOriginInvoice
    }
  }

  const propsToModalSeekDebitNotes = {
    ModalContent: ModalSeekDebitNotes,
    title: "page.custDebitNotes.modal.search.title",
    open: openModalSeekDebitNotes,
    setOpen: setOpenModalSeekDebitNotes,
    maxWidth: 'xl',
    data: {
      fnView: fnViewDebitNote
    }
  }

  const propsToModalVoid = {
    ModalContent: ModalVoidInvoice,
    title: "button.cancel2",
    open: openModalVoid,
    setOpen: setOpenModalVoid,
    maxWidth: 'md',
    data: {
      invoiceNumber: `${documentCode}-${documentId}`,
      numcai: numberCAI,
      fnConfirm: fnVoidDebitNote
    }
  }

  const propsToMsgProcess = {
    open: openMsgProcess,
    setOpen: setOpenMsgProcess,
    fnOnOk: fnProcessDebitNote,
    title: "msg.question.processDebitNote.title"
  }

  const propsToMsgDelete = {
    open: openMsgDelete,
    setOpen: setOpenMsgDelete,
    fnOnOk: fnDeleteDebitNote,
    title: 'alert.question.title'
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-4" />
              <DebitNoteForm {...propsToDebitNoteForm} />
              <Separator className="mt-2 mb-4" />
              {isAdjustment
                ? <DebitNoteProductsTable {...propsToDebitNoteProductsTable} />
                : <DebitNoteInvoicesTable {...propsToDebitNoteInvoicesTable} />}
              {costCenters.enabled && (
                <Row>
                  <Colxx xxs={12}>
                    <ContainerWithLabel label="costCenter.documentOrAreaLabel">
                      <Row>
                        <CostCenterFields dimensions={costCenters.dimensions} value={costCenters.centers} onChange={costCenters.setCenters} disabled={disabled} size={{ xxs: 12, sm: 6 }} />
                      </Row>
                    </ContainerWithLabel>
                  </Colxx>
                </Row>
              )}
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalAddInvoices} />
      <Modal {...propsToModalSeekOrigin} />
      <Modal {...propsToModalSeekDebitNotes} />
      <Modal {...propsToModalVoid} />
      <Modal {...propsToModalViewPdf} />
      <Confirmation {...propsToMsgProcess} />
      <Confirmation {...propsToMsgDelete} />
    </>
  );
}
export default CustDebitNotes;
