import { useState } from 'react'
import { sumTotals } from './ticketPurchaseRules';

export const useDetailTable = ({ ticketDetail, setTicketDetail, onBulkForm, onBulkFormDeta, setOpenModalLine }) => {

  const [dataItem, setDataItem] = useState({});
  const [openMsgDelete, setOpenMsgDelete] = useState(false);

  // Carga la línea en la modal para editarla (sin mutar la línea del grid).
  const fnEditProduct = (itemProd) => {
    onBulkFormDeta({ ...itemProd, idProd: itemProd.id });
    setOpenModalLine(true);
  }

  const fnDeleteProduct = (itemProd) => {
    setDataItem(itemProd);
    setOpenMsgDelete(true);
  }

  const fnDeleteOkProduct = () => {
    const newArray = ticketDetail.filter((item) => item.id !== dataItem.id);
    setTicketDetail(newArray);
    onBulkForm({ valueTotal: sumTotals(newArray) });
    setOpenMsgDelete(false);
  }

  return (
    {
      openMsgDelete,
      setOpenMsgDelete,
      fnEditProduct,
      fnDeleteProduct,
      fnDeleteOkProduct
    }
  )
}
