import { Card, CardBody, Row } from 'reactstrap';
import ControlPanel from '@Components/controlPanel';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import Confirmation from '@Containers/ui/confirmationMsg';
import Modal from "@Components/modal";
import { useVariousDeposits } from './useVariousDeposits';
import { UseVariousDepositsForm } from './UseVariousDepositsForm';
import { ModalSearchDocuments } from '@Components/modalSearch';
import { ModalSelectAdvance } from './ModalSelectAdvance';

const SEARCH_COLUMNS = [
  { label: 'table.column.date', field: 'date', width: '11%', type: 'date' },
  { label: 'table.column.reference', field: 'referenceCode', width: '20%' },
  { label: 'table.column.customer', field: 'customerName', width: '34%' },
  { label: 'page.variousDeposits.input.description', field: 'description', width: '20%' },
  { label: 'table.column.value', field: 'value', width: '15%', type: 'number' }
];

const VariousDeposits = (props) => {
  const { setLoading, canEditPosted } = props;

  const {
    propsToControlPanel, propsToModalViewPdf, formStateIndex, onInputChangeIndex, listDocto, listBanks, listAccount, costCenters,
    listCustomer, formValidationIndex, sendForm, openModalViewDeposits, setOpenModalViewDeposits,
    fnViewDeposit, openModalAdvance, setOpenModalAdvance, pendingAdvances,
    fnSelectAdvance, fnApplyAdvance, fnRemoveAdvance, isPosted, propsToMsgEditPosted, propsToMsgDelete
  } = useVariousDeposits({ setLoading, canEditPosted });

  const propsToDepositsForm = {
    formStateIndex, onInputChangeIndex, listDocto, listBanks, listAccount, costCenters, listCustomer,
    formValidationIndex, sendForm, fnSelectAdvance, fnRemoveAdvance, isPosted, canEditPosted
  }

  const propsToModalViewDeposits = {
    ModalContent: ModalSearchDocuments,
    title: "page.variousDeposits.modal.title.viewDeposits",
    open: openModalViewDeposits,
    setOpen: setOpenModalViewDeposits,
    maxWidth: 'lg',
    data: { url: 'banks/process/deposits/search', columns: SEARCH_COLUMNS, onSelect: fnViewDeposit }
  }

  const propsToModalAdvance = {
    ModalContent: ModalSelectAdvance,
    title: "page.variousDeposits.modal.title.advance",
    open: openModalAdvance,
    setOpen: setOpenModalAdvance,
    maxWidth: 'lg',
    data: { pendingAdvances, fnApplyAdvance }
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-5" />
              <UseVariousDepositsForm {...propsToDepositsForm} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalViewDeposits} />
      <Modal {...propsToModalViewPdf} />
      <Modal {...propsToModalAdvance} />
      <Confirmation {...propsToMsgEditPosted} />
      <Confirmation {...propsToMsgDelete} />
    </>
  );
}
export default VariousDeposits;
