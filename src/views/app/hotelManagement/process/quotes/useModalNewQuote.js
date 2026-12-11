import { API_URLS } from '@Helpers/APIUrl';
import { request, buildUrl } from '@Helpers/core';
import { validFloat, validInt } from '@Helpers/Utils';
import { RandomCodeGenerator } from '@Helpers/UuIdGenerator';
import { useForm } from '@Hooks';
import { useEffect, useState } from 'react'
import DateHelper from '@Helpers/DateHelper';
import createNotification from "@Containers/ui/Notifications";

export const useModalNewQuote = ({ currentItem, setLoading, fnGetData, listCustomers, listRooms, setOpen, fnPrintPdf }) => {
  const [sendForm, setSendForm] = useState(false);
  const [sendFormDeta, setSendFormDeta] = useState(false);
  const [detailQuote, setDetailQuote] = useState([]);
  const [itemsDeleted, setItemsDeleted] = useState([]);
  const [currentDetail, setCurrentDetail] = useState({});
  const [openMsgDelete, setOpenMsgDelete] = useState(false);

  const validation = {
    date: [(val) => val !== "", "msg.required.input.date"],
    dni: [(val) => String(val ?? "").trim() !== "" && String(val).trim() !== "0", "msg.required.input.dni"],
    name: [(val) => val !== "", "msg.required.select.customer"],
    phone: [(val) => String(val ?? "").trim() !== "", "msg.required.input.phone"],
    checkInDate: [(val) => val !== "", "msg.required.input.checkInDate"],
    checkOutDate: [(val) => val !== "", "msg.required.input.checkOutDate"]
  }

  const { formState, onInputChange, onBulkForm, formValidation, isFormValid } = useForm({
    id: currentItem?.id || 0,
    date: currentItem?.date || "",
    customerId: currentItem?.customerId || 0,
    dni: currentItem?.dni || "",
    name: currentItem?.name || "",
    phone: currentItem?.phone || "",
    email: currentItem?.email || "",
    checkInDate: currentItem?.checkInDate || "",
    checkOutDate: currentItem?.checkOutDate || "",
    subtotal: currentItem?.subtotal || 0,
    percentDiscount: currentItem?.percentDiscount || 0,
    discount: currentItem?.discount || 0,
    percentTax1: currentItem?.percentTax1 || 15,
    valueTax1: currentItem?.valueTax1 || 0,
    percentTax2: currentItem?.percentTax2 || 4,
    valueTax2: currentItem?.valueTax2 || 0,
    total: currentItem?.total || 0,
    usdChange: currentItem?.usdChange || 0
  }, validation);

  const validationDeta = {
    roomId: [(val) => validFloat(val) > 0, "msg.required.select.room"],
    qtyNight: [(val) => validFloat(val) > 0, "msg.required.input.totalNights"],
    qtyRooms: [(val) => validFloat(val) > 0, "msg.required.input.qtyRooms"]
  }

  const { formState: formStateDeta, onInputChange: onInputChangeDeta, onResetForm: onResetFormDeta, onBulkForm: onBulkFormDeta, formValidation: formValidationDeta, isFormValid: isFormValidDeta } = useForm({
    id: currentDetail?.id || 0,
    idFather: currentDetail?.idFather || 0,
    roomId: currentDetail?.roomId || 0,
    qtyNight: currentDetail?.qtyNight || 1,
    qtyRooms: currentDetail?.qtyRooms || 1,
    priceUsd: currentDetail?.priceUsd || 0,
    priceLps: currentDetail?.priceLps || 0,
    subtotalUsd: currentDetail?.subtotalUsd || 0,
    subtotalLps: currentDetail?.subtotalLps || 0,
    notes:  currentDetail?.notes || "",
  }, validationDeta);

  const {id, customerId, checkInDate, checkOutDate, subtotal, percentDiscount, discount, percentTax1, valueTax1, percentTax2, valueTax2, usdChange} = formState;

  const {id: idDetail, roomId, qtyNight, qtyRooms, priceUsd, priceLps, subtotalUsd, subtotalLps, notes} = formStateDeta;

  const onQtyNightChange = e => {
    const valueQtyNight = e.target.value;

    const subtotal1 = validFloat(priceLps) * validFloat(valueQtyNight) * validFloat(qtyRooms);
    const subtotal2 = validFloat(priceUsd) * validFloat(valueQtyNight) * validFloat(qtyRooms);

    const newValues = {
      qtyNight: valueQtyNight,
      subtotalLps: subtotal1,
      subtotalUsd: subtotal2
    }

    onBulkFormDeta(newValues);
  }

  const onQtyRoomsChange = e => {
    const valueQtyRooms = e.target.value;

    const subtotal1 = validFloat(priceLps) * validFloat(qtyNight) * validFloat(valueQtyRooms);
    const subtotal2 = validFloat(priceUsd) * validFloat(qtyNight) * validFloat(valueQtyRooms);

    const newValues = {
      qtyRooms: valueQtyRooms,
      subtotalLps: subtotal1,
      subtotalUsd: subtotal2
    }

    onBulkFormDeta(newValues);
  }

  const onPriceLpsChange = e => {
    const valuePriceLps = e.target.value;

    const subtotal1 = validFloat(valuePriceLps) * validFloat(qtyNight) * validFloat(qtyRooms);
    const valueUsd = validFloat(valuePriceLps) / validFloat(usdChange);

    const newValues = {
      priceLps: valuePriceLps,
      priceUsd: validFloat(valueUsd,2),
      subtotalLps: subtotal1,
    }

    onBulkFormDeta(newValues);
  }

  const onPriceUsdChange = e => {
    const valuePriceUsd = e.target.value;

    const subtotal2 = validFloat(valuePriceUsd) * validFloat(qtyNight) * validFloat(qtyRooms);

    const newValues = {
      priceUsd: valuePriceUsd,
      subtotalUsd: subtotal2,
    }

    onBulkFormDeta(newValues);
  }

  const onUsdChange = e => {
    const valueUsd = validFloat(priceLps) / validFloat(e.target.value);
    const subtotal2 = validFloat(valueUsd) * validFloat(qtyNight) * validFloat(qtyRooms);

    const newValues = {
      priceUsd: validFloat(valueUsd, 2),
      subtotalUsd: subtotal2
    }

    onBulkForm({usdChange: e.target.value});
    onBulkFormDeta(newValues);
  }

  const onCheckInDate = e => {
    const dateValue = e.target.value;

    const daysDiff = DateHelper.diff(checkOutDate, dateValue, 'day');

    const newInDate = {
      checkInDate: dateValue
    }
    onBulkForm(newInDate);
    onBulkFormDeta(
      { qtyNight: validInt(daysDiff) }
    );
  }

  const onCheckOutDate = e => {
    const dateValue = e.target.value;

    const daysDiff = DateHelper.diff(dateValue, checkInDate, 'day');

    const newOutDate = {
      checkOutDate: dateValue
    }
    onBulkForm(newOutDate);
    onBulkFormDeta(
      { qtyNight: validInt(daysDiff) }
    );
  }

  const onDiscountPercentChange = e => {
    const discountValue = validFloat((e.target.value * subtotal) / 100);
    const tax = validFloat((percentTax1 * (subtotal - discountValue)) / 100);
    const otherTax = validFloat((percentTax2 * (subtotal - discountValue)) / 100);
    const totalCost = validFloat(subtotal - discountValue) + validFloat(tax) + validFloat(otherTax);
    const newDiscount = {
      discount: discountValue,
      valueTax1: tax,
      valueTax2: otherTax,
      total: totalCost,
      percentDiscount: e.target.value
    }
    onBulkForm(newDiscount);
  }

  const onTaxPercentChange = e => {
    const tax = validFloat((e.target.value * (subtotal - discount)) / 100);
    const totalCost = validFloat(subtotal - discount) + validFloat(tax) + validFloat(valueTax2);
    const newTaxPercent = {
      valueTax1: tax,
      total: totalCost,
      percentTax1: e.target.value
    }
    onBulkForm(newTaxPercent);
  }

  const onOtherTaxPercentChange = e => {
    const taxOther = validFloat((e.target.value * (subtotal - discount)) / 100);
    const totalCost = validFloat(subtotal - discount) + validFloat(valueTax1) + validFloat(taxOther);
    const newTaxPercent = {
      valueTax2: taxOther,
      total: totalCost,
      percentTax2: e.target.value
    }
    onBulkForm(newTaxPercent);
  }

  const fnSave = () => {
    setSendForm(true);
    if (!isFormValid) {
      return;
    }

    if(detailQuote.length === 0){
      createNotification('warning', 'msg.required.detailQuote.quoteHotel', 'alert.warning.title');
      return
    }

    formState.usdChange = validFloat(usdChange)

    const data = {
      quote: formState,
      details: detailQuote,
      deleteDetails: itemsDeleted
    }

    setLoading(true);
    request.POST(API_URLS.HOTEL_PROC_QUOTES_FULL, data, (resp) => {
      fnGetData();
      setOpen(false);
      setDetailQuote([]);
      fnPrintPdf(resp.data.quote);
      setLoading(false);
    }, () => {
      setLoading(false);
    });
  }

  const fnViewDetail = () => {
    setLoading(true);
    request.GET(buildUrl(`${API_URLS.HOTEL_PROC_QUOTE_DETAIL}`, { idFather: id }), (resp) => {
      const data = resp.data.map(item => {
        item.idTemp = item.id
        item.roomName = item?.roomData?.typeData?.name || ""
        return item
      });
      setDetailQuote(data);
      setLoading(false);
    }, () => {
      setLoading(false);
    });
  }

  const fnAddDetail = () => {
    setSendFormDeta(true);
    if (!isFormValidDeta) {
      return;
    }

    const filterRooms = listRooms.find(item => item.id === roomId);

    const tempCode = RandomCodeGenerator();
    const newItem = {
      id: idDetail,
      idTemp: tempCode,
      roomId,
      roomName: filterRooms?.label || "",
      qtyNight,
      qtyRooms,
      priceUsd: validFloat(priceUsd),
      priceLps: validFloat(priceLps),
      subtotalUsd: validFloat(subtotalUsd),
      subtotalLps: validFloat(subtotalLps),
      notes
    }

    const filterDetail = detailQuote.filter(item => item.id !== formStateDeta.id);

    setDetailQuote([...filterDetail, newItem]);
    onResetFormDeta();
    setCurrentDetail({});
    setSendFormDeta(false);
  }

  const fnDeleteDetail = (item) => {
    const id = item?.idTemp || item.id;
    setCurrentDetail({idTemp: id});
    setOpenMsgDelete(true);
  }

  const fnOkDeleteDetail = () => {
    const filterDetail = detailQuote.filter(item => item.idTemp !== currentDetail.idTemp);
    const filterItemDeleted = detailQuote.find(item => item.id === currentDetail.idTemp);

    setDetailQuote(filterDetail);
    filterItemDeleted?setItemsDeleted([...itemsDeleted, filterItemDeleted.id]):setItemsDeleted([...itemsDeleted])
    setCurrentDetail({});
    setOpenMsgDelete(false);
  }

  const fnEditDetail = (item) => {
    onBulkFormDeta(item);
  }

  useEffect(() => {
    if(validInt(customerId)>0){
      const filter = listCustomers.find(item => item.id === customerId);

      const newCust = {
        dni: filter?.rtn || "",
        name: filter?.name || "",
        phone: filter?.phone || "",
        email: filter?.email || ""
      }

      onBulkForm(newCust);
    }
  }, [customerId]);

  useEffect(() => {
    const filterRooms = listRooms.find(item => item.id === roomId);
    const rate = filterRooms?.rate || 0
    const subtotal = rate * qtyNight * qtyRooms;
    const valueUsd = validFloat(usdChange)>0 ? rate / validFloat(usdChange) : priceUsd;
    const subtotalUSD = valueUsd * qtyNight * qtyRooms;

    const daysDiff = DateHelper.diff(checkOutDate, checkInDate, 'day');

    const newRoom = {
      qtyNight: validInt(daysDiff),
      priceLps: filterRooms?.rate || 0,
      subtotalLps: subtotal,
      priceUsd: valueUsd,
      subtotalUsd: subtotalUSD
    }

    onBulkFormDeta(newRoom);
  }, [roomId]);

  useEffect(() => {
    //actualizar totales
    const subtotalLpsQuote = detailQuote.map(item => validFloat(item.subtotalLps)).reduce((prev, curr) => prev + curr, 0);

    const discountValue = validFloat((percentDiscount * subtotalLpsQuote) / 100);
    const tax = validFloat((percentTax1 * (subtotalLpsQuote - discount)) / 100);
    const otherTax = validFloat((percentTax2 * (subtotalLpsQuote - discount)) / 100);
    const totalCost = validFloat(subtotalLpsQuote - discount) + validFloat(tax) + validFloat(otherTax);

    const newTotals = {
      subtotal: subtotalLpsQuote,
      discount: discountValue,
      valueTax1: tax,
      valueTax2: otherTax,
      total: totalCost
    }

    onBulkForm(newTotals);

  }, [detailQuote]);

  useEffect(() => {
    if(validInt(id)>0){
      fnViewDetail();
    }
  }, [id]);

  const propsToMsgDeleteDetail = {
    open: openMsgDelete,
    setOpen: setOpenMsgDelete,
    fnOnOk: fnOkDeleteDetail,
    title: "alert.question.title",
    fnOnNo: () => setCurrentDetail({})
  }

  return (
    {
      detailQuote,
      formState,
      formValidation,
      onInputChange,
      sendForm,
      formStateDeta,
      formValidationDeta,
      onInputChangeDeta,
      onQtyNightChange,
      onQtyRoomsChange,
      onPriceLpsChange,
      onPriceUsdChange,
      onUsdChange,
      onDiscountPercentChange,
      onTaxPercentChange,
      onOtherTaxPercentChange,
      onCheckInDate,
      onCheckOutDate,
      sendFormDeta,
      fnSave,
      fnAddDetail,
      fnEditDetail,
      fnDeleteDetail,
      propsToMsgDeleteDetail
    }
  )
}
