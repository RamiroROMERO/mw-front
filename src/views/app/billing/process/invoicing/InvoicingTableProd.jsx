import { Row, Form, Button, Table } from 'reactstrap';
import { SimpleTable } from '@Components/SimpleTable/SimpleTable';
import { useIntl } from 'react-intl';
import { formatNumber } from "@Helpers/Utils";
import { Colxx } from '@Components/common/CustomBootstrap';
import { ContainerWithLabel } from '@Components/containerWithLabel';

const InvoicingTable = (props) => {
  // Un solo hook: antes cada texto llamaba a `IntlMessages` (un hook) y varios dentro de condiciones y de un `.map`, lo que cambiaba el orden de los hooks.
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const { invoiceDetail, subTotalValue, discount, subTotExeValue, subTotExoValue, subtotTaxValue, taxValueInvoice, total,
    fnDeleteProduct, fnEditProduct, isInvoiceSaved, fnOpenChangeProduct, canChangeProduct } = props;

  const columns = [
    { title: 'page.invoicing.table.code', field: 'productCode', className: 'd-md-none-table-cell', rowHeader: true },
    { title: 'page.invoicing.input.descriptionProd', field: 'description', rowHeader: true },
    { title: 'page.invoicing.input.qtyProd', field: 'qty', align: 'right', className: 'd-xxs-none-table-cell', cell: (item) => formatNumber(item.qty) },
    { title: 'page.invoicing.input.priceProd', field: 'price', align: 'right', className: 'd-xs-none-table-cell', cell: (item) => formatNumber(item.price) },
    { title: 'page.invoicing.input.subtotal', field: 'subtotal', align: 'right', className: 'd-md-none-table-cell', cell: (item) => formatNumber(item.subtotal) },
    { title: 'page.invoicing.input.discValue', field: 'discountValue', align: 'right', className: 'd-xs-none-table-cell', cell: (item) => formatNumber(item.discountValue) },
    { title: 'page.invoicing.input.taxValue', field: 'taxValue', align: 'right', className: 'd-md-none-table-cell', cell: (item) => formatNumber(item.taxValue) },
    { title: 'page.invoicing.input.totalProd', field: 'total', align: 'right', cell: (item) => formatNumber(item.total) },
    {
      title: 'page.invoicing.options', field: 'options', align: 'right',
      cell: (item) => (
        <>
          {!isInvoiceSaved && (
            <>
              <Button type="button" className="btn-circle-table me-1" color="outline-primary" title={t("button.edit")} onClick={() => { fnEditProduct(item) }}>
                <i className='bi bi-pencil' />
              </Button>
              <Button type="button" className="btn-circle-table" color="outline-danger" title="Eliminar" onClick={() => { fnDeleteProduct(item) }}>
                <i className='bi bi-trash' />
              </Button>
            </>
          )}
          {isInvoiceSaved && canChangeProduct && (
            <Button type="button" className="btn-circle-table" color="outline-primary" title={t("page.invoicing.modal.changeProduct.title")} onClick={() => { fnOpenChangeProduct(item) }}>
              <i className='bi bi-arrow-left-right' />
            </Button>
          )}
        </>
      )
    }
  ]

  return (
    <>
      <Form>
        <Row className="mt-2">
          <Colxx xxs="12">
            <ContainerWithLabel label="page.invoicing.title.invoiceDetail">
              <Row>
                <Colxx xxs="12">
                  <SimpleTable columns={columns} data={invoiceDetail} size='sm' rowIdPrefix='tr-table-invoiceDetail' />
                </Colxx>
              </Row>
              <Row className="mt-4">
                <Colxx xxs="12">
                  <Table bordered hover size='sm'>
                    <thead>
                      <tr>
                        <th>{t("page.invoicing.input.subtotal2")}</th>
                        <th className='d-sm-none-table-cell'>{t("page.invoicing.input.discount")}</th>
                        <th className='d-md-none-table-cell'>{t("page.invoicing.input.exempt")}</th>
                        <th className='d-md-none-table-cell'>{t("page.invoicing.input.exonerated")}</th>
                        <th className='d-md-none-table-cell'>{t("page.invoicing.input.taxed")}</th>
                        <th>{t("page.invoicing.input.taxes")}</th>
                        <th>{t("page.invoicing.input.total")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td align='right'>{formatNumber(subTotalValue, 'L. ')}</td>
                        <td className='d-sm-none-table-cell' align='right'>{formatNumber(discount, 'L. ')}</td>
                        <td className='d-md-none-table-cell' align='right'>{formatNumber(subTotExeValue, 'L. ')}</td>
                        <td className='d-md-none-table-cell' align='right'>{formatNumber(subTotExoValue, 'L. ')}</td>
                        <td className='d-md-none-table-cell' align='right'>{formatNumber(subtotTaxValue, 'L. ')}</td>
                        <td align='right'>{formatNumber(taxValueInvoice, 'L. ')}</td>
                        <td align='right'><strong>{formatNumber(total, 'L. ')}</strong></td>
                      </tr>
                    </tbody>
                  </Table>
                </Colxx>
              </Row>
            </ContainerWithLabel>
          </Colxx>
        </Row>
      </Form>
    </>
  )
}

export default InvoicingTable;