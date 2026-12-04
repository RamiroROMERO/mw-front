import { useState } from 'react';
import { Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { Separator } from '@Components/common/CustomBootstrap';
import ControlPanel from '@Components/controlPanel';
import Modal from "@Components/modal";
import Confirmation from '@Containers/ui/confirmationMsg';
import ModalViewProd from '../../settings/productsCatalog/ModalViewProd';
import ModalViewOrders from '../purchaseOrders/ModalViewOrders';
import { useAccountingActive } from './useAccountingActive';
import { useTicketPurchase } from './useTicketPurchase';
import ApprovalPanel from '@Components/approvals/ApprovalPanel';
import { useTicketDetail } from './useTicketDetail';
import DetailProduct from './DetailProduct';
import ModalTicketLine from './ModalTicketLine';
import FormTicket from './FormTicket';
import DetailTable from './DetailTable';
import ModalViewTickets from './ModalViewTickets';
import ModalTicketSettings from './ModalTicketSettings';
import ModalTicketPurchaseReport from './ModalTicketPurchaseReport';
import ModalBulkLoadOptions from './ModalBulkLoadOptions';
import CostCenterFields from '@Components/costCenter/CostCenterFields';

const TicketPurchase = ({ setLoading }) => {
  const [ticketDetail, setTicketDetail] = useState([]);
  // Contabilidad activa (mw_setting.cont_menu): sin ella no hay almacén, cuenta, "Al Inventario" ni Contabilizar (igual que el legacy).
  const accountingActive = useAccountingActive();

  const {
    formStateDeta, onInputChangeDeta, openModalProducts, setOpenModalProducts, fnViewProducts, fnAddLine, openModalLine, setOpenModalLine, fnSelectProduct, onBulkFormDeta,
    sendFormDeta, setSendFormDeta, formValidationDeta, isFormValidDeta, onResetFormDeta
  } = useTicketDetail({ accountingActive });

  const {
    propsToControlPanel, formState, onInputChange, approvalVersion, listDocuments, listProviders, listPaymentTypes, listAccounts, costSettings, centersRequired, listStores,
    onBulkForm, sendForm, formValidation, processed, openModalViewTicket, setOpenModalViewTickets, dataOrders, dataTickets,
    openModalViewOrders, setOpenModalViewOrders, fnViewOrder, fnViewTicket, openMsgAccountDocument, setOpenMsgAccountDocument,
    fnOkAccountDocument, openMsgGenCai, setOpenMsgGenCai, fnOkGenCai, openMsgCancelDocument, setOpenMsgCancelDocument, fnOkCancelDocument, openModalSettings,
    propsToModalViewPdf, setOpenModalSettings, openModalReport, setOpenModalReport, openModalBulkLoad, setOpenModalBulkLoad, fnConfirmBulkLoad
  } = useTicketPurchase({ setLoading, setTicketDetail, ticketDetail, onResetFormDeta, accountingActive });

  const propToFormTicket = {
    ...formState,
    onInputChange,
    listDocuments,
    listProviders,
    listPaymentTypes,
    sendForm,
    formValidation,
    processed
  }

  // La captura de la línea es una modal: la pantalla principal solo tiene el botón, la tabla y los totales.
  const propsToDetailProduct = { fnAddLine, processed }

  // Un borrador de línea sin aceptar se descarta al cerrar la modal (X, Salir o clic fuera).
  const propsToModalLine = {
    ModalContent: ModalTicketLine,
    title: formStateDeta.idProd > 0 ? 'page.ticketPurchase.modal.line.titleEdit' : 'page.ticketPurchase.modal.line.titleAdd',
    open: openModalLine,
    setOpen: (value) => {
      setOpenModalLine(value);
      if (!value) { onResetFormDeta(); setSendFormDeta(false); }
    },
    maxWidth: 'md',
    data: {
      line: formStateDeta,
      listAccounts,
      listStores,
      onInputChangeDeta,
      fnViewProducts,
      onBulkFormDeta,
      onResetFormDeta,
      onBulkForm,
      ticketDetail,
      setTicketDetail,
      sendFormDeta,
      setSendFormDeta,
      formValidationDeta,
      isFormValidDeta,
      accountingActive
    }
  }

  const propsToDetailTable = {
    ...formState,
    onInputChange,
    ticketDetail,
    setTicketDetail,
    onBulkForm,
    onBulkFormDeta,
    setOpenModalLine,
    processed
  }

  // ModalViewProd pide el catálogo por páginas (con búsqueda en el servidor) y entrega la fila elegida a `fnSelectItem`.
  const propsToModalViewProd = {
    ModalContent: ModalViewProd,
    title: "page.productsCatalog.modal.viewProduct.title",
    open: openModalProducts,
    setOpen: setOpenModalProducts,
    maxWidth: 'lg',
    data: {
      fnSelectItem: fnSelectProduct
    }
  }

  const propsToModalViewTickets = {
    ModalContent: ModalViewTickets,
    title: "page.ticketPurchase.modal.viewTickets.title",
    open: openModalViewTicket,
    setOpen: setOpenModalViewTickets,
    maxWidth: 'lg',
    data: {
      dataTickets,
      fnViewTicket
    }
  }

  const propsToModalViewOrders = {
    ModalContent: ModalViewOrders,
    title: "page.purchaseOrders.modal.viewOrder.title",
    open: openModalViewOrders,
    setOpen: setOpenModalViewOrders,
    maxWidth: 'lg',
    data: {
      dataOrders,
      fnViewOrder
    }
  }

  const propsToModalSettings = {
    ModalContent: ModalTicketSettings,
    title: "page.ticketPurchase.modal.settings.title",
    open: openModalSettings,
    setOpen: setOpenModalSettings,
    maxWidth: 'sm',
    data: {}
  }

  const propsToModalReport = {
    ModalContent: ModalTicketPurchaseReport,
    title: "page.ticketPurchase.modal.report.title",
    open: openModalReport,
    setOpen: setOpenModalReport,
    maxWidth: 'md',
    data: {}
  }

  const propsToModalBulkLoad = {
    ModalContent: ModalBulkLoadOptions,
    title: "page.ticketPurchase.modal.bulkLoad.title",
    open: openModalBulkLoad,
    setOpen: setOpenModalBulkLoad,
    maxWidth: 'md',
    data: {
      listStores,
      listAccounts,
      fnConfirmBulkLoad
    }
  }

  const propsToMsgGenCai = {
    open: openMsgGenCai,
    setOpen: setOpenMsgGenCai,
    fnOnOk: fnOkGenCai,
    title: "msg.question.genCai.title"
  }

  const propsToMsgAccountDocument = {
    open: openMsgAccountDocument,
    setOpen: setOpenMsgAccountDocument,
    fnOnOk: fnOkAccountDocument,
    title: "msg.question.accountDocument.title"
  }

  const propsToMsgCancelDocument = {
    open: openMsgCancelDocument,
    setOpen: setOpenMsgCancelDocument,
    fnOnOk: fnOkCancelDocument,
    title: "msg.question.cancel.document.title"
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-4" />
              <FormTicket {...propToFormTicket} />
              {centersRequired && (
                <Row>
                  <CostCenterFields dimensions={costSettings.dimensions} value={formState.costCenters} onChange={(centers) => onBulkForm({ costCenters: centers })} disabled={processed} size={{ xxs: 12, sm: 6 }} />
                </Row>
              )}
              <DetailProduct {...propsToDetailProduct} />
              <DetailTable {...propsToDetailTable} />
              <div className="mt-3"><ApprovalPanel documentType="TICKET" documentId={formState.id} refreshKey={approvalVersion} /></div>
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalLine} />
      <Modal {...propsToModalViewProd} />
      <Modal {...propsToModalViewTickets} />
      <Modal {...propsToModalViewOrders} />
      <Modal {...propsToModalSettings} />
      <Modal {...propsToModalReport} />
      <Modal {...propsToModalBulkLoad} />
      <Modal {...propsToModalViewPdf} />
      <Confirmation {...propsToMsgGenCai} />
      <Confirmation {...propsToMsgAccountDocument} />
      <Confirmation {...propsToMsgCancelDocument} />
    </>
  );
}
export default TicketPurchase;
