import { Button, Row } from 'reactstrap'
import { useIntl } from 'react-intl'
import { Colxx } from '@Components/common/CustomBootstrap'
import { InputField } from '@Components/inputFields'
import SearchSelect from '@Components/SearchSelect/SearchSelect'
import DateCalendar from '@Components/dateCalendar'

// Primera fila: almacén y producto. Segunda: a la izquierda las unidades de entrada y de salida del producto y a la derecha el rango de fechas (50/50 en la misma fila)
// con el botón "Ver Detalle" debajo. El producto se busca en el servidor (catálogo de 1,000 productos); las unidades salen del producto del último detalle consultado.
const FilterStock = ({ storeId, productCode, dateStart, dateEnd, inputUnit, outputUnit, errors, sendForm, listStores, listProducts, onFilterChange, onProductChange, onProductSearch, onViewDetail }) => {
  const { formatMessage } = useIntl();
  const showError = (field) => (sendForm && errors[field]) || null;

  return (
    <>
      <Row>
        <Colxx xxs="12" lg="6">
          <SearchSelect
            label='select.storeId'
            name='storeId'
            inputValue={storeId}
            options={listStores}
            onChange={onFilterChange}
            feedbackText={showError('storeId')}
          />
        </Colxx>
        <Colxx xxs="12" lg="6">
          <SearchSelect
            label='select.productId'
            name='productCode'
            inputValue={productCode}
            options={listProducts}
            onChange={onProductChange}
            onInputChange={onProductSearch}
            filterOption={null}
            feedbackText={showError('productCode')}
          />
        </Colxx>
      </Row>
      <Row>
        <Colxx xxs="12" lg="6">
          <Row>
            <Colxx xxs="12" sm="6">
              <InputField name="inputUnit" label='input.inputUnit' value={inputUnit} onChange={() => { }} type="text" disabled />
            </Colxx>
            <Colxx xxs="12" sm="6">
              <InputField name="outputUnit" label='input.outputUnit' value={outputUnit} onChange={() => { }} type="text" disabled />
            </Colxx>
          </Row>
        </Colxx>
        <Colxx xxs="12" lg="6">
          <Row>
            <Colxx xxs="12" sm="6">
              <DateCalendar
                name="dateStart"
                label="select.dateStart"
                value={dateStart}
                onChange={onFilterChange}
                feedbackText={showError('dateStart')}
              />
            </Colxx>
            <Colxx xxs="12" sm="6">
              <DateCalendar
                name="dateEnd"
                label="select.dateEnd"
                value={dateEnd}
                onChange={onFilterChange}
                feedbackText={showError('dateEnd')}
              />
            </Colxx>
          </Row>
          <div className="text-end">
            <Button color="primary" className="mb-3" onClick={onViewDetail}>
              <i className="bi bi-search" /> {formatMessage({ id: 'button.viewDetail' })}
            </Button>
          </div>
        </Colxx>
      </Row>
    </>
  )
}

export default FilterStock
