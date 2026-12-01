import { Button, Row } from 'reactstrap'
import { Colxx } from '@Components/common/CustomBootstrap'
import SearchSelect from '@Components/SearchSelect/SearchSelect'
import DateCalendar from '@Components/dateCalendar'
import { IntlMessages } from '@Helpers/Utils'
import { Checkbox } from '@Components/checkbox'

const HeaderReport = ({providerId, storeId, productId, dateStart, dateEnd, isBonus, listProviders, listStores, listProducts, errors, sendForm, onInputChange, onProductSearch, fnSearchReport, fnOpenOtherReports}) => {

  return (
    <>
    {/* A la izquierda Proveedor, Almacén y Producto, uno por línea; a la derecha las fechas, una debajo de la otra, y debajo de ellas el botón Buscar. */}
    <Row>
      <Colxx xxs="12" lg="8">
        <Row>
          <Colxx xxs="12">
            <SearchSelect
              label='select.providerId'
              name='providerId'
              inputValue={providerId}
              options={listProviders}
              onChange={onInputChange}
            />
          </Colxx>
          <Colxx xxs="12">
            <SearchSelect
              label='select.storeId'
              name='storeId'
              inputValue={storeId}
              options={listStores}
              onChange={onInputChange}
            />
          </Colxx>
          <Colxx xxs="12">
            <SearchSelect
              label='select.productId'
              name='productId'
              inputValue={productId}
              options={listProducts}
              onChange={onInputChange}
              onInputChange={onProductSearch}
            />
          </Colxx>
          <Colxx xxs="12">
            <Checkbox
              onChange={onInputChange}
              name="isBonus"
              value={isBonus}
              label="check.isBonus"
            />
          </Colxx>
        </Row>
      </Colxx>
      <Colxx xxs="12" lg="4">
        <Row>
          <Colxx xxs="12">
            <DateCalendar
              name="dateStart"
              label='select.dateStart'
              value={dateStart}
              onChange={onInputChange}
              feedbackText={sendForm ? errors.dateStart : undefined}
            />
          </Colxx>
          <Colxx xxs="12">
            <DateCalendar
              name="dateEnd"
              label='select.dateEnd'
              value={dateEnd}
              onChange={onInputChange}
              feedbackText={sendForm ? errors.dateEnd : undefined}
            />
          </Colxx>
          <Colxx xxs="12" className="text-end">
            <Button color="primary" onClick={() => {fnSearchReport()}}>
              <i className='bi bi-search' /> {IntlMessages("button.search")}
            </Button>
          </Colxx>
        </Row>
      </Colxx>
    </Row>
    <Row>
      <Colxx xxs="12" className="div-action-button-container">
        <Button color="secondary" onClick={() => {fnOpenOtherReports()}}>
          <i className='bi bi-file-earmark-bar-graph' /> {IntlMessages("page.purchaseReport.modal.otherReports.title")}
        </Button>
      </Colxx>
    </Row>
    </>
  )
}

export default HeaderReport