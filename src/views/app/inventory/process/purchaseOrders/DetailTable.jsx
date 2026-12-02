import { useState } from 'react'
import { Colxx } from '@Components/common/CustomBootstrap'
import { Button, Row } from 'reactstrap'
import { SimpleTable } from '@Components/SimpleTable/SimpleTable'
import { formatNumber } from '@Helpers/Utils'
import Confirmation from '@Containers/ui/confirmationMsg';
import Modal from "@Components/modal";
import ModalEditItem from './ModalEditItem';

// Legacy Grid1: columnas visibles Código/Nombre/Marca/UM/Cantidad/Precio/Subtotal +
// Editar/Eliminar (Descuento, Impuesto, Total y Descripción existen en el cursor pero
// están ocultas en la grilla, Visible=.F. en Grid1.Column6/7/8/9).
const DetailTable = ({orderDetail, setOrderDetail, fnRecalculateTotals}) => {
  const [dataItem, setDataItem] = useState({});
  const [openMsgDelete, setOpenMsgDelete] = useState(false);
  const [openModalEdit, setOpenModalEdit] = useState(false);

  const fnDeleteProduct = (itemProd)=>{
    setDataItem(itemProd);
    setOpenMsgDelete(true);
  }

  const fnDeleteOkProduct = () =>{
    const newArray = orderDetail.filter((item) => item.id !== dataItem.id);
    setOrderDetail(newArray);
    fnRecalculateTotals(newArray);
    setOpenMsgDelete(false);
  }

  const fnEditProduct = (itemProd) => {
    setDataItem(itemProd);
    setOpenModalEdit(true);
  }

  const propsToMsgDeleteProd = {
    open: openMsgDelete,
    setOpen: setOpenMsgDelete,
    fnOnOk: fnDeleteOkProduct,
    title: "alert.question.title"
  }

  const propsToModalEdit = {
    ModalContent: ModalEditItem,
    title: "page.purchaseOrders.modal.editItem.title",
    open: openModalEdit,
    setOpen: setOpenModalEdit,
    maxWidth: "md",
    data: {
      item: dataItem,
      orderDetail,
      setOrderDetail,
      fnRecalculateTotals
    }
  }

  const columns = [
    { title: 'page.purchaseOrders.input.productCode', field: 'productCode', className: 'd-md-none-table-cell', rowHeader: true },
    { title: 'page.purchaseOrders.input.nameProduct', field: 'nameProduct', rowHeader: true },
    { title: 'page.purchaseOrders.input.brand', field: 'marca', className: 'd-xs-none-table-cell' },
    { title: 'page.purchaseOrders.input.unit', field: 'nameUM', className: 'd-xs-none-table-cell' },
    { title: 'page.purchaseOrders.input.qty', field: 'qty', align: 'right', className: 'd-xxs-none-table-cell', cell: (item) => formatNumber(item.qty) },
    { title: 'page.purchaseOrders.input.price', field: 'price', align: 'right', className: 'd-xs-none-table-cell', cell: (item) => formatNumber(item.price) },
    { title: 'page.purchaseOrders.input.subTotal', field: 'subTotal', align: 'right', cell: (item) => formatNumber(item.subTotal) },
    {
      title: 'page.invoicing.options', field: 'options', align: 'right',
      cell: (item) => (
        <>
            <Button type="button" className="btn-circle-table" color="primary" title="Editar" onClick={() => { fnEditProduct(item) }}>
              <i className='bi bi-pencil' />
            </Button>
            <Button type="button" className="btn-circle-table" color="danger" title="Eliminar" onClick={() => { fnDeleteProduct(item) }}>
              <i className='bi bi-trash' />
            </Button>
          </>
      )
    }
  ]

  return (
    <>
    <Row className='mt-3'>
      <Colxx xxs="12">
        <SimpleTable columns={columns} data={orderDetail} size='sm' rowIdPrefix='tr-table-orderDetail' />
      </Colxx>
    </Row>
    <Confirmation {...propsToMsgDeleteProd}/>
    <Modal {...propsToModalEdit} />
    </>
  )
}

export default DetailTable
