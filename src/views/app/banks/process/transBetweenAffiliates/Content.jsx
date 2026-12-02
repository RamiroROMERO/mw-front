import { Card, CardBody, Row } from 'reactstrap';
import ControlPanel from '@Components/controlPanel';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import Confirmation from '@Containers/ui/confirmationMsg';
import Modal from "@Components/modal";
import { useTransferAffiliates } from './useTransferAffiliates';
import { UseTransferAffiliatesForm } from './UseTransferAffiliatesForm';
import { ModalSearchDocuments } from '@Components/modalSearch';

const SEARCH_COLUMNS = [
  { label: 'table.column.date', field: 'date', width: '15%', type: 'date' },
  { label: 'page.variousDeposits.input.description', field: 'description', width: '45%' },
  { label: 'table.column.reference', field: 'referenceIn', width: '20%' },
  { label: 'table.column.value', field: 'value', width: '20%', type: 'number' }
];

const TrasferBetweenAffiliates = (props) => {
  const { setLoading } = props;

  const {
    propsToControlPanel, formStateIndex, onInputChangeIndex, listDocIn, listBanks, listAffiliates,
    formValidationIndex, sendForm, openModalView, setOpenModalView, fnViewTransfer,
    propsToMsgDelete
  } = useTransferAffiliates({ setLoading });

  const propsToForm = {
    formStateIndex, onInputChangeIndex, listDocIn, listBanks, listAffiliates, formValidationIndex, sendForm
  }

  const propsToModalView = {
    ModalContent: ModalSearchDocuments,
    title: "page.transferAffiliates.modal.title.view",
    open: openModalView,
    setOpen: setOpenModalView,
    maxWidth: 'lg',
    data: { url: 'banks/process/transfersIntercompany/search', columns: SEARCH_COLUMNS, onSelect: fnViewTransfer }
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-5" />
              <UseTransferAffiliatesForm {...propsToForm} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalView} />
      <Confirmation {...propsToMsgDelete} />
    </>
  );
}
export default TrasferBetweenAffiliates;
