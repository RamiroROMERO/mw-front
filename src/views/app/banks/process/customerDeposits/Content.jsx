import { Card, CardBody, Row } from 'reactstrap';
import ControlPanel from '@Components/controlPanel';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import Confirmation from '@Containers/ui/confirmationMsg';
import Modal from "@Components/modal";
import { useCustomerDeposits } from './useCustomerDeposits';
import { UseCustomerDepositsForm } from './UseCustomerDepositsForm';
import { DepositLinesTable } from './DepositLinesTable';
import { ModalSelectInvoices } from './ModalSelectInvoices';
import { ModalSearchDocuments } from '@Components/modalSearch';

const SEARCH_COLUMNS = [
  { label: 'table.column.date', field: 'date', width: '11%', type: 'date' },
  { label: 'page.customerDeposits.input.depositNumber', field: 'depositNumber', width: '20%' },
  { label: 'page.variousDeposits.input.description', field: 'description', width: '44%' },
  { label: 'table.column.value', field: 'value', width: '15%', type: 'number' }
];

const CustomerDeposits = (props) => {
  const { setLoading } = props;

  const {
    propsToControlPanel, propsToModalViewPdf, formStateIndex, onInputChangeIndex, listDocto, listBanks, listAccount,
    listCustomer, formValidationIndex, sendForm, lines, fnUpdateLine, fnRemoveLine,
    fnOpenInvoicesPicker, openModalInvoices, setOpenModalInvoices, pendingInvoices, fnApplyInvoice,
    openModalView, setOpenModalView, fnViewDeposit, propsToMsgDelete, isApplied, totals, problem, costCenters, centersRequired
  } = useCustomerDeposits({ setLoading });

  const propsToDepositForm = {
    formStateIndex, onInputChangeIndex, listDocto, listBanks, listCustomer, listAccount, costCenters, centersRequired, formValidationIndex, sendForm, isApplied, problem
  }

  const propsToLinesTable = {
    lines, listAccount, fnUpdateLine, fnRemoveLine, fnOpenInvoicesPicker, isApplied, totals, problem
  }

  const propsToModalInvoices = {
    ModalContent: ModalSelectInvoices,
    title: "page.customerDeposits.modal.title.pendingInvoices",
    open: openModalInvoices,
    setOpen: setOpenModalInvoices,
    maxWidth: 'lg',
    data: { pendingInvoices, fnApplyInvoice }
  }

  const propsToModalView = {
    ModalContent: ModalSearchDocuments,
    title: "page.customerDeposits.modal.title.view",
    open: openModalView,
    setOpen: setOpenModalView,
    maxWidth: 'lg',
    data: { url: 'banks/process/customerDeposits/search', columns: SEARCH_COLUMNS, onSelect: fnViewDeposit }
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-5" />
              <UseCustomerDepositsForm {...propsToDepositForm} />
              <DepositLinesTable {...propsToLinesTable} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalInvoices} />
      <Modal {...propsToModalView} />
      <Modal {...propsToModalViewPdf} />
      <Confirmation {...propsToMsgDelete} />
    </>
  );
}
export default CustomerDeposits;
