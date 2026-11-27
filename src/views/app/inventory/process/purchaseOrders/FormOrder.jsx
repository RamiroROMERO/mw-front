import DateCalendar from '@Components/dateCalendar'
import SearchSelect from '@Components/SearchSelect/SearchSelect'
import { Form, Row } from 'reactstrap'
import { Colxx } from '@Components/common/CustomBootstrap'
import { InputField } from '@Components/inputFields'
import { ContainerWithLabel } from '@Components/containerWithLabel'

const FormOrder = ({date, providerId, number, paymentTypeId, address, creditDays, expectedDate, listProviders, listPaymenTypes,
  onInputChange, setBulkForm, errors}) => {

  const onProviderChange = e =>{
    const filterProvider = listProviders.filter((item)=>{
      return item.value === e.target.value;
    });
    const newProvider = {
      providerId: e.target.value,
      address: filterProvider[0]?filterProvider[0].address:'',
      creditDays: filterProvider[0]?filterProvider[0].creditDays:0
    }
    setBulkForm(newProvider);
  }

  return (
    <Form className='mt-3'>
      <Row>
        <Colxx xxs="12" lg="8">
          <Row>
            <Colxx xxs="12" md="7">
              <SearchSelect
                label='page.purchaseOrders.select.providerRequired'
                inputValue={providerId}
                name="providerId"
                options={listProviders}
                onChange={onProviderChange}
                invalid={!!errors.providerId}
                feedbackText={errors.providerId || null}
              />
            </Colxx>
            <Colxx xxs="12" md="5">
              <SearchSelect
                label='page.purchaseOrders.select.paymentTypeIdRequired'
                inputValue={paymentTypeId}
                name='paymentTypeId'
                options={listPaymenTypes}
                onChange={onInputChange}
                invalid={!!errors.paymentTypeId}
                feedbackText={errors.paymentTypeId || null}
              />
            </Colxx>
            <Colxx xxs="12">
              <InputField
                name="address"
                label='page.purchaseOrders.input.address'
                value={address}
                onChange={onInputChange}
                type="text"
                disabled
              />
            </Colxx>
          </Row>
        </Colxx>
        <Colxx xxs="12" lg="4">
          <ContainerWithLabel label="page.purchaseOrders.title.orderData">
            <Row>
              <Colxx xxs="12">
                <InputField
                  name="number"
                  label='page.purchaseOrders.input.number'
                  value={number}
                  onChange={onInputChange}
                  type="text"
                  disabled
                />
              </Colxx>
              <Colxx xxs="12">
                <InputField
                  name="creditDays"
                  label='page.purchaseOrders.input.creditDays'
                  value={creditDays}
                  onChange={onInputChange}
                  type="text"
                  invalid={!!errors.creditDays}
                  feedbackText={errors.creditDays || null}
                />
              </Colxx>
              <Colxx xxs="12">
                <DateCalendar
                  name="date"
                  label="page.purchaseOrders.input.dateRequired"
                  value={date}
                  onChange={onInputChange}
                  invalid={!!errors.date}
                  feedbackText={errors.date || null}
                />
              </Colxx>
              <Colxx xxs="12">
                <DateCalendar
                  name="expectedDate"
                  label="page.purchaseOrders.input.expectedDate"
                  value={expectedDate}
                  onChange={onInputChange}
                />
              </Colxx>
            </Row>
          </ContainerWithLabel>
        </Colxx>
      </Row>
    </Form>
  )
}

export default FormOrder