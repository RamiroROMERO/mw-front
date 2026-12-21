import { Card, CardBody, Row } from 'reactstrap';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import ControlPanel from '@Components/controlPanel';
import ScreenAttachments from '@Components/attachments/ScreenAttachments';
import Modal from '@Components/modal';
import Confirmation from '@Containers/ui/confirmationMsg';
import ModalVoidInvoice from '@Views/app/billing/process/pointSales/ModalVoidInvoice';
import FormCreditNotes from './FormCreditNotes';
import CreditNoteInvoicesTable from './CreditNoteInvoicesTable';
import CreditNoteProductsTable from './CreditNoteProductsTable';
import CreditNoteMixedTable from './CreditNoteMixedTable';
import ModalUnpaidBill from './ModalUnpaidBill';
import ModalSeekOriginPurchase from './ModalSeekOriginPurchase';
import ModalSeekCreditNotesProv from './ModalSeekCreditNotesProv';
import { useCreditNotes } from './useCreditNotes';
import CostCenterFields from '@Components/costCenter/CostCenterFields';

const CreditNotesProv = ({ setLoading }) => {
  const {
    formState, errors, onInputChange, sendForm,
    listDocuments, listProviders, listAccounts, listStores,
    detail1, detail2, originPurchase,
    onProviderChange, onTypeChange, onMixedToggle,
    isMixed, isMixedReturn, draft, productOptions, onProductSearch, onDraftChange, onDraftProductChange, fnAddMixedLine, onChangeMixedField, fnDeleteMixedRow, fnClearOrigin,
    fnAddInvoices, onChangeDetail1Row, fnApplyPercentToAll, fnDeleteDetail1Row,
    fnSeekOriginPurchase, onChangeDetail2Qty, fnDeleteDetail2Row,
    isVoided, isReturn, disabled,
    openModalAddInvoices, setOpenModalAddInvoices, dataCreditNotes, fnConfirmAddInvoices,
    openModalSeekOrigin, setOpenModalSeekOrigin, fnSelectOriginPurchase,
    openModalSeekCreditNotes, setOpenModalSeekCreditNotes, fnViewCreditNote,
    openModalVoid, setOpenModalVoid, fnVoidCreditNote,
    openMsgProcess, setOpenMsgProcess, fnProcessCreditNote,
    openMsgRepost, setOpenMsgRepost, fnRepostCreditNote,
    propsToControlPanel
    , propsToModalViewPdf, costSettings, setBulkForm
  } = useCreditNotes({ setLoading });

  const { documentCode, documentId, numberCAI, accCode } = formState;

  const propsToFormCreditNotes = {
    ...formState,
    listDocuments,
    listProviders,
    onInputChange,
    onProviderChange,
    onTypeChange,
    onMixedToggle,
    isMixed,
    errors,
    sendForm,
    disabled,
    isVoided
  }

  const propsToCreditNoteInvoicesTable = {
    detail1,
    discountPercent: formState.discountPercent,
    accCode,
    accCodeError: sendForm ? errors.accCode : null,
    listAccounts,
    onInputChange,
    fnAddInvoices,
    onChangeDetail1Row,
    fnApplyPercentToAll,
    fnDeleteDetail1Row,
    disabled
  }

  const propsToCreditNoteProductsTable = {
    detail2,
    originPurchase,
    fnSeekOriginPurchase,
    onChangeDetail2Qty,
    fnDeleteDetail2Row,
    disabled
  }

  const propsToCreditNoteMixedTable = {
    detail2,
    draft,
    listStores,
    productOptions,
    onProductSearch,
    onDraftChange,
    onDraftProductChange,
    fnAddMixedLine,
    onChangeMixedField,
    fnDeleteMixedRow,
    originPurchase,
    fnSeekOriginPurchase,
    fnClearOrigin,
    sendForm,
    detailError: sendForm ? errors.detail : null,
    disabled
  }

  const propsToModalUnpaidBill = {
    ModalContent: ModalUnpaidBill,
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
    ModalContent: ModalSeekOriginPurchase,
    title: "button.selectInvoice",
    open: openModalSeekOrigin,
    setOpen: setOpenModalSeekOrigin,
    maxWidth: 'lg',
    data: {
      dataPurchases: dataCreditNotes,
      fnSelect: fnSelectOriginPurchase
    }
  }

  const propsToModalSeekCreditNotes = {
    ModalContent: ModalSeekCreditNotesProv,
    title: "page.creditNotesProv.modal.search.title",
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

  const propsToMsgRepost = {
    open: openMsgRepost,
    setOpen: setOpenMsgRepost,
    fnOnOk: fnRepostCreditNote,
    title: "page.creditNotesProv.msg.question.repost.title"
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-4" />
              <FormCreditNotes {...propsToFormCreditNotes} />
              {costSettings.control && costSettings.dimensions.length > 0 && (
                <Row>
                  <CostCenterFields dimensions={costSettings.dimensions} value={formState.costCenters || []} onChange={(centers) => setBulkForm({ costCenters: centers })} disabled={disabled} size={{ xxs: 12, sm: 4 }} />
                </Row>
              )}
              <Separator className="mt-2 mb-4" />
              {isMixedReturn && <CreditNoteMixedTable {...propsToCreditNoteMixedTable} />}
              {!isMixedReturn && isReturn && <CreditNoteProductsTable {...propsToCreditNoteProductsTable} />}
              {!isReturn && <CreditNoteInvoicesTable {...propsToCreditNoteInvoicesTable} />}
              {/* Mixta de descuento, anulación u otros: además de las compras aplicadas, los productos que salen del inventario. */}
              {isMixed && !isReturn && <CreditNoteMixedTable {...propsToCreditNoteMixedTable} returnMode={false} />}
              <ScreenAttachments documentType="SUPPLIER_CREDIT_NOTE" documentId={formState.id} privilege="02.02.009" />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalUnpaidBill} />
      <Modal {...propsToModalSeekOrigin} />
      <Modal {...propsToModalSeekCreditNotes} />
      <Modal {...propsToModalVoid} />
      <Modal {...propsToModalViewPdf} />
      <Confirmation {...propsToMsgProcess} />
      <Confirmation {...propsToMsgRepost} />
    </>
  );
}
export default CreditNotesProv;
