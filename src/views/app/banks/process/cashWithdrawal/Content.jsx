import { Card, CardBody, Row } from 'reactstrap';
import ControlPanel from '@Components/controlPanel';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import Confirmation from '@Containers/ui/confirmationMsg';
import Modal from "@Components/modal";
import { useCashWithdrawal } from './useCashWithdrawal';
import { UseCashWithdrawalForm } from './UseCashWithdrawalForm';
import { ModalSearchDocuments } from '@Components/modalSearch';

const SEARCH_COLUMNS = [
  { label: 'table.column.date', field: 'date', width: '15%', type: 'date' },
  { label: 'table.column.reference', field: 'referenceCode', width: '25%' },
  { label: 'page.variousDeposits.input.description', field: 'description', width: '40%' },
  { label: 'table.column.value', field: 'value', width: '20%', type: 'number' }
];

const CashWithdrawal = (props) => {
  const { setLoading } = props;

  const {
    propsToControlPanel, formStateIndex, onInputChangeIndex, listDocto, listBanks, listAccount, costCenters,
    formValidationIndex, sendForm, openModalView, setOpenModalView, fnViewWithdrawal,
    propsToMsgDelete, propsToModalViewPdf
  } = useCashWithdrawal({ setLoading });

  const propsToForm = {
    formStateIndex, onInputChangeIndex, listDocto, listBanks, listAccount, costCenters, formValidationIndex, sendForm
  }

  const propsToModalView = {
    ModalContent: ModalSearchDocuments,
    title: "page.cashWithdrawal.modal.title.view",
    open: openModalView,
    setOpen: setOpenModalView,
    maxWidth: 'lg',
    data: { url: 'banks/process/cashOut/search', columns: SEARCH_COLUMNS, onSelect: fnViewWithdrawal }
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-5" />
              <UseCashWithdrawalForm {...propsToForm} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalView} />
      <Modal {...propsToModalViewPdf} />
      <Confirmation {...propsToMsgDelete} />
    </>
  );
}
export default CashWithdrawal;
