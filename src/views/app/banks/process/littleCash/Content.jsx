import { Card, CardBody, Row } from 'reactstrap';
import ControlPanel from '@Components/controlPanel';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import Confirmation from '@Containers/ui/confirmationMsg';
import Modal from "@Components/modal";
import { useLittleCash } from './useLittleCash';
import { LittleCashForm } from './LittleCashForm';
import { ModalSearchDocuments } from '@Components/modalSearch';
import { ModalLittleCashSettlement } from './ModalLittleCashSettlement';

const SEARCH_COLUMNS = [
  { label: 'table.column.date', field: 'date', width: '15%', type: 'date' },
  { label: 'page.littleCash.input.beneficiary', field: 'providerName', width: '35%' },
  { label: 'page.littleCash.input.concept', field: 'description', width: '30%' },
  { label: 'table.column.value', field: 'valuePayment', width: '20%', type: 'number' }
];

const LittleCash = (props) => {
  const { setLoading } = props;

  const {
    propsToControlPanel, formStateIndex, onInputChangeIndex, listDocto, listAccount, listFunds,
    formValidationIndex, sendForm, openModalView, setOpenModalView, fnViewLittleCash,
    propsToMsgDelete, openModalSettlement, setOpenModalSettlement, idCch, propsToModalViewPdf
  } = useLittleCash({ setLoading });

  const propsToForm = {
    formStateIndex, onInputChangeIndex, listDocto, listAccount, listFunds, formValidationIndex, sendForm
  }

  const propsToModalView = {
    ModalContent: ModalSearchDocuments,
    title: "page.littleCash.modal.title.view",
    open: openModalView,
    setOpen: setOpenModalView,
    maxWidth: 'lg',
    data: { url: 'banks/process/littleCash/search', columns: SEARCH_COLUMNS, onSelect: fnViewLittleCash, extraParams: formStateIndex.idCch ? { idCch: formStateIndex.idCch } : undefined }
  }

  const propsToModalSettlement = {
    ModalContent: ModalLittleCashSettlement,
    title: "page.littleCash.button.settlement",
    open: openModalSettlement,
    setOpen: setOpenModalSettlement,
    maxWidth: 'lg',
    data: { idCch, setLoading }
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-5" />
              <LittleCashForm {...propsToForm} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalView} />
      <Modal {...propsToModalSettlement} />
      <Modal {...propsToModalViewPdf} />
      <Confirmation {...propsToMsgDelete} />
    </>
  );
}
export default LittleCash;
