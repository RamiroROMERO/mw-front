import { useState } from 'react'
import { Button, ModalBody, ModalFooter, Row } from 'reactstrap'
import { Colxx } from '@Components/common/CustomBootstrap'
import { InputField } from '@Components/inputFields'
import DateCalendar from '@Components/dateCalendar'
import SearchSelect from '@Components/SearchSelect/SearchSelect'
import { IntlMessages, formatNumber } from '@Helpers/Utils'
import { exceedsStock, isValidLineQty, MAX } from './transferRules'

// Modal de cantidad del traslado (se abre al elegir un producto del buscador y al editar una línea): muestra el producto con su existencia y costo y pide cantidad,
// lote y vencimiento. El total es costo x cantidad (el back lo recalcula al guardar). La existencia solo avisa: se valida al contabilizar.
// data = { item: { productCode, nameProduct, cost, stock, qty, lotCode, expirationDate, employeeId? }, isEdit, onAccept({ qty, lotCode, expirationDate, employeeId?, employeeName? }), employees?, onEmployeeSearch? }
// Opciones (Reintegros y Ajustes): `qtyLabel` y `stockLabel` (textos de los campos), `allowZero` (Ajustes: contar 0 vale), `warnStock` (falso en Reintegros, que es una entrada).
// Un producto con `requireExpLot` exige lote o vencimiento. `employees` ([{ value, label }]) solo en Requisiciones con RRHH activo: agrega el selector de empleado de la línea.
const ModalTransferLine = ({ data, setOpen }) => {
  const { item, isEdit = false, onAccept, employees, onEmployeeSearch, qtyLabel = 'input.qty', stockLabel = 'input.currentExistence', allowZero = false, warnStock = true } = data
  const withEmployee = Array.isArray(employees)
  const [employeeId, setEmployeeId] = useState(Number(item.employeeId) || 0)
  const [qty, setQty] = useState(String(item.qty ?? 1))
  const [lotCode, setLotCode] = useState(item.lotCode || '')
  const [expirationDate, setExpirationDate] = useState(item.expirationDate && item.expirationDate !== '1900-01-01' ? item.expirationDate : '')
  const [sendForm, setSendForm] = useState(false)

  const validQty = allowZero ? (String(qty).trim() !== '' && Number.isFinite(Number(qty)) && Number(qty) >= 0) : isValidLineQty(qty)
  const lotRequired = Boolean(item.requireExpLot)
  const lotMissing = lotRequired && !String(lotCode).trim() && !expirationDate
  const qtyInvalid = sendForm && !validQty
  const lotInvalid = sendForm && lotMissing
  const total = validQty ? Math.round(Number(qty) * Number(item.cost || 0) * 1e5) / 1e5 : 0
  const overStock = warnStock && validQty && exceedsStock(qty, item.stock)

  const textQtyRequired = IntlMessages(allowZero ? 'page.inventoryAdjustment.error.qtyInvalid' : 'msg.required.input.qty')
  const textLotRequired = IntlMessages('page.inventoryAdjustment.error.lotRequired')
  const textOverStock = IntlMessages('page.transfersToStores.line.overStock')

  const fnAccept = () => {
    setSendForm(true)
    if (!validQty || lotMissing) return
    const employee = withEmployee ? employees.find((option) => option.value === employeeId) : null
    onAccept({ qty: Number(qty), lotCode, expirationDate, ...(withEmployee ? { employeeId, employeeName: employee ? employee.label : '' } : {}) })
  }

  return (
    <>
      <ModalBody>
        <Row>
          <Colxx xxs="12" sm="4">
            <InputField name="productCode" label="input.productCode" value={item.productCode} onChange={() => { }} type="text" disabled />
          </Colxx>
          <Colxx xxs="12" sm="8">
            <InputField name="nameProduct" label="input.name" value={item.nameProduct} onChange={() => { }} type="text" disabled />
          </Colxx>
          {item.stock !== null && item.stock !== undefined && (
            <Colxx xxs="6" sm="4">
              <InputField name="stock" label={stockLabel} value={formatNumber(item.stock)} onChange={() => { }} type="text" disabled />
            </Colxx>
          )}
          <Colxx xxs="6" sm="4">
            <InputField name="cost" label="input.cost" value={formatNumber(item.cost)} onChange={() => { }} type="text" disabled />
          </Colxx>
          <Colxx xxs="6" sm="4">
            <InputField
              name="qty"
              label={qtyLabel}
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              type="text"
              invalid={qtyInvalid}
              feedbackText={qtyInvalid ? textQtyRequired : null}
            />
          </Colxx>
          <Colxx xxs="6" sm="4">
            <InputField name="total" label="input.total" value={formatNumber(total)} onChange={() => { }} type="text" disabled />
          </Colxx>
          <Colxx xxs="6" sm="6">
            <InputField name="lotCode" label="input.lotCode" value={lotCode} onChange={(e) => setLotCode(e.target.value)} type="text" maxLength={MAX.lotCode} invalid={lotInvalid} feedbackText={lotInvalid ? textLotRequired : null} />
          </Colxx>
          <Colxx xxs="12" sm="6">
            <DateCalendar name="expirationDate" label="input.dateOutProd" value={expirationDate} onChange={(e) => setExpirationDate(e.target.value)} />
          </Colxx>
          {withEmployee && (
            <Colxx xxs="12">
              <SearchSelect
                label="page.requisitions.select.employee"
                name="employeeId"
                inputValue={employeeId}
                options={employees}
                onInputChange={onEmployeeSearch}
                onChange={(e) => setEmployeeId(Number(e.target.value) || 0)}
              />
            </Colxx>
          )}
          {overStock && (
            <Colxx xxs="12">
              <span className="text-warning"><i className="bi bi-exclamation-triangle" /> {textOverStock}</span>
            </Colxx>
          )}
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button color="primary" onClick={fnAccept}>
          <i className={`bi ${isEdit ? 'bi-check-lg' : 'bi-plus-lg'}`} /> {IntlMessages(isEdit ? 'button.accept' : 'button.add')}
        </Button>
        <Button color="danger" onClick={() => setOpen(false)}>
          <i className="bi bi-box-arrow-right" /> {IntlMessages('button.cancel')}
        </Button>
      </ModalFooter>
    </>
  )
}

export default ModalTransferLine
