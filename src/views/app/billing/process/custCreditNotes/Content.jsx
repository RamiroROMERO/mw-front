import { Card, CardBody, Row } from 'reactstrap';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import ControlPanel from '@Components/controlPanel';
import Modal from '@Components/modal';
import Confirmation from '@Containers/ui/confirmationMsg';
import { ContainerWithLabel } from '@Components/containerWithLabel';
import { SimpleSelect } from '@Components/simpleSelect';
import ModalVoidInvoice from '../pointSales/ModalVoidInvoice';
import CreditNoteForm from './CreditNoteForm';
import CreditNoteInvoicesTable from './CreditNoteInvoicesTable';
import CreditNoteProductsTable from './CreditNoteProductsTable';
import ModalAddInvoices from './ModalAddInvoices';
import ModalSeekOriginInvoice from './ModalSeekOriginInvoice';
import ModalSeekCreditNotes from './ModalSeekCreditNotes';
import { useCreditNotes } from './useCreditNotes';
import CostCenterFields from '@Components/costCenter/CostCenterFields';

const CustCreditNotes = ({ setLoading, screenControl }) => {
  const {
    formState, formValidation, onInputChange, sendForm,
    listTypeDocuments, listCustomers, listAccounts,
    detail1, detail2, originInvoice,
    onCustomerChange, onTypeChange,
    fnAddInvoices, onChangeDetail1Row, fnApplyPercentToAll, fnDeleteDetail1Row,
    fnSeekOriginInvoice, onChangeDetail2Qty, fnDeleteDetail2Row,
    isVoided, isReturn, isLocked,
    openModalAddInvoices, setOpenModalAddInvoices, dataCreditNotes, fnConfirmAddInvoices,
    openModalSeekOrigin, setOpenModalSeekOrigin, fnSelectOriginInvoice,
    openModalSeekCreditNotes, setOpenModalSeekCreditNotes, fnViewCreditNote,
    openModalVoid, setOpenModalVoid, fnVoidCreditNote,
    openMsgProcess, setOpenMsgProcess, fnProcessCreditNote,
    openMsgDelete, setOpenMsgDelete, fnDeleteCreditNote,
    hasDualCurrency, propsToControlPanel, propsToModalViewPdf
    , costCenters
  } = useCreditNotes({ setLoading, screenControl });

  const { documentCode, documentId, numberCAI } = formState;
  const disabled = isLocked || isVoided;

  const propsToCreditNoteForm = {
    ...formState,
    listTypeDocuments,
    listCustomers,
    hasDualCurrency,
    onInputChange,
    onCustomerChange,
    onTypeChange,
    formValidation,
    sendForm,
    disabled,
    isVoided
  }

  const propsToCreditNoteInvoicesTable = {
    detail1,
    discountPercent: formState.discountPercent,
    onInputChange,
    fnAddInvoices,
    onChangeDetail1Row,
    fnApplyPercentToAll,
    fnDeleteDetail1Row,
    disabled
  }

  const propsToCreditNoteProductsTable = {
    detail2,
    originInvoice,
    fnSeekOriginInvoice,
    onChangeDetail2Qty,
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
      dataPending: dataCreditNotes,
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
      dataInvoices: dataCreditNotes,
      fnSelect: fnSelectOriginInvoice
    }
  }

  const propsToModalSeekCreditNotes = {
    ModalContent: ModalSeekCreditNotes,
    title: "page.custCreditNotes.modal.search.title",
    open: openModalSeekCreditNotes,
    setOpen: setOpenModalSeekCreditNotes,
    maxWidth: 'xl',
    data: {
      fnView: fnViewCreditNote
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
      fnConfirm: fnVoidCreditNote
    }
  }

  const propsToMsgProcess = {
    open: openMsgProcess,
    setOpen: setOpenMsgProcess,
    fnOnOk: fnProcessCreditNote,
    title: "msg.question.processCreditNote.title"
  }

  const propsToMsgDelete = {
    open: openMsgDelete,
    setOpen: setOpenMsgDelete,
    fnOnOk: fnDeleteCreditNote,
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
              <CreditNoteForm {...propsToCreditNoteForm} />
              <Separator className="mt-2 mb-4" />
              {isReturn
                ? <CreditNoteProductsTable {...propsToCreditNoteProductsTable} />
                : <CreditNoteInvoicesTable {...propsToCreditNoteInvoicesTable} />}
              {/* Descuento, anulación y otros: la cuenta que se debita al contabilizar (la devolución usa las cuentas del almacén). Va debajo de la tabla para que no se confunda con el cliente. */}
              {!isReturn && (
                <Row className="mt-3">
                  <Colxx xxs="12" md="8" lg="5">
                    <ContainerWithLabel label="page.custCreditNotes.title.debitAccount">
                      <SimpleSelect
                        name="incomeCtaCode"
                        label="page.custCreditNotes.select.account"
                        value={formState.incomeCtaCode}
                        onChange={onInputChange}
                        options={listAccounts}
                        disabled={disabled}
                      />
                    </ContainerWithLabel>
                  </Colxx>
                </Row>
              )}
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
      <Modal {...propsToModalSeekCreditNotes} />
      <Modal {...propsToModalVoid} />
      <Modal {...propsToModalViewPdf} />
      <Confirmation {...propsToMsgProcess} />
      <Confirmation {...propsToMsgDelete} />
    </>
  );
}
export default CustCreditNotes;
