import { Colxx } from '@Components/common/CustomBootstrap'
import { InputField } from '@Components/inputFields'
import { Checkbox } from '@Components/checkbox'
import DateCalendar from '@Components/dateCalendar'
import { Button, ModalBody, ModalFooter, Row } from 'reactstrap'
import { TaxPercentSelect } from '@Components/taxPercentSelect'
import { formatNumber, IntlMessages } from '@Helpers/Utils'
import { useDetailProduct } from './useDetailProduct'
import { packFactor, toBaseUnits } from './purchaseRules'

// Línea de la compra (agregar o editar): se abre al elegir un producto del catálogo y desde el botón Editar de la tabla. El borrador de la línea vive en
// `formStateDeta` (Content) y las reglas de cálculo son las de `useDetailProduct`/`purchaseRules` (las mismas del back). Aceptar valida y agrega o reemplaza
// la línea; si la validación falla la modal sigue abierta y marca los campos.
const ModalPurchaseLine = ({ data, setOpen }) => {
  const { line, onInputChangeDeta, setBulkFormDeta, setPurchaseDetail, setSendFormDeta, formValidationDeta, sendFormDeta } = data;
  const { idProd, productCode, nameProduct, qty, price, subTotal, discountPercent, discount, taxPercent, taxValue, total, lotCode, dateOut, isExonerated, isBonus, packQty, previousCost, currentExistence } = line;
  const { qtyValid, priceValid, discountPercentValid, taxPercentValid, lotCodeValid } = formValidationDeta;

  const { onQtyChange, onPriceChange, onDiscountChange, onTaxChange, onIsExoneratedChange, onIsBonusChange, disabledIsExonerated, disabledIsBonus, fnAddProduct } = useDetailProduct({
    idProd, productCode, nameProduct, qty, price, subTotal, discountPercent, discount, taxPercent, taxValue, total, lotCode, dateOut, isExonerated, isBonus, packQty,
    setBulkFormDeta, setPurchaseDetail, setSendFormDeta
  });

  const fnAccept = () => { if (fnAddProduct()) setOpen(false); };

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
                <InputField name="qty" label="page.purchases.input.qtyRequired" value={qty} onChange={onQtyChange} type="text" invalid={sendFormDeta && !!qtyValid} feedbackText={sendFormDeta && (qtyValid || null)} />
              </Colxx>
              <Colxx xxs="12">
                <InputField name="price" label="page.purchases.input.priceRequired" value={price} onChange={onPriceChange} type="text" invalid={sendFormDeta && !!priceValid} feedbackText={sendFormDeta && (priceValid || null)} />
              </Colxx>
              {packFactor({ packQty }) > 1 && (
                <Colxx xxs="12">
                  <InputField name="qtyBase" label="page.purchases.input.qtyBase" value={formatNumber(toBaseUnits({ qty, price, packQty }).qty)} type="text" disabled />
                </Colxx>
              )}
              <Colxx xxs="12">
                <InputField name="subTotal" label="page.purchaseOrders.input.subTotal" value={subTotal} type="text" disabled />
              </Colxx>
              <Colxx xxs="6">
                <InputField name="discountPercent" label="page.purchaseOrders.input.percentDiscount" value={discountPercent} onChange={onDiscountChange} type="text" invalid={sendFormDeta && !!discountPercentValid} feedbackText={sendFormDeta && (discountPercentValid || null)} />
              </Colxx>
              <Colxx xxs="6">
                <InputField name="discount" label="page.purchaseOrders.input.discount" value={formatNumber(discount)} type="text" disabled />
              </Colxx>
              <Colxx xxs="6">
                <TaxPercentSelect name="taxPercent" value={taxPercent} onChange={onTaxChange} disabled={isExonerated === true || isExonerated === 1} invalid={sendFormDeta && !!taxPercentValid} feedbackText={sendFormDeta && (taxPercentValid || null)} />
              </Colxx>
              <Colxx xxs="6">
                <InputField name="taxValue" label="page.purchaseOrders.input.tax" value={formatNumber(taxValue)} type="text" disabled />
              </Colxx>
              <Colxx xxs="12">
                <InputField name="total" label="page.purchaseOrders.input.total" value={formatNumber(total)} type="text" bold disabled />
              </Colxx>
            </Row>
          </Colxx>
          <Colxx xxs="12" sm="5">
            <Row>
              <Colxx xxs="12">
                <Checkbox name="isExonerated" label="page.purchases.check.exonerated" value={isExonerated} onChange={onIsExoneratedChange} disabled={disabledIsExonerated} />
              </Colxx>
              <Colxx xxs="12" className="mb-3">
                <Checkbox name="isBonus" label="page.purchases.check.bonification" value={isBonus} onChange={onIsBonusChange} disabled={disabledIsBonus} />
              </Colxx>
              <Colxx xxs="12">
                <InputField name="lotCode" label="page.purchases.input.lotCode" value={lotCode} onChange={onInputChangeDeta} type="text" maxLength={20} invalid={sendFormDeta && !!lotCodeValid} feedbackText={sendFormDeta && (lotCodeValid || null)} />
              </Colxx>
              <Colxx xxs="12">
                <DateCalendar name="dateOut" label="page.purchases.input.dateOutProd" value={dateOut} onChange={onInputChangeDeta} />
              </Colxx>
              <Colxx xxs="12">
                <InputField name="previousCost" label="page.purchases.input.previousCost" value={formatNumber(previousCost)} type="text" disabled />
              </Colxx>
              <Colxx xxs="12">
                <InputField name="currentExistence" label="page.purchases.input.currentExistence" value={formatNumber(currentExistence)} type="text" disabled />
              </Colxx>
            </Row>
          </Colxx>
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button color="primary" onClick={fnAccept}>
          <i className="bi bi-check-lg" /> {IntlMessages('button.accept')}
        </Button>
        <Button color="danger" onClick={() => setOpen(false)}>
          <i className="bi bi-box-arrow-right" /> {IntlMessages('button.exit')}
        </Button>
      </ModalFooter>
    </>
  )
}

export default ModalPurchaseLine
