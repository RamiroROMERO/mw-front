import { Alert, Button, ModalBody, ModalFooter, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { InputField } from '@Components/inputFields';
import DocumentCostCenters from '@Components/costCenter/DocumentCostCenters';
import { lineAmount, lineDirection } from './bankStatementRules';

// Crear (y contabilizar) el documento de UNA fila del estado de cuenta (SPEC ERP-CRM-20). Dos pasos: formulario y resumen con confirmación
// explícita. Fecha, monto y banco salen de la fila guardada: aquí solo se decide el tipo, el documento, la cuenta contable y los textos.
const ModalCreateDocument = ({ data: s }) => {
  const { t, errors, form, createLine: line } = s;
  // Al terminar (o cerrar) la fila queda en null mientras el modal se cierra: no hay nada que dibujar.
  if (!line) return null;
  const invalid = (field) => Boolean(errors[field]);
  const text = (field) => (errors[field] ? errors[field] : undefined);

  if (s.confirming) {
    return (
      <>
        <ModalBody>
          <Alert color="warning" className="mb-3">
            <strong>{t('page.bankStatements.confirm.title')}</strong>
            <div className="mt-2">
              {t('page.bankStatements.confirm.text', {
                type: t(`page.bankStatements.type.${s.confirmValues.type}`),
                documentCode: s.confirmValues.documentCode,
                date: s.confirmValues.date,
                amount: s.money(s.confirmValues.amount),
                reference: s.confirmValues.reference || '-',
                account: s.confirmValues.account
              })}
            </div>
            <div className="mt-2 small">{t('page.bankStatements.confirm.warning')}</div>
          </Alert>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" disabled={s.creating} onClick={() => s.setConfirming(false)}><i className="bi bi-arrow-left" /> {t('page.bankStatements.button.back')}</Button>
          <Button color="primary" disabled={s.creating} onClick={s.fnCreate}><i className="bi bi-check2-circle" /> {t('page.bankStatements.button.createConfirm')}</Button>
        </ModalFooter>
      </>
    );
  }

  return (
    <>
      <ModalBody>
        <Alert color="info" className="mb-3">
          <div><strong>{line.date}</strong> · {t(`page.bankStatements.direction.${lineDirection(line)}`)} <strong>{s.money(lineAmount(line))}</strong></div>
          <div className="small">{line.reference ? `${line.reference} · ` : ''}{line.description}</div>
          <div className="small mt-1">{t('page.bankStatements.modal.fromRow')}</div>
        </Alert>
        <Row>
          <Colxx xxs="12" md="6">
            <SearchSelect name="type" label="page.bankStatements.field.type" inputValue={form.type} onChange={s.onFormChange} options={s.typeOptions} invalid={invalid('type')} feedbackText={text('type')} />
          </Colxx>
          <Colxx xxs="12" md="6">
            <SearchSelect name="documentCode" label="page.bankStatements.field.documentCode" inputValue={form.documentCode} onChange={s.onFormChange} options={s.documentOptions} isDisabled={!form.type} invalid={invalid('documentCode')} feedbackText={text('documentCode')} />
          </Colxx>
          <Colxx xxs="12">
            <SearchSelect name="accountCode" label="page.bankStatements.field.accountCode" inputValue={form.accountCode} onChange={s.onFormChange} options={s.accounts} invalid={invalid('accountCode')} feedbackText={text('accountCode')} />
          </Colxx>
          <Colxx xxs="12"><DocumentCostCenters costCenters={s.costCenters} accountCode={form.accountCode} /></Colxx>
          <Colxx xxs="12" md="8">
            <InputField name="description" label="page.bankStatements.field.description" value={form.description} onChange={s.onFormChange} maxLength={250} invalid={invalid('description')} feedbackText={text('description')} />
          </Colxx>
          <Colxx xxs="12" md="4">
            <InputField name="referenceCode" label="page.bankStatements.field.referenceCode" value={form.referenceCode} onChange={s.onFormChange} maxLength={50} invalid={invalid('referenceCode')} feedbackText={text('referenceCode')} />
          </Colxx>
          {(form.type === 'CHECK' || form.type === 'TRANSFER') && (
            <Colxx xxs="12" md={form.type === 'CHECK' ? '8' : '12'}>
              <InputField name="providerName" label="page.bankStatements.field.providerName" value={form.providerName} onChange={s.onFormChange} maxLength={100} invalid={invalid('providerName')} feedbackText={text('providerName')} />
            </Colxx>
          )}
          {form.type === 'CHECK' && (
            <Colxx xxs="12" md="4">
              <InputField name="checkNumber" label="page.bankStatements.field.checkNumber" value={form.checkNumber} onChange={s.onFormChange} maxLength={9} invalid={invalid('checkNumber')} feedbackText={text('checkNumber')} />
            </Colxx>
          )}
          {form.type === 'DEPOSIT' && (
            <Colxx xxs="12">
              <InputField name="customerName" label="page.bankStatements.field.customerName" value={form.customerName} onChange={s.onFormChange} maxLength={120} invalid={invalid('customerName')} feedbackText={text('customerName')} />
            </Colxx>
          )}
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button color="secondary" onClick={s.fnCloseCreate}><i className="bi bi-x-lg" /> {t('page.bankStatements.button.cancel')}</Button>
        <Button color="primary" onClick={s.fnContinue}><i className="bi bi-arrow-right" /> {t('page.bankStatements.button.continue')}</Button>
      </ModalFooter>
    </>
  );
};

export default ModalCreateDocument;