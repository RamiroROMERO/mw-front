import { Card, CardBody, Row } from 'reactstrap';
import ControlPanel from '@Components/controlPanel';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import Confirmation from '@Containers/ui/confirmationMsg';
import Modal from "@Components/modal";
import { useTransferAccounts } from './useTransferAccounts';
import { UseTransferAccountsForm } from './UseTransferAccountsForm';
import { ModalSearchDocuments } from '@Components/modalSearch';

const SEARCH_COLUMNS = [
  { label: 'table.column.date', field: 'date', width: '11%', type: 'date' },
  { label: 'page.transferAccounts.select.originAccount', field: 'bankCodeIn', width: '15%' },
  { label: 'page.transferAccounts.select.destinationAccount', field: 'bankCodeOut', width: '15%' },
  { label: 'page.variousDeposits.input.description', field: 'description', width: '39%' },
  { label: 'table.column.value', field: 'value', width: '15%', type: 'number' }
];

const TrasferBetweenAccounts = (props) => {
  const { setLoading } = props;

  const {
    propsToControlPanel, propsToModalViewPdf, formStateIndex, onInputChangeIndex, listDocIn, listDocOut, listBanks,
    formValidationIndex, sendForm, openModalView, setOpenModalView, fnViewTransfer,
    propsToMsgDelete
  } = useTransferAccounts({ setLoading });

  const propsToTransferForm = {
    formStateIndex, onInputChangeIndex, listDocIn, listDocOut, listBanks, formValidationIndex, sendForm
  }

  const propsToModalView = {
    ModalContent: ModalSearchDocuments,
    title: "page.transferAccounts.modal.title.view",
    open: openModalView,
    setOpen: setOpenModalView,
    maxWidth: 'lg',
    data: { url: 'banks/process/transferInter/search', columns: SEARCH_COLUMNS, onSelect: fnViewTransfer }
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-5" />
              <UseTransferAccountsForm {...propsToTransferForm} />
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
export default TrasferBetweenAccounts;
