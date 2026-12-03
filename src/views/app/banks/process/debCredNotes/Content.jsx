import { Card, CardBody, Row } from 'reactstrap';
import ControlPanel from '@Components/controlPanel';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import Confirmation from '@Containers/ui/confirmationMsg';
import Modal from "@Components/modal";
import { useDebCredNotes } from './useDebCredNotes';
import { UseDebCredNotesForm } from './UseDebCredNotesForm';
import { ModalSearchDocuments } from '@Components/modalSearch';

const SEARCH_COLUMNS = [
  { label: 'table.column.date', field: 'date', width: '11%', type: 'date' },
  { label: 'table.column.reference', field: 'referenceCode', width: '25%' },
  { label: 'page.debCredNotes.input.reason', field: 'description', width: '44%' },
  { label: 'table.column.value', field: 'value', width: '20%', type: 'number' }
];

const DebCredNotes = (props) => {
  const { setLoading } = props;

  const {
    propsToControlPanel, propsToModalViewPdf, formStateIndex, onInputChangeIndex, listDocto, listBanks, listAccount, costCenters,
    formValidationIndex, sendForm, openModalView, setOpenModalView, fnViewNote,
    propsToMsgDelete
  } = useDebCredNotes({ setLoading });

  const propsToForm = {
    formStateIndex, onInputChangeIndex, listDocto, listBanks, listAccount, costCenters, formValidationIndex, sendForm
  }

  const propsToModalView = {
    ModalContent: ModalSearchDocuments,
    title: "page.debCredNotes.modal.title.view",
    open: openModalView,
    setOpen: setOpenModalView,
    maxWidth: 'lg',
    data: { url: 'banks/process/debCred/search', columns: SEARCH_COLUMNS, onSelect: fnViewNote }
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-5" />
              <UseDebCredNotesForm {...propsToForm} />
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
export default DebCredNotes;
