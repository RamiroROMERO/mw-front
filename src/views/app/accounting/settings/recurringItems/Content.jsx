import { useState } from 'react';
import { Button, Card, CardBody, Row, Table } from 'reactstrap';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import { Checkbox } from '@Components/checkbox';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import Modal from '@Components/modal';
import ControlPanel from '@Components/controlPanel';
import Confirmation from '@Containers/ui/confirmationMsg';
import { IntlMessages, formatNumber } from '@Helpers/Utils';
import { useRecurringItems } from './useRecurringItems';
import { ContainerWithLabel } from '@Components/containerWithLabel';
import { MAX_NAME, MAX_REFERENCE, describeLineAccount } from './recurringRules';
import ModalEditLine from './ModalEditLine';
import { ModalSearchDocuments } from '@Components/modalSearch';

const SEARCH_COLUMNS = [
  { label: 'page.recurringItems.input.name', field: 'name', width: '45%' },
  { label: 'page.recurringItems.input.dayRun', field: 'dayRun', width: '20%' },
  { label: 'page.recurringItems.input.total', field: 'valueTotal', width: '20%', type: 'number' },
  { label: 'page.recurringItems.input.status', field: 'status', width: '15%', type: 'status' }
];

// El atributo `align` de th/td no se respeta en todos los temas: la alineación a la derecha de los importes va por estilo.
const RIGHT = { textAlign: 'right' };

const emptyLine = { idCtaAccount: '', referenceCode: '', valDebe: 0, valHaber: 0 };

