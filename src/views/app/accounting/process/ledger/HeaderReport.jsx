import Select from 'react-select';
import { Button, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import DateCalendar from '@Components/dateCalendar';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { InputLabel } from '@Components/inputLabel/InputLabel';
import { RadioGroup } from '@Components/radioGroup';
import { IntlMessages } from '@Helpers/Utils';
import CenterFilter from '@Components/costCenter/CenterFilter';

// Solo Excel: este reporte no tiene PDF (SPEC v2-127-sr).
const HeaderReport = ({ mode, modeValue, modeOptions, onModeChange, dateStart, dateEnd, accountCode, dimensionId, centerId, onCenterChange, listAccounts, errors = {}, sendForm = false, onInputChange, onMultiAccountsChange, fnSearch, fnExportXlsx }) => {
  const selectPlaceholder = IntlMessages('msg.select');
  return (
    <>
      <Row>
        <Colxx xxs="12" md="6" lg="3">
          <DateCalendar
            name="dateStart"
            label="select.dateStart"
            value={dateStart}
            onChange={onInputChange}
            feedbackText={sendForm ? errors.dateStart : ''}
          />
        </Colxx>
        <Colxx xxs="12" md="6" lg="3">
          <DateCalendar
            name="dateEnd"
            label="select.dateEnd"
            value={dateEnd}
            onChange={onInputChange}
            feedbackText={sendForm ? errors.dateEnd : ''}
          />
        </Colxx>
        <Colxx xxs="12" md="6" lg="3">
          <RadioGroup
            name="mode"
            value={mode}
            onChange={onModeChange}
            options={modeOptions}
            display="flex"
          />
        </Colxx>
      </Row>
      <Row>
        <Colxx xxs="12" md="8">
          {modeValue === 'single' ? (
            <SearchSelect
              label="page.ledger.input.accountCode"
              name="accountCode"
              inputValue={accountCode}
              options={listAccounts}
              onChange={onInputChange}
              feedbackText={sendForm ? errors.account : ''}
            />
          ) : (
            <InputLabel label="page.ledger.input.accountCodes" feedbackText={sendForm ? errors.accounts : ''}>
              <Select
                className="react-select"
                classNamePrefix="react-select"
                isMulti
                options={listAccounts}
                onChange={onMultiAccountsChange}
                placeholder={selectPlaceholder}
              />
            </InputLabel>
          )}
        </Colxx>
        <Colxx xxs="12" md="4" className="div-action-button-container align-items-end">
          <Button color="secondary" onClick={fnExportXlsx}>
            <i className="bi bi-file-earmark-excel" /> {IntlMessages('button.exportXls')}
          </Button>
          <Button color="primary" onClick={fnSearch}>
            <i className="bi bi-search" /> {IntlMessages('button.search')}
          </Button>
        </Colxx>
      </Row>
      <CenterFilter dimensionId={dimensionId} centerId={centerId} onChange={onCenterChange} />
    </>
  );
};

export default HeaderReport;
