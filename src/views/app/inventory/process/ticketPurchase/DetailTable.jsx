import Confirmation from '@Containers/ui/confirmationMsg';
import { Colxx } from '@Components/common/CustomBootstrap'
import { Button, Row } from 'reactstrap'
import { SimpleTable } from '@Components/SimpleTable/SimpleTable'
import { formatNumber } from '@Helpers/Utils'
import { InputField } from '@Components/inputFields'
import { useDetailTable } from './useDetailTable'

const DetailTable = ({ valueTotal, notes, onInputChange, ticketDetail, setTicketDetail, onBulkForm, onBulkFormDeta, setOpenModalLine, processed }) => {

  const { openMsgDelete, setOpenMsgDelete, fnEditProduct, fnDeleteProduct, fnDeleteOkProduct } = useDetailTable({ ticketDetail, setTicketDetail, onBulkForm, onBulkFormDeta, setOpenModalLine });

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
    { title: 'page.purchaseOrders.input.total', field: 'total', align: 'right', cell: (item) => formatNumber(item.total) },
    {
      title: 'page.invoicing.options', field: 'options', align: 'right',
      cell: (item) => (processed ? null : (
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
      <Row>
        <Colxx xxs="12">
          <SimpleTable columns={columns} data={ticketDetail} size='sm' rowIdPrefix='tr-table-ticketDetail' />
        </Colxx>
      </Row>
      <Row>
        <Colxx xxs="12" md="9">
          <InputField
            name="notes"
            label='input.observations'
            value={notes}
            onChange={onInputChange}
            type="textarea"
            disabled={processed}
          />
        </Colxx>
        <Colxx xxs="12" md="3">
          <InputField
            name="valueTotal"
            label='input.total'
            value={formatNumber(valueTotal, "L. ", 2)}
            onChange={onInputChange}
            type="text"
            disabled
          />
        </Colxx>
      </Row>
      <Confirmation {...propsToMsgDeleteProd} />
    </>
  )
}

export default DetailTable
