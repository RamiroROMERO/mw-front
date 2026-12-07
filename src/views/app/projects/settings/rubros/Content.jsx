import { Card, CardBody, Row, Button } from 'reactstrap';
import { IntlMessages } from '@Helpers/Utils';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import { Checkbox } from '@Components/checkbox';
import ReactTable from '@Components/reactTable';
import Confirmation from '@Containers/ui/confirmationMsg';
import { useTableConfig } from '@Hooks';
import { useRubros } from './useRubros';
import { MAX_CODE, MAX_NAME } from './rubroRules';

// Catálogo de rubros de los proyectos. `feedbackText` recibe la CLAVE de traducción (el campo la traduce). El código no cambia una vez creado el rubro.
const Rubros = ({ setLoading }) => {
  const { formState, errors, sendForm, isNew, onInputChange, fnClear, fnSave, fnEdit, fnAskDelete, tableData, propsToMsgDelete } = useRubros({ setLoading });
  const { code, name, status } = formState;
  const show = (key) => (sendForm && errors[key]) || null;

  const { tableInfo } = useTableConfig({
    title: IntlMessages('page.projectRubros.table.title'),
    columns: [
      { text: IntlMessages('page.projectRubros.table.code'), dataField: 'code', headerStyle: { width: '20%' } },
      { text: IntlMessages('page.projectRubros.table.name'), dataField: 'name', headerStyle: { width: '55%' } },
      { text: IntlMessages('table.column.status'), dataField: 'status', type: 'boolean', headerStyle: { width: '15%' } }
    ],
    data: tableData,
    actions: [
      { color: 'warning', icon: 'pencil', toolTip: IntlMessages('button.edit'), onClick: fnEdit },
      { color: 'danger', icon: 'trash', toolTip: IntlMessages('button.delete'), onClick: fnAskDelete }
    ]
  });

  return (
    <>
      <Row>
        <Colxx xxs="12" lg="5" className="mb-3">
          <Card>
            <CardBody>
              <Row>
                <Colxx xxs="12" sm="4" lg="12">
                  <InputField name="code" label="page.projectRubros.input.code" value={code} onChange={onInputChange} type="text" maxLength={MAX_CODE} disabled={!isNew}
                    invalid={!!show('code')} feedbackText={show('code')} />
                </Colxx>
                <Colxx xxs="12" sm="8" lg="12">
                  <InputField name="name" label="page.projectRubros.input.name" value={name} onChange={onInputChange} type="text" maxLength={MAX_NAME}
                    invalid={!!show('name')} feedbackText={show('name')} />
                </Colxx>
                <Colxx xxs="12">
                  <Checkbox label="page.cashBoxes.check.active" name="status" value={status} onChange={onInputChange} />
                </Colxx>
              </Row>
              <hr />
              <Row>
                <Colxx xxs="12" className="div-action-button-container">
                  <Button color="secondary" onClick={fnClear}><i className="bi bi-stars" /> {IntlMessages('button.clear')}</Button>
                  <Button color="primary" onClick={fnSave}><i className="iconsminds-save" /> {IntlMessages('button.save')}</Button>
                </Colxx>
              </Row>
            </CardBody>
          </Card>
        </Colxx>
        <Colxx xxs="12" lg="7">
          <ReactTable {...tableInfo} />
        </Colxx>
      </Row>
      <Confirmation {...propsToMsgDelete} />
    </>
  );
};

export default Rubros;
