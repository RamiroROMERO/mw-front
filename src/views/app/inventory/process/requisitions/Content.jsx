import { useState } from 'react';
import { Button, Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { useRequisitions } from './useRequisitions';
import { Separator } from '@Components/common/CustomBootstrap';
import ControlPanel from '@Components/controlPanel';
import Modal from "@Components/modal";
import Confirmation from '@Containers/ui/confirmationMsg';
import ModalVoidInvoice from '@Views/app/billing/process/pointSales/ModalVoidInvoice';
import FormRequisitions from './FormRequisitions';
import DetailTable from '../transactions/shared/DetailTable';
import ModalViewTransfers from '../transactions/shared/ModalViewTransfers';
import FooterTransferForm from '../transferToStores/FooterTransferForm';
import ModalSearchTransferProduct from '../transferToStores/ModalSearchTransferProduct';
import ModalTransferLine from '../transferToStores/ModalTransferLine';
import ModalAddManyProducts from '../transactions/shared/ModalAddManyProducts';
import { ensureSelectedEmployee } from './requisitionRules';
import DocumentCostCenters from '@Components/costCenter/DocumentCostCenters';
import { useIntl } from 'react-intl';

const Requisitions = ({ setLoading }) => {
  const intl = useIntl();
  const [requisitionDetail, setRequisitionDetail] = useState([]);

  const {
    propsToControlPanel, formState, onInputChange, listDocuments, listStores, listDestinations, listProjects,
    formValidation, sendForm, openModalViewRequisitions, setOpenModalViewRequisitions,
    onBulkForm, listAccounts, fnGetDataDetail, openMsgDeleteDocument, setOpenMsgDeleteDocument, fnOkDeleteDocument,
    disabled, isProcessed, isVoided, openMsgProcess, setOpenMsgProcess, fnProcessRequisition,
    openModalVoid, setOpenModalVoid, fnVoidRequisition, openModalAddMany, setOpenModalAddMany, fnAddManyLine,
    employees, onEmployeeSearch,
    propsToModalViewPdf,
    openModalSearch, setOpenModalSearch, openModalLine, setOpenModalLine, lineItem, editingLine, fnOpenSearch, fnSelectProduct, fnEditLine, fnAcceptLine,
    costCenters, centersRequired
  } = useRequisitions({ setLoading, requisitionDetail, setRequisitionDetail });

  const { notes, senderName, receiverName, sourceStoreId, documentCode, documentId, pdaNumber } = formState;

  const propsToFormRequisitions = {
    ...formState,
    onInputChange,
    listDocuments,
    listStores,
    listDestinations,
    listProjects,
    formValidation,
    sendForm,
    listAccounts,
    onBulkForm,
    disabled,
    isProcessed,
    isVoided,
    pdaNumber
  }

  const propsToDetailTable = {
    transferDetail: requisitionDetail,
    setTransferDetail: setRequisitionDetail,
    // La tabla "edita" entregando la línea: aquí abre la modal de cantidad (no hay formulario en línea).
    setBulkFormDeta: fnEditLine,
    disabled,
    showEmployee: Array.isArray(employees)
  }

  const propsToFooter = {
    senderName,
    receiverName,
    notes,
    onInputChange,
    formValidation,
    sendForm,
    disabled
  }

  const propsToModalSearchProduct = {
    ModalContent: ModalSearchTransferProduct,
    title: "page.transfersToStores.modal.searchProduct.title",
    open: openModalSearch,
    setOpen: setOpenModalSearch,
    maxWidth: 'lg',
    data: {
      url: 'inventory/process/requisitions/availableProducts',
      storeId: sourceStoreId,
      onSelectProduct: fnSelectProduct
    }
  }

  // El empleado de la línea sigue en las opciones aunque la búsqueda del servidor ya no lo traiga.
  const propsToModalLine = {
    ModalContent: ModalTransferLine,
    title: editingLine ? "page.transfersToStores.modal.line.editTitle" : "page.transfersToStores.modal.line.addTitle",
    open: openModalLine,
    setOpen: setOpenModalLine,
    maxWidth: 'md',
    data: {
      item: lineItem || {},
      isEdit: Boolean(editingLine),
      onAccept: fnAcceptLine,
      employees: employees ? ensureSelectedEmployee(employees, lineItem?.employeeId, lineItem?.employeeName) : null,
      onEmployeeSearch
    }
  }

  const propsToModalViewRequisitions = {
    ModalContent: ModalViewTransfers,
    title: "page.requisitions.modal.viewTransfers.title",
    open: openModalViewRequisitions,
    setOpen: setOpenModalViewRequisitions,
    maxWidth: "lg",
    data: { url: 'inventory/process/requisitions', onSelect: fnGetDataDetail }
  }

  const propsToModalAddMany = {
    ModalContent: ModalAddManyProducts,
    title: "page.transfersToStores.button.addMany",
    open: openModalAddMany,
    setOpen: setOpenModalAddMany,
    maxWidth: 'lg',
    data: {
      url: 'inventory/process/requisitions/availableProducts',
      storeId: sourceStoreId,
      employees,
      onEmployeeSearch,
      fnAddLine: fnAddManyLine
    }
  }

  const propsToMsgDeleteDocument = {
    open: openMsgDeleteDocument,
    setOpen: setOpenMsgDeleteDocument,
    fnOnOk: fnOkDeleteDocument,
    title: "alert.question.title"
  }

  const propsToModalVoid = {
    ModalContent: ModalVoidInvoice,
    title: "button.cancel2",
    open: openModalVoid,
    setOpen: setOpenModalVoid,
    maxWidth: 'md',
    data: {
      invoiceNumber: `${documentCode}-${documentId}`,
      fnConfirm: fnVoidRequisition
    }
  }

  const propsToMsgProcess = {
    open: openMsgProcess,
    setOpen: setOpenMsgProcess,
    fnOnOk: fnProcessRequisition,
    title: "msg.question.processRequisition.title"
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-4" />
              <FormRequisitions {...propsToFormRequisitions} />
              <DocumentCostCenters costCenters={costCenters} required={centersRequired} disabled={disabled} />
              {!disabled && (
                <Row className="mb-3">
                  <Colxx xxs="12">
                    <Button color="primary" onClick={fnOpenSearch}>
                      <i className="bi bi-plus-lg" /> {intl.formatMessage({ id: 'button.addProduct' })}
                    </Button>
                  </Colxx>
                </Row>
              )}
              <DetailTable {...propsToDetailTable} />
              <FooterTransferForm {...propsToFooter} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalSearchProduct} />
      {openModalLine && <Modal {...propsToModalLine} />}
      <Modal {...propsToModalViewRequisitions} />
      <Modal {...propsToModalVoid} />
      <Modal {...propsToModalViewPdf} />
      <Modal {...propsToModalAddMany} />
      <Confirmation {...propsToMsgDeleteDocument} />
      <Confirmation {...propsToMsgProcess} />
    </>
  );
}
export default Requisitions;