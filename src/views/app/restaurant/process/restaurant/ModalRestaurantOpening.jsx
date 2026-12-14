import { useIntl } from 'react-intl';
import { Button, Input, Label, Modal, ModalBody, ModalFooter, ModalHeader, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { SimpleSelect } from '@Components/simpleSelect';
import { InputField } from '@Components/inputFields';
import DateCalendar from '@Components/dateCalendar';
import { localToday } from '../../../billing/process/pointSales/posSessionRules';

// Apertura de caja desde el restaurante. Los textos son los del Punto de Ventas (misma apertura).
const ModalRestaurantOpening = ({ opening }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const { form, errors, sendForm } = opening;
  const show = (key) => (sendForm ? errors[key] : undefined);
  const onChange = (e) => opening.setField(e.target.name, e.target.value);
  const options = opening.registers.map((r) => ({ id: r.id, name: r.complete ? r.name : `${r.name} (${t('msg.error.pos.registerIncomplete')})` }));

  return (
    <Modal isOpen={opening.open} toggle={() => opening.setOpen(false)} centered>
      <ModalHeader toggle={() => opening.setOpen(false)}>{t('page.pointSales.modal.cashOpening.title')}</ModalHeader>
      <ModalBody>
        <Row>
          <Colxx xxs="12"><SimpleSelect name="cashBox" label="page.pointSales.modal.cashOpening.select.cashBox" value={form.cashBox} onChange={onChange} options={options} invalid={!!show('cashBox')} feedbackText={show('cashBox') || null} /></Colxx>
          <Colxx xxs="12"><InputField id="email" name="email" value={form.email} onChange={onChange} label="page.pointSales.modal.cashOpening.input.cashierEmail" invalid={!!show('email')} feedbackText={show('email') || null} /></Colxx>
          <Colxx xxs="12"><InputField id="cashierPass" name="cashierPass" type="password" value={form.cashierPass} onChange={onChange} label="page.pointSales.modal.cashOpening.input.cashierPass" invalid={!!show('cashierPass')} feedbackText={show('cashierPass') || null} /></Colxx>
          <Colxx xxs="12">
            <DateCalendar name="dateCashOpen" label="page.invoicing.input.dateInProcess" value={form.dateCashOpen} maxDate={localToday()} onChange={onChange} feedbackText={show('dateCashOpen')} />
            {opening.dateNotToday && !errors.dateCashOpen && (
              <div className="mb-2">
                <Input type="checkbox" id="confirmOpenDate" checked={opening.confirmDate} onChange={(e) => opening.setConfirmDate(e.target.checked)} />{' '}
                <Label for="confirmOpenDate">{t('page.pointSales.modal.cashOpening.confirmDate')}</Label>
                {sendForm && !opening.confirmDate && <div><small className="text-danger">{t('msg.error.pos.dateConfirm')}</small></div>}
              </div>
            )}
          </Colxx>
          <Colxx xxs="12"><InputField id="initialValue" name="initialValue" value={form.initialValue} onChange={onChange} label="page.pointSales.modal.cashOpening.input.initialValue" invalid={!!show('initialValue')} feedbackText={show('initialValue') || null} /></Colxx>
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button color="primary" disabled={opening.busy} onClick={opening.submit}><i className="bi bi-unlock" /> {t('page.pointSales.modal.cashOpening.title')}</Button>
        <Button color="secondary" outline onClick={() => opening.setOpen(false)}>{t('button.cancel')}</Button>
      </ModalFooter>
    </Modal>
  );
};

export default ModalRestaurantOpening;
