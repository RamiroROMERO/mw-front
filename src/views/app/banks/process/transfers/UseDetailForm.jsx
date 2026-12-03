import { Row, Button, Table } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { InputField } from '@Components/inputFields'
import { ContainerWithLabel } from '@Components/containerWithLabel';
import { IntlMessages, validFloat, formatNumber } from "@Helpers/Utils";
import { formatAccountCode } from '@Helpers/accountFormat';
import { useIntl } from 'react-intl';
import CostCenterFields from '@Components/costCenter/CostCenterFields';
import { describeCenters, needsCenters } from '@Components/costCenter/costCenterRules';

// Nombre de la cuenta de una línea: el de la opción del selector ("código - nombre", con el candado si está bloqueada) sin el código; una línea cargada de la DB solo trae el código.
const accountName = (line, listAccount) => {
  const label = (listAccount || []).find((account) => account.value === line.idCtaCont)?.label || line.accountName || '';
  const separator = label.indexOf(' - ');
  return separator >= 0 ? label.slice(separator + 3) : '';
};

export const UseDetailForm = ({
  formStateDetail, onInputChangeDetail, listAccount, costCenters, setLineCenters, accountFormat, formValidationDetail, sendFormDetail, fnAddItem,
  lines, fnEditLine, fnRemoveLine, editingLineIndex
}) => {
  const intl = useIntl();
  const costCenterTitle = intl.formatMessage({ id: 'page.dailyItems.table.costCenter' }); // un hook no se llama dentro de una condición
  const { idCtaCont, valueDebit, valueCredit, description, referenceCode } = formStateDetail;
  const { idCtaContValid } = formValidationDetail;
  const accountType = (listAccount || []).find((account) => account.value === idCtaCont)?.accountType;
  const showCenters = needsCenters({ control: costCenters.control, structure: costCenters.dimensions, accountType });

  return (
    <>
      <Row className='mb-2'>
        <Colxx xs="12">
          <ContainerWithLabel label="page.transfers.title.detalle">
            <Row>
              <Colxx xxs="12" xs="12" sm="6" lg="6">
                <SearchSelect
                  name="idCtaCont"
                  onChange={onInputChangeDetail}
                  inputValue={idCtaCont}
                  type="text"
                  label="select.accountId"
                  options={listAccount}
                  invalid={sendFormDetail && !!idCtaContValid}
                  feedbackText={sendFormDetail && idCtaContValid || null}
                />
              </Colxx>
              {showCenters && <CostCenterFields dimensions={costCenters.dimensions} value={formStateDetail.costCenters} onChange={setLineCenters} size={{ xxs: 12, sm: 6 }} />}
              <Colxx xxs="6" xs="6" sm="3" lg="3">
                <InputField
                  name="valueDebit"
                  onChange={onInputChangeDetail}
                  value={valueDebit}
                  type="text"
                  label="page.transfers.input.valueDebe"
                />
              </Colxx>
              <Colxx xxs="6" xs="6" sm="3" lg="3">
                <InputField
                  name="valueCredit"
                  onChange={onInputChangeDetail}
                  value={valueCredit}
                  type="text"
                  label="page.transfers.input.valueHaber"
                />
              </Colxx>
              <Colxx xxs="12" md="6">
                <InputField
                  name="description"
                  onChange={onInputChangeDetail}
                  value={description}
                  type="textarea"
                  label="page.transfers.input.overView"
                />
              </Colxx>
              <Colxx xxs="6" md="3">
                <InputField
                  name="referenceCode"
                  onChange={onInputChangeDetail}
                  value={referenceCode}
                  type="text"
                  label="page.transfers.input.referenceCode"
                />
              </Colxx>
              <Colxx align="right">
                <Button color="primary" title={IntlMessages("button.add")}
                  onClick={() => { fnAddItem() }}>
                  <i className={editingLineIndex !== null ? 'bi bi-check-lg' : 'bi bi-plus'} />
                  {IntlMessages(editingLineIndex !== null ? "button.update" : "button.add")}
                </Button>
              </Colxx>
            </Row>
          </ContainerWithLabel>
        </Colxx>
      </Row>
      <Row>
        <Colxx xxs="12">
          <Table bordered hover>
            <thead>
              <tr>
                <th>{IntlMessages("page.transfers.table.account")}</th>
                <th>{IntlMessages("page.transfers.input.description")}</th>
                {costCenters.control && <th>{costCenterTitle}</th>}
                <th className='d-sm-none-table-cell text-end'>{IntlMessages("page.transfers.input.debito")}</th>
                <th className='d-sm-none-table-cell text-end'>{IntlMessages("page.transfers.input.credito")}</th>
                <th>{IntlMessages("table.column.options")}</th>
              </tr>
            </thead>
            <tbody>
              {(lines || []).map((line, index) => (
                <tr key={index}>
                  <td>{[formatAccountCode(line.idCtaCont, accountFormat), accountName(line, listAccount)].filter(Boolean).join(' - ')}</td>
                  <td>{line.description}</td>
                  {costCenters.control && <td>{describeCenters(costCenters.dimensions, line.costCenters)}</td>}
                  <td className='d-sm-none-table-cell text-end'>{formatNumber(validFloat(line.valueDebit), '', 2)}</td>
                  <td className='d-sm-none-table-cell text-end'>{formatNumber(validFloat(line.valueCredit), '', 2)}</td>
                  <td>
                    <Button color="warning" size="sm" className="me-1" onClick={() => fnEditLine(index)}>
                      <i className="bi bi-pencil" />
                    </Button>
                    <Button color="danger" size="sm" onClick={() => fnRemoveLine(index)}>
                      <i className="bi bi-trash" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Colxx>
      </Row>
    </>
  )
}
