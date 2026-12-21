import { Button, ModalBody, ModalFooter, Row } from 'reactstrap'
import { formatNumber, IntlMessages } from '@Helpers/Utils'
import { Colxx } from '@Components/common/CustomBootstrap';
import { ContainerWithLabel } from '@Components/containerWithLabel';
import { InputField } from '@Components/inputFields';
import { SimpleTable } from '@Components/SimpleTable/SimpleTable';
import TableButton from '@Components/tableButtons';
import Modal from '@Components/modal';
import Confirmation from '@Containers/ui/confirmationMsg';
import { useModalDetail } from './useModalDetail';
import ModalAddProduct from './ModalAddProduct';
import ModalEditProduct from './ModalEditProduct';
import ModalEditService from './ModalEditService';

const ModalDetail = ({data, setOpen}) => {
  const {currentItem, setLoading, listStores} = data;

  const {
    data: detailRows, fnEditItem, fnDeleteItem, totals, listBillingAreas, closed, canEditPrice, fnAddProduct, fnAddService, fnPrintDocument, propsToModalViewPdf, openModalAddProduct, setOpenModalAddProduct,
    openModalAddService, setOpenModalAddService, openModalEditProduct, setOpenModalEditProduct,
    openModalEditService, setOpenModalEditService,
    currentDetailItem, fnSaveEditProduct, propsToMsgDelete, fnGetDataDetail
  } = useModalDetail({setLoading, currentItem});

  // Un evento cerrado no admite cambios en sus consumos: sin botones por fila.
  const columns = [
    { title: 'table.column.code', field: 'productCode', width: 12 },
    { title: 'table.column.description', field: 'description', width: 28 },
    { title: 'table.column.type', field: 'typeName', width: 12 },
    { title: 'table.column.qty', field: 'quantity', width: 10, type: 'number' },
    { title: 'table.column.price', field: 'price', width: 10, type: 'number' },
    { title: 'table.column.total', field: 'total', width: 10, type: 'number' },
    ...(closed ? [] : [{
      title: 'table.column.options', field: 'options', width: 10, align: 'right', className: 'text-nowrap',
      cell: (item) => (
        <>
          <TableButton color="warning" icon="pencil" fnOnClick={() => fnEditItem(item)} />
          <TableButton color="danger" icon="trash" fnOnClick={() => fnDeleteItem(item)} />
        </>
      )
    }])
  ];

  const propsToModalAddProduct = {
    ModalContent: ModalAddProduct,
    title: "page.events.modalAddProduct.title",
    open: openModalAddProduct,
    setOpen: setOpenModalAddProduct,
    maxWidth: 'lg',
    data: {
      setLoading,
      listAreas: listBillingAreas,
      listStores,
      currentItem,
      fnGetDataDetail,
      type: 1
    }
  }

  const propsToModalAddService = {
    ModalContent: ModalAddProduct,
    title: "page.events.modalAddService.title",
    open: openModalAddService,
    setOpen: setOpenModalAddService,
    maxWidth: 'lg',
    data: {
      setLoading,
      listAreas: listBillingAreas,
      listStores,
      currentItem,
      fnGetDataDetail,
      type: 2
    }
  }

  const propsToModalEditProduct = {
    ModalContent: ModalEditProduct,
    title: "page.events.modalEditProduct.title",
    open: openModalEditProduct,
    setOpen: setOpenModalEditProduct,
    maxWidth: 'sm',
    data: {
      currentItem: currentDetailItem,
      canEditPrice,
      fnSave: fnSaveEditProduct
    }
  }

  const propsToModalEditService = {
    ModalContent: ModalEditService,
    title: "page.events.modalEditService.title",
    open: openModalEditService,
    setOpen: setOpenModalEditService,
    maxWidth: 'lg',
    data: {
      currentItem: currentDetailItem,
      event: currentItem,
      setLoading,
      fnGetDataDetail
    }
  }

  return (
    <>
      <ModalBody>
        <Row>
          <Colxx xxs={12}>
            <ContainerWithLabel label="label.title.patient">
              <Row>
                <Colxx xxs={12} xs={5} md={4} xl={2}>
                  <InputField
                    name="codeFilePhysic"
                    label="input.codePhysic"
                    value={currentItem?.hospExpedient?.code || ''}
                    disabled
                  />
                </Colxx>
                <Colxx xxs={12} xs={7} md={8} xl={3}>
                  <InputField
                    name="dni"
                    label="input.dni"
                    value={currentItem?.hospExpedient?.dni || ''}
                    disabled
                  />
                </Colxx>
                <Colxx xxs={12} xs={12} md={8} xl={5}>
                  <InputField
                    name="namePatient"
                    label="input.name"
                    value={currentItem?.hospExpedient?.name || ''}
                    disabled
                  />
                </Colxx>
                <Colxx xxs={12} xs={5} md={4} xl={2}>
                  <InputField
                    name="id"
                    label="input.noEvent"
                    value={currentItem?.id || 0}
                    disabled
                  />
                </Colxx>
              </Row>
            </ContainerWithLabel>
          </Colxx>
        </Row>
        <Row className="mb-3">
          <Colxx xxs={12} className="div-action-button-container">
            <Button color="primary" onClick={fnAddProduct} disabled={closed}>
              <i className="bi bi-bag-plus"/> {IntlMessages("button.addProduct")}
            </Button>
            <Button color="info" onClick={fnAddService} disabled={closed}>
              <i className="bi bi-clipboard-plus"/> {IntlMessages("button.addService")}
            </Button>
            <Button color="secondary" onClick={fnPrintDocument}>
              <i className="iconsminds-printer"/> {IntlMessages("button.print")}
            </Button>
          </Colxx>
        </Row>
        <Row>
          <Colxx xxs={12}>
            <SimpleTable columns={columns} data={detailRows} size="sm" wrap={false} rowIdPrefix="event-detail" />
          </Colxx>
        </Row>
        <Row>
          <Colxx xxs={12}>
            <h6 className="text-end">{`${IntlMessages("page.events.totals.consumption")}: ${formatNumber(totals.total, '', 2)}`}</h6>
            <h6 className="text-end">{`${IntlMessages("page.events.totals.advances")}: ${formatNumber(totals.advances, '', 2)}`}</h6>
            <h5 className="text-end">{`${IntlMessages("page.events.totals.balance")}: ${formatNumber(totals.balance, '', 2)}`}</h5>
          </Colxx>
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button color="danger" onClick={()=>{setOpen(false)}} >
          <i className="bi bi-box-arrow-right"/>{`${IntlMessages('button.exit')}`}
        </Button>
      </ModalFooter>
      <Modal {...propsToModalAddProduct}/>
      <Modal {...propsToModalAddService}/>
      <Modal {...propsToModalEditProduct}/>
      <Modal {...propsToModalEditService}/>
      <Modal {...propsToModalViewPdf}/>
      <Confirmation {...propsToMsgDelete}/>
    </>
  )
}

export default ModalDetail