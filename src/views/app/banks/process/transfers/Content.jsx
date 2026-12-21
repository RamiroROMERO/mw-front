import { useState } from 'react';
import { Card, CardBody, Row } from 'reactstrap';
import ControlPanel from '@Components/controlPanel';
import ScreenAttachments from '@Components/attachments/ScreenAttachments';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import Confirmation from '@Containers/ui/confirmationMsg';
import { useTransfers } from './useTransfers';
import { UseTransfersForm } from './UseTransfersForm';
import { useTransfersDetail } from './useTransfersDetail';
import { UseDetailForm } from './UseDetailForm';
import { FooterForm } from './FooterForm';
import Modal from "@Components/modal";
import { ModalSearchDocuments } from '@Components/modalSearch';
import { ModalCxp } from './ModalCxp';
import { ModalCxc } from './ModalCxc';
import { ModalViewRequest } from '../checkRequest/ModalViewRequest';

const SEARCH_COLUMNS = [
  { label: 'table.column.date', field: 'date', width: '11%', type: 'date' },
  { label: 'page.transfers.table.numberTransfer', field: 'checkNumber', width: '10%' },
  { label: 'table.column.bank', field: 'bankCode', width: '10%', hideOnMobile: true },
  { label: 'table.column.beneficiary', field: 'providerName', width: '29%' },
  { label: 'table.column.value', field: 'value', width: '10%', type: 'number' }
];

const Transfers = (props) => {
  const { setLoading } = props;
  const [lines, setLines] = useState([]);
  const [editingLineIndex, setEditingLineIndex] = useState(null);

  const {
    propsToControlPanel, propsToModalViewPdf, formStateIndex, onInputChangeIndex, valueStatus, listDocto, listBanks, listProvider, listCustomer,
    listCurrencyName, listAccountTypes, formValidationIndex, sendForm, openModalViewTransfers,
    setOpenModalViewTransfers, fnViewTransfer, openModalCxp, setOpenModalCxp,
    openModalCxc, setOpenModalCxc, propsToMsgDelete,
    cxpPayments, fnRemoveCxpPayment, pendingCxp, fnGetPendingCxp, fnApplyCxpPayment,
    openModalUnpaidBill, setOpenModalUnpaidBill,
    cxcPayments, fnRemoveCxcPayment, pendingCxc, fnGetPendingCxc, fnApplyCxcPayment,
    openModalUnpaidInvoice, setOpenModalUnpaidInvoice,
    openModalViewRequest, setOpenModalViewRequest, pendingRequests, fnSelectRequest
  } = useTransfers({ setLoading, lines, setLines, setEditingLineIndex });

  const {
    formStateDetail, onInputChangeDetail, listAccount, costCenters, setLineCenters, accountFormat, formValidationDetail, sendFormDetail,
    fnAddItem, fnEditLine, fnRemoveLine
  } = useTransfersDetail({ setLoading, lines, setLines, editingLineIndex, setEditingLineIndex });

  const propsToTransfersForm = {
    formStateIndex, onInputChangeIndex, listDocto, listBanks, listProvider, listCurrencyName, listAccountTypes,
    formValidationIndex, sendForm, valueStatus
  }

  const propsToDetailForm = {
    formStateDetail, onInputChangeDetail, listAccount, costCenters, setLineCenters, accountFormat, formValidationDetail, sendFormDetail, fnAddItem,
    lines, fnEditLine, fnRemoveLine, editingLineIndex
  }

  const propsToFoterForm = {
    lines
  }

  const propsToModalViewTransfers = {
    ModalContent: ModalSearchDocuments,
    title: "page.transfers.modal.title.viewTransfers",
    open: openModalViewTransfers,
    setOpen: setOpenModalViewTransfers,
    maxWidth: 'lg',
    data: { url: 'banks/process/transfers/search', columns: SEARCH_COLUMNS, onSelect: fnViewTransfer }
  }

  const propsToModalCxp = {
    ModalContent: ModalCxp,
    title: "page.transfers.modal.title.Cxp",
    open: openModalCxp,
    setOpen: setOpenModalCxp,
    maxWidth: 'lg',
    data: {
      cxpPayments, fnRemoveCxpPayment, openModalUnpaidBill, setOpenModalUnpaidBill,
      pendingCxp, fnGetPendingCxp, fnApplyCxpPayment
    }
  }

  const propsToModalCxc = {
    ModalContent: ModalCxc,
    title: "page.transfers.modal.title.cxc",
    open: openModalCxc,
    setOpen: setOpenModalCxc,
    maxWidth: 'lg',
    data: {
      cxcPayments, fnRemoveCxcPayment, openModalUnpaidInvoice, setOpenModalUnpaidInvoice,
      pendingCxc, fnGetPendingCxc, fnApplyCxcPayment, listCustomer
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

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-5" />
              <UseTransfersForm {...propsToTransfersForm} />
              <UseDetailForm {...propsToDetailForm} />
              <FooterForm {...propsToFoterForm} />
              <ScreenAttachments documentType="BANK_TRANSFER" documentId={formStateIndex.id} privilege="05.02.005" />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalViewTransfers} />
      <Modal {...propsToModalViewPdf} />
      <Modal {...propsToModalCxp} />
      <Modal {...propsToModalCxc} />
      <Modal {...propsToModalViewRequest} />
      <Confirmation {...propsToMsgDelete} />
    </>
  );
}
export default Transfers;
