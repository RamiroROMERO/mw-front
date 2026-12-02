import { useState } from 'react';
import { Card, CardBody, Row } from 'reactstrap';
import ControlPanel from '@Components/controlPanel';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import Confirmation from '@Containers/ui/confirmationMsg';
import { useChecks } from './useChecks';
import { UseChecksForm } from './UseChecksForm';
import { useChecksDetail } from './useChecksDetail';
import { UseDetailForm } from './UseDetailForm';
import { FooterForm } from './FooterForm';
import Modal from "@Components/modal";
import { ModalViewCheck } from './ModalViewCheck';
import { ModalPrintCheck } from './ModalPrintCheck';
import { ModalExpenses } from './ModalExpenses';
import { ModalViewRequest } from '../checkRequest/ModalViewRequest';
import { ModalAnticiped } from './ModalAnticiped';
import { ModalCxp } from './ModalCxp';
import { ModalCxc } from './ModalCxc';

const Checks = (props) => {
  const { setLoading } = props;
  const [lines, setLines] = useState([]);
  const [editingLineIndex, setEditingLineIndex] = useState(null);

  const {
    propsToControlPanel, propsToModalViewPdf, previewPdf, formStateIndex, onInputChangeIndex, listDocto, listBanks,
    listProvider, listCurrencyName, formValidationIndex, sendForm, openModalViewChecks, setOpenModalViewChecks,
    dataChecks, fnViewCheck, openModalPrintCheck, setOpenModalPrintCheck, openModalViewRequest, setOpenModalViewRequest,
    pendingRequests, fnSelectRequest,
    openModalExpenses, setOpenModalExpenses, dataExpenses, openModalAnticiped, setOpenModalAnticiped,
    openModalCxc, setOpenModalCxc, openModalCxp, setOpenModalCxp, propsToMsgVoid,
    cxpPayments, fnRemoveCxpPayment, pendingCxp, fnGetPendingCxp, fnApplyCxpPayment,
    openModalUnpaidBill, setOpenModalUnpaidBill
  } = useChecks({ setLoading, lines, setLines, setEditingLineIndex });

  const {
    formStateDetail, onInputChangeDetail, listAccount, accountFormat, formValidationDetail, sendFormDetail,
    fnAddItem, fnEditLine, fnRemoveLine
  } = useChecksDetail({ setLoading, lines, setLines, editingLineIndex, setEditingLineIndex });

  const propsToChecksForm = {
    formStateIndex, onInputChangeIndex, listDocto, listBanks, listProvider, listCurrencyName, formValidationIndex, sendForm
  }

  const propsToDetailForm = {
    formStateDetail, onInputChangeDetail, listAccount, accountFormat, formValidationDetail, sendFormDetail, fnAddItem,
    lines, fnEditLine, fnRemoveLine, editingLineIndex
  }

  const propsToFoterForm = {
    lines
  }

  const propsToModalViewChecks = {
    ModalContent: ModalViewCheck,
    title: "page.checks.modal.title.viewChecks",
    open: openModalViewChecks,
    setOpen: setOpenModalViewChecks,
    maxWidth: 'lg',
    data: {
      dataChecks,
      fnViewCheck
    }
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
