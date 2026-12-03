import { useState } from 'react';
import { Button, Card, CardBody, CardTitle, Row } from 'reactstrap';
import Modal from '@Components/modal';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import ReactTable from '@Components/reactTable';
import Confirmation from '@Containers/ui/confirmationMsg';
import { IntlMessages } from '@Helpers/Utils';
import { useCostCenters } from './useCostCenters';
import ModalMissingCenters from './ModalMissingCenters';

// Formulario de una dimensión o de un centro: código, nombre y activo (el código no se cambia una vez guardado: lo referencian las partidas).
const CodeNameForm = ({ titleId, form, setForm, errors, sendForm, onSave, onClear, codeMax }) => (
  <Card className="mb-3">
    <CardBody>
      <CardTitle>{IntlMessages(titleId)}</CardTitle>
      <Row>
        <Colxx xxs="12" md="3">
          <InputField name="code" label="page.costCenters.input.code" value={form.code} disabled={form.id > 0} maxLength={codeMax} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} invalid={sendForm && !!errors.code} feedbackText={sendForm ? errors.code : ''} />
        </Colxx>
        <Colxx xxs="12" md="6">
          <InputField name="name" label="page.costCenters.input.name" value={form.name} maxLength={120} onChange={(e) => setForm({ ...form, name: e.target.value })} invalid={sendForm && !!errors.name} feedbackText={sendForm ? errors.name : ''} />
        </Colxx>
        <Colxx xxs="12" md="3">
          <div className="form-check mt-3">
            <input id={`${titleId}-active`} className="form-check-input" type="checkbox" checked={Boolean(form.status)} onChange={(e) => setForm({ ...form, status: e.target.checked })} />
            <label className="form-check-label" htmlFor={`${titleId}-active`}>{IntlMessages('page.costCenters.input.active')}</label>
          </div>
        </Colxx>
      </Row>
      <Row>
        <Colxx xxs="12" className="div-action-button-container">
          <Button color="secondary" outline onClick={onClear}>{IntlMessages('button.clear')}</Button>
          <Button color="primary" onClick={onSave}><i className="iconsminds-save" /> {IntlMessages('button.save')}</Button>
        </Colxx>
      </Row>
    </CardBody>
  </Card>
);

const CostCenters = ({ setLoading }) => {
  const c = useCostCenters({ setLoading });
  const [openMissing, setOpenMissing] = useState(false);
  return (
    <>
      <Row className="mb-3">
        <Colxx xxs="12" className="div-action-button-container">
          <Button color="secondary" outline onClick={() => setOpenMissing(true)}><i className="bi bi-clipboard-check" /> {IntlMessages('costCenter.missing.button')}</Button>
        </Colxx>
      </Row>
      <CodeNameForm titleId="page.costCenters.form.dimension" form={c.dimensionForm} setForm={c.setDimensionForm} errors={c.dimensionErrors} sendForm={c.sendDimension} onSave={c.fnSaveDimension} onClear={c.fnClearDimension} codeMax={3} />
      <Row className="mb-3"><Colxx xxs="12"><ReactTable {...c.dimensionTable} /></Colxx></Row>
      {c.detail && (
        <>
          <CodeNameForm titleId="page.costCenters.form.center" form={c.centerForm} setForm={c.setCenterForm} errors={c.centerErrors} sendForm={c.sendCenter} onSave={c.fnSaveCenter} onClear={c.fnClearCenter} codeMax={10} />
          <Row><Colxx xxs="12"><ReactTable {...c.centerTable} /></Colxx></Row>
        </>
      )}
      <Confirmation {...c.propsToMsgDelete} />
      <Modal ModalContent={ModalMissingCenters} title="costCenter.missing.title" open={openMissing} setOpen={setOpenMissing} maxWidth="xl" data={{ setLoading }} />
    </>
  );
};

export default CostCenters;
