import { Alert, Badge, Button, ModalBody, ModalFooter, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { InputField } from '@Components/inputFields';
import DocumentCostCenters from '@Components/costCenter/DocumentCostCenters';

// Reglas de estados de cuenta (SPEC ERP-CRM-21): lista a la izquierda y formulario a la derecha. Las reglas son de toda la empresa.
const ModalRules = ({ data: r }) => {
  const { t, errors, form } = r;
  const invalid = (field) => Boolean(errors[field]);
  const text = (field) => (errors[field] ? errors[field] : undefined);

  return (
    <>
      <ModalBody>
        <Row>
          <Colxx xxs="12" lg="5" className="mb-3">
            <Alert color="info" className="small">{t('page.bankStatements.rules.hint')}</Alert>
            {r.rules.length === 0 && <Alert color="secondary" className="mb-0">{t('page.bankStatements.rules.empty')}</Alert>}
            {r.rules.map((rule) => (
              <div key={rule.id} className={`border rounded p-2 mb-2 d-flex justify-content-between gap-2 ${form.id === rule.id ? 'border-primary' : ''}`}>
                <div>
                  <div><strong>{rule.name}</strong> <Badge color="secondary" pill>{rule.priority}</Badge></div>
                  <div className="small">&quot;{rule.text}&quot; · {t(`page.bankStatements.type.${rule.docType}`)} · {rule.documentCode} · {rule.accountCode}</div>
                  <div className="small text-muted">{rule.bankCode || t('page.bankStatements.rules.allBanks')}</div>
                </div>
                <div className="d-flex flex-column gap-1">
                  <Button color="primary" size="xs" title={t('page.bankStatements.rules.button.edit')} onClick={() => r.fnEditRule(rule)}><i className="bi bi-pencil" /></Button>
                  <Button color="danger" size="xs" title={t('page.bankStatements.rules.button.delete')} onClick={() => r.setDeleteRule(rule)}><i className="bi bi-trash" /></Button>
                </div>
              </div>
            ))}
          </Colxx>
          <Colxx xxs="12" lg="7">
            <Row>
              <Colxx xxs="12" md="8"><InputField name="name" label="page.bankStatements.rules.field.name" value={form.name} onChange={r.onFormChange} maxLength={50} invalid={invalid('name')} feedbackText={text('name')} /></Colxx>
              <Colxx xxs="12" md="4"><InputField name="priority" label="page.bankStatements.rules.field.priority" value={form.priority} onChange={r.onFormChange} maxLength={4} invalid={invalid('priority')} feedbackText={text('priority')} /></Colxx>
              <Colxx xxs="12" md="8"><InputField name="text" label="page.bankStatements.rules.field.text" value={form.text} onChange={r.onFormChange} maxLength={80} invalid={invalid('text')} feedbackText={text('text')} /></Colxx>
              <Colxx xxs="12" md="4"><SearchSelect name="bankCode" label="page.bankStatements.rules.field.bank" inputValue={form.bankCode} onChange={r.onFormChange} options={r.banks || []} /></Colxx>
              <Colxx xxs="12" md="6"><SearchSelect name="docType" label="page.bankStatements.field.type" inputValue={form.docType} onChange={r.onFormChange} options={r.typeOptions} invalid={invalid('docType')} feedbackText={text('docType')} /></Colxx>
              <Colxx xxs="12" md="6"><SearchSelect name="documentCode" label="page.bankStatements.field.documentCode" inputValue={form.documentCode} onChange={r.onFormChange} options={r.documentOptions} isDisabled={!form.docType} invalid={invalid('documentCode')} feedbackText={text('documentCode')} /></Colxx>
              <Colxx xxs="12"><SearchSelect name="accountCode" label="page.bankStatements.field.accountCode" inputValue={form.accountCode} onChange={r.onFormChange} options={r.accounts} invalid={invalid('accountCode')} feedbackText={text('accountCode')} /></Colxx>
              <Colxx xxs="12"><DocumentCostCenters costCenters={r.costCenters} accountCode={form.accountCode} /></Colxx>
              <Colxx xxs="12" md="6"><InputField name="partyName" label="page.bankStatements.rules.field.partyName" value={form.partyName} onChange={r.onFormChange} maxLength={100} /></Colxx>
              <Colxx xxs="12" md="6"><InputField name="description" label="page.bankStatements.rules.field.description" value={form.description} onChange={r.onFormChange} maxLength={250} /></Colxx>
            </Row>
          </Colxx>
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button color="secondary" disabled={r.saving} onClick={r.fnNewRule}><i className="bi bi-plus-lg" /> {t('page.bankStatements.rules.button.new')}</Button>
        <Button color="primary" disabled={r.saving} onClick={r.fnSaveRule}><i className="bi bi-save" /> {t('page.bankStatements.rules.button.save')}</Button>
        <Button color="secondary" disabled={r.saving} onClick={r.fnCloseRules}><i className="bi bi-x-lg" /> {t('page.bankStatements.rules.button.close')}</Button>
      </ModalFooter>
    </>
  );
};

export default ModalRules;
