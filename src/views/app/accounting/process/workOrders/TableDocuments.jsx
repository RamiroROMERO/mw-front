import { Colxx } from "@Components/common/CustomBootstrap";
import { formatNumber, validFloat } from "@Helpers/Utils";
import { useEffect, useState } from "react";
import { Row } from "reactstrap";
import { SimpleTable } from "@Components/SimpleTable/SimpleTable";

const TableDocuments = (props) =>{
  const {listDocuments} = props;
  const [totalDocuments, setTotalDocuments] = useState(0);

  useEffect(()=>{
    const sumTotal = listDocuments.map(item => validFloat(item.total)).reduce((prev, curr) => prev + curr, 0);
    setTotalDocuments(sumTotal);
  },[listDocuments]);

  const columns = [
    { title: 'page.workOrders.table.documents.date', field: 'date', rowHeader: true },
    { title: 'page.workOrders.table.documents.documentCode', field: 'documentCode', rowHeader: true, cell: (item) => item.setDocument?.title },
    { title: 'page.workOrders.table.documents.documentId', field: 'documentId', className: 'd-xs-none-table-cell' },
    { title: 'page.workOrders.table.documents.subtotal', field: 'subtotal', align: 'right', className: 'd-sm-none-table-cell', cell: (item) => formatNumber(item.subtotal) },
    { title: 'page.workOrders.table.documents.discount', field: 'discount', align: 'right', className: 'd-md-none-table-cell', cell: (item) => formatNumber(item.discount) },
    { title: 'page.workOrders.table.documents.valTax', field: 'valTax', align: 'right', className: 'd-md-none-table-cell', cell: (item) => formatNumber(item.valTax) },
    { title: 'page.workOrders.table.documents.total', field: 'total', align: 'right', className: 'd-md-none-table-cell', cell: (item) => formatNumber(item.total) }
  ];
  const footer = (
    <tfoot>
      <tr>
        <td colSpan={6} align='right'><b>TOTAL</b></td>
        <td align="right"><b>{totalDocuments}</b></td>
      </tr>
    </tfoot>
  );

  return(
    <>
      <Row>
        <Colxx xxs="12">
          <SimpleTable columns={columns} data={listDocuments} size="sm" wrap={false} rowIdPrefix="tr-table-orderDetail" footer={footer} />
        </Colxx>
      </Row>
    </>
  )
}

export default TableDocuments;