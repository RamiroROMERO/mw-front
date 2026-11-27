import { Colxx } from '@Components/common/CustomBootstrap'
import DateCalendar from '@Components/dateCalendar'
import { InputField } from '@Components/inputFields'
import { Checkbox } from '@Components/checkbox'
import { TaxPercentSelect } from '@Components/taxPercentSelect'
import { SimpleSelect } from '@Components/simpleSelect'
import { IntlMessages, formatNumber, validFloat, validInt } from '@Helpers/Utils'
import { useState } from 'react'
import { calculateLine, validateLine, cleanExpiration } from './purchaseOrderRules'
import { useForm } from '@Hooks'
import { Button, ModalBody, ModalFooter, Row } from 'reactstrap'

// Legacy Inv_OCModItem1.sc2 ("Editar Item"): permite ajustar Cantidad/Precio/%Descuento/
// %Impuesto/Exonerado de una línea ya agregada, recalculando Subtotal/Descuento/Impuesto/
// Total igual que Thisform.Refresh() del legacy. La misma modal agrega una línea nueva (`isNew`, al elegir un producto del catálogo; en ese caso también
// se elige la unidad de medida) y edita una ya agregada.
const ModalEditItem = ({ data, setOpen }) => {
  const { item, orderDetail, setOrderDetail, fnRecalculateTotals, isNew = false } = data;

  const { formState, setBulkForm } = useForm({
    productCode: item.productCode,
    nameProduct: item.nameProduct,
    qty: item.qty,
    price: item.price,
    subTotal: item.subTotal,
    percentDiscount: item.percentDiscount,
    discount: item.discount,
    percentTax: item.percentTax,
    tax: item.tax,
    total: item.total,
    isExonerated: !!item.isExonerated,
    undId: item.undId || 0,
    nameUM: item.nameUM || '',
    lotCode: item.lotCode || '',
    expirationDate: cleanExpiration(item.expirationDate)
  });
  const [sendForm, setSendForm] = useState(false);

  const { productCode, nameProduct, qty, price, subTotal, percentDiscount, discount, percentTax, tax, total, isExonerated, undId, nameUM, lotCode, expirationDate } = formState;
  const unitOptions = item.unitOptions || [];

  const onUnitChange = (e) => {
    const selectedId = validInt(e.target.value);
    const selected = unitOptions.find((option) => option.id === selectedId);
    setBulkForm({ undId: selectedId, nameUM: selected?.name || '' });
  };

  // Mismas reglas del back (purchaseOrderRules.js): el exonerado no paga impuesto.
  const fnRefresh = (values) => {
    const { subTotal: newSubTotal, discount: newDiscount, tax: newTax, total: newTotal } = calculateLine({ ...values, isExonerated });
    setBulkForm({
      ...values,
      subTotal: newSubTotal,
      discount: newDiscount,
      tax: newTax,
      total: newTotal
    });
  }

  const onQtyChange = (e) => fnRefresh({ qty: e.target.value, price, percentDiscount, percentTax });
  const onPriceChange = (e) => fnRefresh({ qty, price: e.target.value, percentDiscount, percentTax });
  const onDiscountChange = (e) => fnRefresh({ qty, price, percentDiscount: e.target.value, percentTax });
  const onTaxChange = (e) => fnRefresh({ qty, price, percentDiscount, percentTax: e.target.value });

  // Legacy (Checkbox_hw1, Inv_OCModItem1): no pone en cero % Impuesto al marcarlo (a diferencia del checkbox al agregar la
  // línea); el impuesto de una línea exonerada es cero al calcular y al guardar.
  const onExoneratedChange = (e) => {
    const checked = e.target.checked;
    const { subTotal: newSubTotal, discount: newDiscount, tax: newTax, total: newTotal } = calculateLine({ qty, price, percentDiscount, percentTax, isExonerated: checked });
    setBulkForm({ isExonerated: checked, subTotal: newSubTotal, discount: newDiscount, tax: newTax, total: newTotal });
  };

  const errors = sendForm ? validateLine({ productCode, undId, qty, price, percentDiscount, percentTax }) : {};

  const fnAccept = () => {
    setSendForm(true);
    if (Object.keys(validateLine({ productCode, undId, qty, price, percentDiscount, percentTax })).length > 0) return;

    const values = calculateLine({ qty, price, percentDiscount, percentTax, isExonerated });
    const edited = {
      qty: validFloat(qty),
      qtyMissing: validFloat(qty),
      price: validFloat(price),
      percentDiscount: validFloat(percentDiscount),
      ...values,
      isExonerated: !!isExonerated,
      lotCode: String(lotCode || '').trim(),
      expirationDate: expirationDate || ''
    };
    const newArray = isNew
      ? [...orderDetail, {
        id: new Date().getTime(),
        productCode,
        nameProduct,
        marca: item.marca,
        qtyReceived: 0,
        qtyRec: 0,
        undId: validInt(undId),
        nameUM,
        conversionFactor: validFloat(item.conversionFactor) || 1,
        ...edited
      }]
      : orderDetail.map((row) => {
        if (row.id !== item.id) return row;
        return { ...row, ...edited, qtyMissing: validFloat(qty) - validFloat(row.qtyReceived) };
      });

    setOrderDetail(newArray);
    fnRecalculateTotals(newArray);
    setOpen(false);
  }

  return (
    <>
      <ModalBody>
        <Row>
          <Colxx xxs="12" sm="3">
            <InputField name="productCode" label="page.purchaseOrders.input.productCode" value={productCode} type="text" disabled />
          </Colxx>
          <Colxx xxs="12" sm="9">
            <InputField name="nameProduct" label="page.purchaseOrders.input.nameProduct" value={nameProduct} type="text" disabled />
          </Colxx>
          <Colxx xxs="12" sm="7">
            <Row>
              <Colxx xxs="12">
                <InputField name="qty" label="page.purchaseOrders.input.qtyRequired" value={qty} onChange={onQtyChange} type="text" invalid={!!errors.qty} feedbackText={errors.qty || null} />
              </Colxx>
              <Colxx xxs="12">
                <InputField name="price" label="page.purchaseOrders.input.priceRequired" value={price} onChange={onPriceChange} type="text" invalid={!!errors.price} feedbackText={errors.price || null} />
              </Colxx>
              <Colxx xxs="12">
                <InputField name="subTotal" label="page.purchaseOrders.input.subTotal" value={formatNumber(subTotal)} type="text" disabled />
              </Colxx>
              <Colxx xxs="6">
                <InputField name="percentDiscount" label="page.purchaseOrders.input.percentDiscount" value={percentDiscount} onChange={onDiscountChange} type="text" invalid={!!errors.percentDiscount} feedbackText={errors.percentDiscount || null} />
              </Colxx>
              <Colxx xxs="6">
                <InputField name="discount" label="page.purchaseOrders.input.discount" value={formatNumber(discount)} type="text" disabled />
              </Colxx>
              <Colxx xxs="6">
                <TaxPercentSelect name="percentTax" value={percentTax} onChange={onTaxChange} invalid={!!errors.percentTax} feedbackText={errors.percentTax || null} />
              </Colxx>
              <Colxx xxs="6">
                <InputField name="tax" label="page.purchaseOrders.input.tax" value={formatNumber(tax)} type="text" disabled />
              </Colxx>
              <Colxx xxs="12">
                <InputField name="total" label="page.purchaseOrders.input.total" value={formatNumber(total)} type="text" disabled />
              </Colxx>
            </Row>
          </Colxx>
          <Colxx xxs="12" sm="5">
            <Row>
              {isNew && (
                <Colxx xxs="12">
                  <SimpleSelect name="undId" label="page.purchaseOrders.input.unitRequired" value={undId} onChange={onUnitChange} options={unitOptions} invalid={!!errors.undId} feedbackText={errors.undId || null} />
                </Colxx>
              )}
              <Colxx xxs="12" className="mb-3">
                <Checkbox name="isExonerated" label="page.purchaseOrders.checkbox.exonerated" value={isExonerated} onChange={onExoneratedChange} />
              </Colxx>
              <Colxx xxs="12">
                <InputField name="lotCode" label="page.purchaseOrders.input.lotCode" value={lotCode} onChange={(e) => setBulkForm({ lotCode: e.target.value })} type="text" maxLength={50} />
              </Colxx>
              <Colxx xxs="12">
                <DateCalendar name="expirationDate" label="page.purchaseOrders.input.expirationDate" value={expirationDate} onChange={(e) => setBulkForm({ expirationDate: e.target.value })} />
              </Colxx>
            </Row>
          </Colxx>
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button color="primary" onClick={fnAccept}>
          <i className="bi bi-check-lg" /> {IntlMessages("button.accept")}
        </Button>
        <Button color="danger" onClick={() => { setOpen(false) }}>
          <i className="bi bi-box-arrow-right" />
          {` ${IntlMessages('button.exit')}`}
        </Button>
      </ModalFooter>
    </>
  )
}

export default ModalEditItem
