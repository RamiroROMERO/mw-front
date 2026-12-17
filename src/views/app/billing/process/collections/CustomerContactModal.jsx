import { useIntl } from 'react-intl';
import { Button, Modal, ModalBody, ModalFooter, ModalHeader, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import { CONTACT_FIELDS } from './collectionRules';

// Edición de los datos de contacto del cliente desde Cobranza. Un solo `useIntl`; los textos no se piden dentro de condiciones.
const FIELD_LABEL = (f) => `page.collections.contact.${f}`;
const GROUPS = [['phone', 'phone2'], ['purchaseContactName', 'purchaseContactPosition', 'purchaseContactPhone', 'purchaseContactMobile', 'purchaseContactEmail'], ['paymentContactName', 'paymentContactPosition', 'paymentContactPhone', 'paymentContactMobile', 'paymentContactEmail']];
const GROUP_TITLE = ['page.collections.contact.group.general', 'page.collections.contact.group.purchase', 'page.collections.contact.group.payment'];

const CustomerContactModal = ({ contact, canChange }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const { info, editing, form, errors, onChange, save, closeEdit } = contact;
  return (
    <Modal isOpen={editing} toggle={closeEdit} size="lg">
      <ModalHeader toggle={closeEdit}>{t('page.collections.contact.title')}: {info?.name}</ModalHeader>
      <ModalBody>
        <div className="small text-muted mb-2">{info?.dni}{info?.sellerName ? ` · ${t('page.collections.contact.seller')}: ${info.sellerName}` : ''}</div>
        {GROUPS.map((fields, i) => (
          <div key={GROUP_TITLE[i]} className="mb-2">
            <h6 className="mb-2">{t(GROUP_TITLE[i])}</h6>
            <Row>
              {fields.map((f) => (
                <Colxx xxs="12" md="6" key={f}>
                  <InputField name={f} label={FIELD_LABEL(f)} value={form[f]} onChange={onChange} maxLength={CONTACT_FIELDS[f]} disabled={!canChange} feedbackText={errors[f]} />
                </Colxx>
              ))}
            </Row>
          </div>
        ))}
        <InputField name="address" label={FIELD_LABEL('address')} value={form.address} onChange={onChange} type="textarea" rows="2" maxLength={CONTACT_FIELDS.address} disabled={!canChange} feedbackText={errors.address} />
      </ModalBody>
      <ModalFooter>
        {canChange && <Button color="primary" onClick={save}><i className="bi bi-save" /> {t('page.collections.contact.save')}</Button>}
        <Button color="secondary" onClick={closeEdit}>{t('page.collections.button.close')}</Button>
      </ModalFooter>
    </Modal>
  );
};

export default CustomerContactModal;