// "Partidas Recurrentes" (cont_pdas_pre.sc2): plantillas de asientos contables cargadas
// manualmente en una Partida de Diario NUEVA desde "Asientos Pre." (ver
// accounting/process/dailyItems). No es un job automático.
const RecurringItems = ({ setLoading }) => {
  const {
    formState, onInputChange, errors, privileges,
    lines, totals, listAccounts,
    fnNew, fnSave, fnOpenSearch, fnSelectEntry,
    fnAddLine, fnEditLine, fnUpdateLine, fnAskDeleteLine, fnUpdateAllLinesDescription,
    fnAskDeleteDoc,
    openSearchModal, setOpenSearchModal,
    openEditLineModal, setOpenEditLineModal, editingLine,
    propsToMsgDeleteLine, propsToMsgDeleteDoc, accountFormat
  } = useRecurringItems({ setLoading });

  const { name, descrip, dayRun, status, autoPost } = formState;
  const [newLine, setNewLine] = useState(emptyLine);

  const onNewLineChange = ({ target }) => {
    setNewLine((prev) => ({ ...prev, [target.name]: target.value }));
  }

  const fnAcceptAddLine = () => {
    if (fnAddLine(newLine)) setNewLine(emptyLine);
  }

  const propsToControlPanel = {
    fnNew,
    fnSearch: fnOpenSearch,
    fnSave: (privileges.create || privileges.update) ? fnSave : null,
    fnDelete: privileges.delete ? fnAskDeleteDoc : null,
    buttonsHome: [],
    buttonsOptions: [],
    buttonsAdmin: []
  };

  const propsToModalSearch = {
    ModalContent: ModalSearchDocuments,
    title: 'page.recurringItems.modal.search.title',
    open: openSearchModal,
    setOpen: setOpenSearchModal,
    maxWidth: 'lg',
    data: { url: 'accounting/settings/recurringItems/search', columns: SEARCH_COLUMNS, onSelect: fnSelectEntry }
  };

  const propsToModalEditLine = {
    ModalContent: ModalEditLine,
    title: 'page.recurringItems.modal.editLine.title',
    open: openEditLineModal,
    setOpen: setOpenEditLineModal,
    maxWidth: 'md',
    data: { line: editingLine || emptyLine, listAccounts, fnUpdateLine }
  };

  return (
    <Card className="mb-3">
      <CardBody>
        <ControlPanel {...propsToControlPanel} />
        <Separator className="mt-2 mb-3" />
        <Row>
          <Colxx xxs="12" sm="6">
            <InputField name="name" label="page.recurringItems.input.name" value={name} onChange={onInputChange} type="text" maxLength={MAX_NAME} invalid={!!errors.name} feedbackText={errors.name} />
          </Colxx>
          <Colxx xxs="6" sm="3">
            <InputField name="dayRun" label="page.recurringItems.input.dayRun" value={dayRun} onChange={onInputChange} type="text" maxLength={2} invalid={!!errors.dayRun} feedbackText={errors.dayRun} />
          </Colxx>
          <Colxx xxs="6" sm="3">
            <Checkbox name="status" value={status} onChange={onInputChange} label="page.recurringItems.check.active" />
          </Colxx>
          <Colxx xxs="6" sm="3">
            <Checkbox name="autoPost" value={autoPost} onChange={onInputChange} label="page.recurringItems.check.autoPost" />
          </Colxx>
        </Row>
        <Row className="align-items-end">
          <Colxx xxs="12" sm="10">
            <InputField name="descrip" label="page.recurringItems.input.description" value={descrip} onChange={onInputChange} type="textarea" rows={2} invalid={!!errors.descrip} feedbackText={errors.descrip} />
          </Colxx>
          <Colxx xxs="12" sm="2" className="div-action-button-container align-items-end">
            <Button color="secondary" onClick={fnUpdateAllLinesDescription}>
              <i className="bi bi-arrow-repeat" /> {IntlMessages('page.recurringItems.button.updateItems')}
            </Button>
          </Colxx>
        </Row>

        <hr />

        <ContainerWithLabel label="page.recurringItems.container.addLine">
        <Row className="align-items-end">
          <Colxx xxs="12" sm="4">
            <SearchSelect
              label="page.recurringItems.input.account"
              name="idCtaAccount"
              inputValue={newLine.idCtaAccount}
              onChange={onNewLineChange}
              options={listAccounts}
            />
          </Colxx>
          <Colxx xxs="12" sm="2">
            <InputField name="referenceCode" label="page.recurringItems.input.reference" value={newLine.referenceCode} onChange={onNewLineChange} type="text" maxLength={MAX_REFERENCE} />
          </Colxx>
          <Colxx xxs="6" sm="2">
            <InputField name="valDebe" label="page.recurringItems.input.debit" value={newLine.valDebe} onChange={onNewLineChange} type="text" />
          </Colxx>
          <Colxx xxs="6" sm="2">
            <InputField name="valHaber" label="page.recurringItems.input.credit" value={newLine.valHaber} onChange={onNewLineChange} type="text" />
          </Colxx>
          <Colxx xxs="12" sm="2" className="div-action-button-container align-items-end">
            <Button color="secondary" onClick={fnAcceptAddLine}>
              <i className="bi bi-plus-lg" /> {IntlMessages('page.recurringItems.button.addLine')}
            </Button>
          </Colxx>
        </Row>
        </ContainerWithLabel>

        <Table bordered hover size="sm" className="mt-3">
          <thead>
            <tr>
              <th>{IntlMessages('page.recurringItems.input.account')}</th>
              <th>{IntlMessages('page.recurringItems.input.reference')}</th>
              <th style={RIGHT}>{IntlMessages('page.recurringItems.input.debit')}</th>
              <th style={RIGHT}>{IntlMessages('page.recurringItems.input.credit')}</th>
              <th>{IntlMessages('page.invoicing.options')}</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line, idx) => (
              <tr key={line.id || line.tempId || idx}>
                <td>{describeLineAccount(line, accountFormat)}</td>
                <td>{line.referenceCode}</td>
                <td style={RIGHT}>{formatNumber(line.valDebe)}</td>
                <td style={RIGHT}>{formatNumber(line.valHaber)}</td>
                <td style={RIGHT}>
                  <Button type="button" className="btn-circle-table" color="primary" title="Editar" onClick={() => fnEditLine(line)}>
                    <i className="bi bi-pencil" />
                  </Button>
                  {' '}
                  <Button type="button" className="btn-circle-table" color="danger" title="Eliminar" onClick={() => fnAskDeleteLine(line)}>
                    <i className="bi bi-trash" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th style={RIGHT}>{IntlMessages('page.recurringItems.input.totals')}</th>
              <th />
              <th style={RIGHT}>{formatNumber(totals.totalDebit)}</th>
              <th style={RIGHT}>{formatNumber(totals.totalCredit)}</th>
              <th style={RIGHT}>{totals.diff !== 0 ? formatNumber(totals.diff) : ''}</th>
            </tr>
          </tfoot>
        </Table>
      </CardBody>

      <Modal {...propsToModalSearch} />
      <Modal {...propsToModalEditLine} />
      <Confirmation {...propsToMsgDeleteLine} />
      <Confirmation {...propsToMsgDeleteDoc} />
    </Card>
  );
}
export default RecurringItems;
