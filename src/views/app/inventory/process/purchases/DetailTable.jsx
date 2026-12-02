import { Colxx } from '@Components/common/CustomBootstrap'
import { Button, Row } from 'reactstrap'
import { SimpleTable } from '@Components/SimpleTable/SimpleTable'
import { formatNumber } from '@Helpers/Utils'
import Confirmation from '@Containers/ui/confirmationMsg';
import useDetailTable from './useDetailTable';

const DetailTable = ({purchaseDetail, setPurchaseDetail, setBulkForm, setBulkFormDeta, setOpenModalLine, locked = false}) => {

  const {openMsgDelete, setOpenMsgDelete, fnEditProduct, fnDeleteProduct, fnDeleteOkProduct} = useDetailTable({purchaseDetail, setPurchaseDetail, setBulkForm, setBulkFormDeta, setOpenModalLine});

  const propsToMsgDeleteProd = {
    open: openMsgDelete,
    setOpen: setOpenMsgDelete,
    fnOnOk: fnDeleteOkProduct,
    title: "alert.question.title"
  }

  const columns = [
    { title: 'page.purchaseOrders.input.productCode', field: 'productCode', className: 'd-md-none-table-cell', rowHeader: true },
    { title: 'page.purchaseOrders.input.nameProduct', field: 'nameProduct', rowHeader: true },
    { title: 'page.purchaseOrders.input.qty', field: 'qty', align: 'right', className: 'd-xxs-none-table-cell', cell: (item) => formatNumber(item.qty) },
    { title: 'page.purchaseOrders.input.price', field: 'price', align: 'right', className: 'd-xs-none-table-cell', cell: (item) => formatNumber(item.price) },
    { title: 'page.purchaseOrders.input.subTotal', field: 'subTotal', align: 'right', className: 'd-md-none-table-cell', cell: (item) => formatNumber(item.subTotal) },
    { title: 'page.purchaseOrders.input.discount', field: 'discount', align: 'right', className: 'd-xs-none-table-cell', cell: (item) => formatNumber(item.discount) },
    { title: 'page.purchaseOrders.input.tax', field: 'taxValue', align: 'right', className: 'd-md-none-table-cell', cell: (item) => formatNumber(item.taxValue) },
    { title: 'page.purchaseOrders.input.total', field: 'total', align: 'right', cell: (item) => formatNumber(item.total) },
    {
      title: 'page.invoicing.options', field: 'options', align: 'right',
      cell: (item) => (locked ? null : (
        <>
            <Button type="button" className="btn-circle-table" color="outline-warning" title="Editar" onClick={() => { fnEditProduct(item) }}>
              <i className='bi bi-pencil' />
            </Button>
            <Button type="button" className="btn-circle-table" color="outline-danger" title="Eliminar" onClick={() => { fnDeleteProduct(item) }}>
              <i className='bi bi-trash' />
            </Button>
          </>
      ))
    }
  ]

  return (
    <>
    <Row className='mt-3'>
      <Colxx xxs="12">
        <SimpleTable columns={columns} data={purchaseDetail} size='sm' rowIdPrefix='tr-table-purchaseDetail' />
      </Colxx>
    </Row>
    <Confirmation {...propsToMsgDeleteProd}/>
    </>
  )
}

export default DetailTable