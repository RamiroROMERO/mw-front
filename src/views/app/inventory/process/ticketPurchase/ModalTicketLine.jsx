import { Button, Input, InputGroup, ModalBody, ModalFooter, Row } from 'reactstrap'
import { Colxx } from '@Components/common/CustomBootstrap'
import { InputField } from '@Components/inputFields'
import { InputLabel } from '@Components/inputLabel'
import { Checkbox } from '@Components/checkbox'
import SearchSelect from '@Components/SearchSelect/SearchSelect'
import { IntlMessages } from '@Helpers/Utils'
import { MAX } from './ticketPurchaseRules'
import { useDetailProduct } from './useDetailProduct'

// Línea de la boleta (agregar o editar), en una modal como Compras y Órdenes de compra. La boleta sirve para dejar constancia de compras sin registro
// fiscal o de servicios esporádicos: una línea puede ir o no al inventario.
//  - Sin "Al Inventario": solo la descripción del producto o servicio, cantidad y precio (y la cuenta contable con Contabilidad activa).
//  - Con "Al Inventario" (solo con Contabilidad activa): además el producto (se busca en el catálogo con la lupa) y el almacén donde se carga.
// El borrador de la línea vive en `formStateDeta` (Content); Aceptar valida y agrega o reemplaza la línea, y si falla la modal sigue abierta y marca los campos.
const ModalTicketLine = ({ data, setOpen }) => {
  const {
    line, listAccounts, listStores, onInputChangeDeta, fnViewProducts, onBulkFormDeta, onResetFormDeta, onBulkForm, ticketDetail, setTicketDetail,
    sendFormDeta, setSendFormDeta, formValidationDeta, isFormValidDeta, accountingActive
  } = data;
  const { productCode, nameProduct, qty, price, total, expenseCtaCode, toInventory, storeId } = line;

  const { onQtyChange, onPriceChange, onToInventoryChange, fnApplyAccount, fnAddProduct } = useDetailProduct({
    formStateDeta: line, onBulkFormDeta, onResetFormDeta, onBulkForm, ticketDetail, setTicketDetail, isFormValidDeta, setSendFormDeta, accountingActive
  });

  // IntlMessages es un hook: se llama aquí arriba, nunca dentro de una condición (cambiaría el orden de los hooks entre renders).
  const textSearchProduct = IntlMessages('input.productCode');
  const textApplyAccount = IntlMessages('button.applyAccount');

  const { productCodeValid, nameProductValid, qtyValid, priceValid, totalValid, expenseCtaCodeValid, storeIdValid } = formValidationDeta;
  const show = (message) => sendFormDeta && (message || null);
  const inventory = accountingActive && !!toInventory;

  const fnAccept = () => { if (fnAddProduct()) setOpen(false); };

  return (
    <>
      <ModalBody>
        <Row>
          {accountingActive ? (
            <Colxx xxs="12">
              <Checkbox name="toInventory" label="page.ticketPurchase.check.toInventory" value={toInventory} onChange={onToInventoryChange} />
            </Colxx>
          ) : null}
          {inventory ? (
            <>
              <Colxx xxs="12" sm="5">
                <InputLabel label="input.productCode" feedbackText={show(productCodeValid)}>
                  <InputGroup size="sm">
                    <Input
                      bsSize="sm"
                      value={productCode}
                      id="productCode"
                      name="productCode"
                      type="text"
                      readOnly
                      maxLength={MAX.productCode}
                      onClick={fnViewProducts}
                      invalid={sendFormDeta && !!productCodeValid}
                      style={{ cursor: 'pointer', resize: 'none', boxShadow: '0 0 5px rgba(0, 0, 0, 0.1)' }}
                    />
                    <Button color="secondary" outline onClick={fnViewProducts} title={textSearchProduct}>
                      <i className="bi bi-search" />
                    </Button>
                  </InputGroup>
                </InputLabel>
              </Colxx>
              <Colxx xxs="12" sm="7">
                <SearchSelect
                  label="page.ticketPurchase.label.storeRequired"
                  name="storeId"
                  inputValue={storeId}
                  options={listStores}
                  onChange={onInputChangeDeta}
                  invalid={sendFormDeta && !!storeIdValid}
                  feedbackText={show(storeIdValid)}
                />
              </Colxx>
            </>
          ) : null}
          <Colxx xxs="12">
            <InputField
              name="nameProduct"
              label="page.ticketPurchase.label.descriptionRequired"
              value={nameProduct}
              onChange={onInputChangeDeta}
              type="text"
              maxLength={MAX.name}
              invalid={sendFormDeta && !!nameProductValid}
              feedbackText={show(nameProductValid)}
            />
          </Colxx>
          <Colxx xxs="12" sm="4">
            <InputField
              name="qty"
              label="page.ticketPurchase.label.qtyRequired"
              value={qty}
              onChange={onQtyChange}
              type="text"
              inputMode="decimal"
              maxLength={10}
              invalid={sendFormDeta && !!qtyValid}
              feedbackText={show(qtyValid)}
            />
          </Colxx>
          <Colxx xxs="12" sm="4">
            <InputField
              name="price"
              label="page.ticketPurchase.label.priceRequired"
              value={price}
              onChange={onPriceChange}
              type="text"
              inputMode="decimal"
              maxLength={10}
              invalid={sendFormDeta && !!priceValid}
              feedbackText={show(priceValid)}
            />
          </Colxx>
          <Colxx xxs="12" sm="4">
            <InputField
              name="total"
              label="input.total"
              value={total}
              type="text"
              bold
              disabled
              invalid={sendFormDeta && !!totalValid}
              feedbackText={show(totalValid)}
            />
          </Colxx>
          {accountingActive ? (
            <>
              <Colxx xxs="12" sm="8">
                <SearchSelect
                  label="page.ticketPurchase.label.accountRequired"
                  name="expenseCtaCode"
                  inputValue={expenseCtaCode}
                  options={listAccounts}
                  onChange={onInputChangeDeta}
                  invalid={sendFormDeta && !!expenseCtaCodeValid}
                  feedbackText={show(expenseCtaCodeValid)}
                />
              </Colxx>
              <Colxx xxs="12" sm="4">
                <Button color="secondary" className="mb-3" onClick={() => fnApplyAccount()}>
                  <i className="bi bi-list-check" /> {textApplyAccount}
                </Button>
              </Colxx>
            </>
          ) : null}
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

export default ModalTicketLine
