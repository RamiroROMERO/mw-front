import { Card, CardBody, Row } from 'reactstrap';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import ControlPanel from '@Components/controlPanel';
import ScreenAttachments from '@Components/attachments/ScreenAttachments';
import ApprovalPanel from '@Components/approvals/ApprovalPanel';
import Confirmation from '@Containers/ui/confirmationMsg';
import Modal from '@Components/modal';
import { useCheckRequest } from './useCheckRequest';
import { RequestForm } from './RequestForm';
import { RequestDetail } from './RequestDetail';
import { FooterForm } from './FooterForm';
import { ModalAccountPayable } from './ModalAccountPayable';
import { ModalSearchDocuments } from '@Components/modalSearch';

const SEARCH_COLUMNS = [
  { label: 'table.column.date', field: 'date', width: '15%', type: 'date' },
  { label: 'table.column.beneficiary', field: 'providerName', width: '35%' },
  { label: 'table.column.value', field: 'value', width: '15%', type: 'number' },
  { label: 'page.checkRequest.input.requestedBy', field: 'requestedBy', width: '20%' },
  { label: 'page.checkRequest.title.status', field: 'status', width: '15%' }
];

const CheckRequest = ({ setLoading }) => {
  const {
    propsToControlPanel, propsToModalViewPdf, formStateIndex, onInputChangeIndex, listProvider, formValidationIndex, sendForm,
    isTransfer, providerAccountOptions, onSelectProviderAccount, lines, fnUpdateLine, fnRemoveLine, fnOpenCxpPicker, openModalCxp, setOpenModalCxp,
    pendingCxp, fnApplyCxp, openModalView, setOpenModalView, fnViewRequest, propsToMsgDelete
  } = useCheckRequest({ setLoading });

  const propsToRequestForm = { formStateIndex, onInputChangeIndex, listProvider, formValidationIndex, sendForm, isTransfer, providerAccountOptions, onSelectProviderAccount };
  const propsToRequestDetail = { lines, fnUpdateLine, fnRemoveLine, fnOpenCxpPicker, formStateIndex, onInputChangeIndex };
  const propsToFooterForm = { formStateIndex, onInputChangeIndex, formValidationIndex, sendForm };

  const propsToModalCxp = {
    ModalContent: ModalAccountPayable,
    title: 'page.checkRequest.modal.billToPay.title',
    open: openModalCxp,
    setOpen: setOpenModalCxp,
    maxWidth: 'lg',
    data: { pendingCxp, fnApplyCxp }
  }

  const propsToModalView = {
    ModalContent: ModalSearchDocuments,
    title: 'page.checkRequest.modal.checkRequest.title',
    open: openModalView,
    setOpen: setOpenModalView,
    maxWidth: 'lg',
    data: { url: 'banks/process/paymentRequest/search', columns: SEARCH_COLUMNS, onSelect: fnViewRequest }
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-5" />
              <RequestForm {...propsToRequestForm} />
              <RequestDetail {...propsToRequestDetail} />
              <FooterForm {...propsToFooterForm} />
              <div className="mt-3"><ApprovalPanel documentType="PAYREQ" documentId={formStateIndex.id} /></div>
              <ScreenAttachments documentType="PAYMENT_REQUEST" documentId={formStateIndex.id} privilege="05.02.004" />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalCxp} />
      <Modal {...propsToModalView} />
      <Modal {...propsToModalViewPdf} />
      <Confirmation {...propsToMsgDelete} />
    </>
  );
}
export default CheckRequest;
