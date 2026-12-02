import { useState } from 'react';
import { Button, ModalBody, ModalFooter, Row } from 'reactstrap';
import { SimpleTable } from '@Components/SimpleTable/SimpleTable';
import { Colxx } from '@Components/common/CustomBootstrap';
import { IntlMessages, formatNumber } from '@Helpers/Utils';

const ModalUnpaidBill = ({ data, setOpen }) => {
  const { dataPending, fnConfirm } = data;
  const [selected, setSelected] = useState([]);

  const toggleRow = (row) => {
    setSelected((current) => (
      current.some((item) => item.documentCode === row.documentCode)
        ? current.filter((item) => item.documentCode !== row.documentCode)
        : [...current, row]
    ));
  }

  const columns = [
    {
      header: '', field: 'selected', width: 5,
      cell: (item) => <input type="checkbox" checked={selected.some((sel) => sel.documentCode === item.documentCode)} readOnly />
    },
    { title: 'table.column.date', field: 'date' },
    { title: 'table.column.noInvoice', field: 'documentCode' },
    { title: 'page.creditNotesProv.modal.unpaidBills.invoiceBalance', field: 'balance', align: 'right', cell: (item) => formatNumber(item.balance) }
  ];

  const fnAccept = () => {
    fnConfirm(selected);
    setSelected([]);
  }

  return (
    <>
      <ModalBody>
        <Row>
          <Colxx xxs="12">
            <SimpleTable columns={columns} data={dataPending} size="sm" wrap={false} rowIdPrefix="pending" onRowClick={toggleRow} />
          </Colxx>
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button color="primary" onClick={fnAccept} disabled={selected.length === 0}>
          <i className="bi bi-check-lg" /> {IntlMessages("button.accept")}
        </Button>
        <Button color="danger" onClick={() => setOpen(false)}>
          <i className="bi bi-box-arrow-right" />{` ${IntlMessages('button.exit')}`}
        </Button>
      </ModalFooter>
    </>
  );
}

export default ModalUnpaidBill;
