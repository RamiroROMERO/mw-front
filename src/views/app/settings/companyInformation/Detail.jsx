import { SwitchToggle } from '@Components/switchToggle';
import { ContainerWithLabel } from '@Components/containerWithLabel';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { IntlMessages } from '@Helpers/Utils';
import { Button, Card, CardBody, Row } from 'reactstrap';
import DateCalendar from '@Components/dateCalendar';
import LogoUploader from './LogoUploader';

const Detail = ({formState, onInputChange, formValidation, fnSave, sendForm, checkActive, checkChange, listAccount, listProducts, onViewInternalOptions, onViewMailOptions}) => {

  const {dni, name, name2, address1, address2, address3, phone, email, website, accountantName, managerName, paymentAccountCode, defaultProductCode, seatAccForSales,seatAccForSalesCost, seatAccForPurchase, seatAccForInventory, seatAccForBanks, seatAccForDebitNotes, seatAccForCreditNotes, hasStoreControl, hasStockControl, hasDateOutControl, hasProductOneManyControl, hasSellerControl, isDefault, logo_web, id, lastCloseDate, status, hasDualCurrency, declaresTaxes, salesIncludeTax, roundInPos, hasTipsInPos, auxContainerControl, farmsActivitiesControl } = formState;

  const { dniValid, nameValid, address1Valid, phoneValid, emailValid } = formValidation;

  return (
    <Row className="mb-3">
      <Colxx xxs="12" xl="6" className="mb-3">
        <Card className="h-100">
          <CardBody>
            <h5 className="mb-4 fw-bold">{IntlMessages("page.companyInformation.title.general")}</h5>
            <Row>
              <Colxx xxs="12" md="5">
                <InputField
                  value={dni}
                  name="dni"
                  onChange={onInputChange}
                  type="text"
                  label="page.companyInformation.input.rtn"
                  invalid={sendForm && !!dniValid}
                  feedbackText={sendForm && (dniValid || null)}
                />
              </Colxx>
              <Colxx xxs="12">
                <ContainerWithLabel label="page.companyInformation.input.name">
                  <InputField
                    value={name}
                    label="page.companyInformation.input.name1"
                    name="name"
                    onChange={onInputChange}
                    type="text"
                    invalid={sendForm && !!nameValid}
                    feedbackText={sendForm && (nameValid || null)}
                  />
                  <InputField
                    value={name2}
                    label="page.companyInformation.input.name2"
                    name="name2"
                    onChange={onInputChange}
                    type="text"
                  />
                </ContainerWithLabel>
              </Colxx>
              <Colxx xxs="12">
                <ContainerWithLabel label="page.companyInformation.input.address">
                  <InputField
                    value={address1}
                    name="address1"
                    onChange={onInputChange}
                    type="text"
                    // label="page.companyInformation.input.address1"
                    invalid={sendForm && !!address1Valid}
                    feedbackText={sendForm && (address1Valid || null)}
                  />
                  <InputField
                    value={address2}
                    name="address2"
                    onChange={onInputChange}
                    type="text"
                  // label="page.companyInformation.input.address2"
                  />
                  <InputField
                    value={address3}
                    name="address3"
                    onChange={onInputChange}
                    type="text"
                  // label="page.companyInformation.input.address3"
                  />
                </ContainerWithLabel>
              </Colxx>
              <Colxx xxs="12" xl="6">
                <InputField
                  value={phone}
                  name="phone"
                  onChange={onInputChange}
                  type="text"
                  label="page.companyInformation.input.phones"
                  invalid={sendForm && !!phoneValid}
                  feedbackText={sendForm && (phoneValid || null)}
                />
              </Colxx>
              <Colxx xxs="12" xl="6">
                <InputField
                  value={email}
                  label="page.companyInformation.input.mail"
                  name="email"
                  onChange={onInputChange}
                  type="text"
                  invalid={sendForm && !!emailValid}
                  feedbackText={sendForm && (emailValid || null)}
                />
              </Colxx>
              <Colxx xxs="12" xl="6">
                <InputField
                  value={website}
                  name="website"
                  onChange={onInputChange}
                  type="text"
                  label="page.companyInformation.input.webPage"
                />
              </Colxx>
              <Colxx xss="12" lg="6">
                <DateCalendar
                  name="lastCloseDate"
                  value={lastCloseDate}
                  label="page.companyInformation.input.date"
                  onChange={onInputChange}
                />
              </Colxx>
              <Colxx xxs="12" xl="6">
                <InputField
                  value={managerName}
                  name="managerName"
                  onChange={onInputChange}
                  type="text"
                  label="page.companyInformation.input.manager"
                />
              </Colxx>
              <Colxx xxs="12" xl="6">
                <InputField
                  value={accountantName}
                  name="accountantName"
                  onChange={onInputChange}
                  type="text"
                  label="page.companyInformation.input.counter"
                />
              </Colxx>
              <Colxx xxs="12" xl="6">
                <SearchSelect
                  label="page.companyInformation.select.paymentAccountCode"
                  name="paymentAccountCode"
                  inputValue={paymentAccountCode}
                  onChange={onInputChange}
                  options={listAccount}
                />
              </Colxx>
              <Colxx xxs="12" xl="6">
                <SearchSelect
                  label="page.companyInformation.select.defaultProductCode"
                  name="defaultProductCode"
                  inputValue={defaultProductCode}
                  onChange={onInputChange}
                  options={listProducts}
                />
              </Colxx>
            </Row>
            <LogoUploader companyId={id} logoWeb={logo_web} onChanged={(value) => onInputChange({ target: { name: 'logo_web', value } })} />
          </CardBody>
        </Card>
      </Colxx>
      <Colxx xxs="12" xl="6" className="mb-3">
        <Card className="h-100">
          <CardBody className="d-flex flex-column">
            <h5 className="mb-4 fw-bold">{IntlMessages("page.companyInformation.title.settings")}</h5>
            <h6 className="fw-bold mb-3">{IntlMessages("page.companyInformation.title.automaticItems")}</h6>
            <Row>
                  <Colxx xxs="12" lg="6">
                    <SwitchToggle
                      onChange={onInputChange}
                      name="seatAccForPurchase"
                      value={seatAccForPurchase}
                      label="page.companyInformation.check.purchases"
                    />
                  </Colxx>
                  <Colxx xxs="12" lg="6">
                    <SwitchToggle
                      onChange={onInputChange}
                      name="seatAccForInventory"
                      value={seatAccForInventory}
                      label="page.companyInformation.check.inventoryItems"
                    />
                  </Colxx>
                  <Colxx xxs="12" lg="6">
                    <SwitchToggle
                      onChange={onInputChange}
                      name="seatAccForSales"
                      value={seatAccForSales}
                      label="page.companyInformation.check.salesItems"
                    />
                  </Colxx>
                  <Colxx xxs="12" lg="6">
                    <SwitchToggle
                      onChange={onInputChange}
                      name="seatAccForBanks"
                      value={seatAccForBanks}
                      label="page.companyInformation.check.bankItems"
                    />
                  </Colxx>
                  <Colxx xxs="12" lg="6">
                    <SwitchToggle
                      onChange={onInputChange}
                      name="seatAccForDebitNotes"
                      value={seatAccForDebitNotes}
                      label="page.companyInformation.check.debitNotes"
                    />
                  </Colxx>
                  <Colxx xxs="12" lg="6">
                    <SwitchToggle
                      onChange={onInputChange}
                      name="seatAccForCreditNotes"
                      value={seatAccForCreditNotes}
                      label="page.companyInformation.check.creditNotes"
                    />
                  </Colxx>
                  <Colxx xxs="12" lg="6">
                    <SwitchToggle
                      onChange={onInputChange}
                      name="seatAccForSalesCost"
                      value={seatAccForSalesCost}
                      label="page.companyInformation.check.costSales"
                    />
                  </Colxx>
            </Row>
            <hr />
            <h6 className="fw-bold mb-3">{IntlMessages("page.companyInformation.title.operations")}</h6>
            <Row>
                  <Colxx xxs="12" lg="6">
                    <SwitchToggle
                      onChange={checkChange}
                      name="hasStoreControl"
                      value={hasStoreControl}
                      label="page.companyInformation.check.productStore"
                    />
                  </Colxx>
                  <Colxx xxs="12" lg="6">
                    <SwitchToggle
                      onChange={onInputChange}
                      name="hasStockControl"
                      value={hasStockControl}
                      disabled={checkActive}
                      label="page.companyInformation.check.stockControl"
                    />
                  </Colxx>
                  <Colxx xxs="12" lg="6">
                    <SwitchToggle
                      onChange={onInputChange}
                      name="hasDateOutControl"
                      value={hasDateOutControl}
                      disabled={checkActive}
                      label="page.companyInformation.check.controlDates"
                    />
                  </Colxx>
                  <Colxx xxs="12" lg="6">
                    <SwitchToggle
                      onChange={onInputChange}
                      name="hasProductOneManyControl"
                      value={hasProductOneManyControl}
                      label="page.companyInformation.check.product"
                    />
                  </Colxx>
                  <Colxx xxs="12" lg="6">
                    <SwitchToggle
                      onChange={onInputChange}
                      name="hasSellerControl"
                      value={hasSellerControl}
                      label="page.companyInformation.check.sellersControl"
                    />
                  </Colxx>
                  <Colxx xxs="12" lg="6">
                    <SwitchToggle
                      onChange={onInputChange}
                      name="hasDualCurrency"
                      value={hasDualCurrency}
                      label="page.companyInformation.check.hasDualCurrency"
                    />
                  </Colxx>
                  <Colxx xxs="12" lg="6">
                    <SwitchToggle
                      onChange={onInputChange}
                      name="declaresTaxes"
                      value={declaresTaxes}
                      label="page.companyInformation.check.declaresTaxes"
                    />
                  </Colxx>
                  <Colxx xxs="12" lg="6">
                    <SwitchToggle
                      onChange={onInputChange}
                      name="salesIncludeTax"
                      value={salesIncludeTax}
                      label="page.companyInformation.check.salesIncludeTax"
                    />
                  </Colxx>
                  <Colxx xxs="12" lg="6">
                    <SwitchToggle
                      onChange={onInputChange}
                      name="roundInPos"
                      value={roundInPos}
                      label="page.companyInformation.check.roundInPos"
                    />
                  </Colxx>
                  <Colxx xxs="12" lg="6">
                    <SwitchToggle
                      onChange={onInputChange}
                      name="hasTipsInPos"
                      value={hasTipsInPos}
                      label="page.companyInformation.check.hasTipsInPos"
                    />
                  </Colxx>
                  <Colxx xxs="12" lg="6">
                    <SwitchToggle
                      onChange={onInputChange}
                      name="auxContainerControl"
                      value={auxContainerControl}
                      label="page.companyInformation.check.auxContainerControl"
                    />
                  </Colxx>
                  <Colxx xxs="12" lg="6">
                    <SwitchToggle
                      onChange={onInputChange}
                      name="farmsActivitiesControl"
                      value={farmsActivitiesControl}
                      label="page.companyInformation.check.farmsActivitiesControl"
                    />
                  </Colxx>
            </Row>
            <hr />
            <h6 className="fw-bold mb-3">{IntlMessages("page.companyInformation.title.quickActions")}</h6>
            <div className="d-flex flex-wrap gap-2 mb-3">
              <Button onClick={onViewInternalOptions} color="primary" outline><i className="bi bi-gear" /> {IntlMessages("button.internalOptions")}</Button>
              <Button onClick={onViewMailOptions} color="primary" outline><i className="bi bi-envelope" /> {IntlMessages("button.emailSettings")}</Button>
            </div>
            <Row>
              <Colxx xxs="12" lg="6">
                <SwitchToggle onChange={onInputChange} name="isDefault" value={isDefault} label="page.companyInformation.check.defaultCompany" />
              </Colxx>
              <Colxx xxs="12" lg="6">
                <SwitchToggle onChange={onInputChange} name="status" value={status} label="page.companyInformation.check.status" />
              </Colxx>
            </Row>
            <div className="d-flex justify-content-end gap-2 mt-auto pt-3 border-top">
              <Button color="primary" onClick={fnSave}><i className="bi bi-check-lg" /> {IntlMessages("button.save")}</Button>
            </div>
          </CardBody>
        </Card>
      </Colxx>
    </Row>
  )
}

export default Detail
