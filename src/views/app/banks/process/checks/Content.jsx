import { useState } from 'react';
import { Card, CardBody, Row } from 'reactstrap';
import ControlPanel from '@Components/controlPanel';
import ScreenAttachments from '@Components/attachments/ScreenAttachments';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import Confirmation from '@Containers/ui/confirmationMsg';
import { useChecks } from './useChecks';
import { UseChecksForm } from './UseChecksForm';
import { useChecksDetail } from './useChecksDetail';
import { UseDetailForm } from './UseDetailForm';
import { FooterForm } from './FooterForm';
import Modal from "@Components/modal";
import { ModalSearchDocuments } from '@Components/modalSearch';
import { ModalPrintCheck } from './ModalPrintCheck';
import { ModalExpenses } from './ModalExpenses';
import { ModalViewRequest } from '../checkRequest/ModalViewRequest';
import { ModalAnticiped } from './ModalAnticiped';
import { ModalCxp } from './ModalCxp';
import { ModalCxc } from './ModalCxc';

const SEARCH_COLUMNS = [
  { label: 'table.column.date', field: 'date', width: '11%', type: 'date' },
  { label: 'table.column.numCheck', field: 'checkNumber', width: '10%' },
  { label: 'table.column.bank', field: 'bankCode', width: '10%', hideOnMobile: true },
  { label: 'table.column.beneficiary', field: 'providerName', width: '29%' },
  { label: 'table.column.value', field: 'value', width: '10%', type: 'number' }
];

const Checks = (props) => {
  const { setLoading } = props;
  const [lines, setLines] = useState([]);
  const [editingLineIndex, setEditingLineIndex] = useState(null);

  const {
    propsToControlPanel, propsToModalViewPdf, previewPdf, formStateIndex, onInputChangeIndex, listDocto, listBanks,
    listProvider, listCurrencyName, formValidationIndex, sendForm, openModalViewChecks, setOpenModalViewChecks,
    fnViewCheck, openModalPrintCheck, setOpenModalPrintCheck, openModalViewRequest, setOpenModalViewRequest,
    pendingRequests, fnSelectRequest,
    openModalExpenses, setOpenModalExpenses, dataExpenses, openModalAnticiped, setOpenModalAnticiped,
    openModalCxc, setOpenModalCxc, openModalCxp, setOpenModalCxp, propsToMsgVoid,
    cxpPayments, fnRemoveCxpPayment, pendingCxp, fnGetPendingCxp, fnApplyCxpPayment,
    openModalUnpaidBill, setOpenModalUnpaidBill
  } = useChecks({ setLoading, lines, setLines, setEditingLineIndex });

  const {
    formStateDetail, onInputChangeDetail, listAccount, costCenters, setLineCenters, accountFormat, formValidationDetail, sendFormDetail,
    fnAddItem, fnEditLine, fnRemoveLine
  } = useChecksDetail({ setLoading, lines, setLines, editingLineIndex, setEditingLineIndex });

  const propsToChecksForm = {
    formStateIndex, onInputChangeIndex, listDocto, listBanks, listProvider, listCurrencyName, formValidationIndex, sendForm
  }

  const propsToDetailForm = {
    formStateDetail, onInputChangeDetail, listAccount, costCenters, setLineCenters, accountFormat, formValidationDetail, sendFormDetail, fnAddItem,
    lines, fnEditLine, fnRemoveLine, editingLineIndex
  }

  const propsToFoterForm = {
    lines
  }

  const propsToModalViewChecks = {
    ModalContent: ModalSearchDocuments,
    title: "page.checks.modal.title.viewChecks",
    open: openModalViewChecks,
    setOpen: setOpenModalViewChecks,
    maxWidth: 'lg',
    data: { url: 'banks/process/checks/search', columns: SEARCH_COLUMNS, onSelect: fnViewCheck }
  }

  const propsToModalPrintCheck = {
    ModalContent: ModalPrintCheck,
    title: "page.checks.modal.title.printCheck",
    open: openModalPrintCheck,
    setOpen: setOpenModalPrintCheck,
    maxWidth: 'xs',
    data: {
      dataExpenses,
      checkId: formStateIndex.id,
      checkNumber: formStateIndex.checkNumber,
      previewPdf,
      city: formStateIndex.city,
      setLoading
    }
  }

  const propsToModalExpenses = {
    ModalContent: ModalExpenses,
    title: "page.checks.modal.title.expenses",
    open: openModalExpenses,
    setOpen: setOpenModalExpenses,
    maxWidth: 'lg',
    data: {
    }
  }

  const propsToModalAnticiped = {
    ModalContent: ModalAnticiped,
    title: "page.checks.modal.title.anticiped",
    open: openModalAnticiped,
    setOpen: setOpenModalAnticiped,
    maxWidth: 'md',
    data: {
      listProvider
    }
  }

  const propsToModalViewRequest = {
    ModalContent: ModalViewRequest,
    title: "page.checkRequest.modal.checkRequest.title",
    open: openModalViewRequest,
    setOpen: setOpenModalViewRequest,
    maxWidth: 'lg',
    data: {
      dataList: pendingRequests,
      fnViewRequest: fnSelectRequest
    }
  }

  const propsToModalCxp = {
    ModalContent: ModalCxp,
    title: "page.checks.modal.title.Cxp",
    open: openModalCxp,
    setOpen: setOpenModalCxp,
    maxWidth: 'lg',
    data: {
      cxpPayments, fnRemoveCxpPayment, openModalUnpaidBill, setOpenModalUnpaidBill,
      pendingCxp, fnGetPendingCxp, fnApplyCxpPayment, providerId: formStateIndex.providerId
    }
  }

  const propsToModalCxc = {
    ModalContent: ModalCxc,
    title: "page.checks.modal.title.cxc",
    open: openModalCxc,
    setOpen: setOpenModalCxc,
    maxWidth: 'lg',
    data: {
    }
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-5" />
              <UseChecksForm {...propsToChecksForm} />
              <UseDetailForm {...propsToDetailForm} />
              <FooterForm {...propsToFoterForm} />
              <ScreenAttachments documentType="BANK_CHECK" documentId={formStateIndex.id} privilege="05.02.003" />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalViewChecks} />
      <Modal {...propsToModalPrintCheck} />
      <Modal {...propsToModalViewPdf} />
      <Modal {...propsToModalViewRequest} />
      <Modal {...propsToModalExpenses} />
      <Modal {...propsToModalAnticiped} />
      <Modal {...propsToModalCxp} />
      <Modal {...propsToModalCxc} />
      <Confirmation {...propsToMsgVoid} />
    </>
  );
}
export default Checks;
