import { useState } from 'react';
import { Button, ModalBody, ModalFooter, Row } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import { EMPTY_ITEM, validateItems } from './estimateRules';

// Agregar o editar UN renglón del contrato en una ventana (en la tabla solo se ve la lista). Se valida con las mismas reglas del back antes de aceptar; un renglón inválido marca sus campos y no se agrega.
// `data`: { row, onAccept(row) }. `row` trae los valores a editar (o vacíos para un renglón nuevo).
const ModalContractItem = ({ data, setOpen }) => {
  const intl = useIntl();
  const { row: initial, onAccept } = data;
  const [row, setRow] = useState({ ...EMPTY_ITEM, ...initial });
  const [sent, setSent] = useState(false);
  const errors = validateItems([row])[0] || {};
  const onChange = (field) => (event) => setRow((current) => ({ ...current, [field]: event.target.value }));
  const show = (field) => (sent ? errors[field] : undefined);

  const accept = () => {
    setSent(true);
    if (Object.keys(errors).length > 0) return;
    onAccept(row);
    setOpen(false);
  };

  return (
    <>
      <ModalBody>
        <Row>
          <Colxx xxs={12} md={9}>
            <InputField name="description" label="page.accProjects.items.col.description" value={row.description} onChange={onChange('description')} type="text" maxLength={200}
              invalid={!!show('description')} feedbackText={show('description')} />
          </Colxx>
          <Colxx xxs={12} md={3}>
            <InputField name="unit" label="page.accProjects.items.col.unit" value={row.unit} onChange={onChange('unit')} type="text" maxLength={20}
              invalid={!!show('unit')} feedbackText={show('unit')} />
          </Colxx>
        </Row>
        <Row>
          <Colxx xxs={12} md={6}>
            <InputField name="quantity" label="page.accProjects.items.col.quantity" value={row.quantity} onChange={onChange('quantity')} type="number" step="0.0001" min="0"
              invalid={!!show('quantity')} feedbackText={show('quantity')} />
          </Colxx>
          <Colxx xxs={12} md={6}>
            <InputField name="unitPrice" label="page.accProjects.items.col.unitPrice" value={row.unitPrice} onChange={onChange('unitPrice')} type="number" step="0.01" min="0"
              invalid={!!show('unitPrice')} feedbackText={show('unitPrice')} />
          </Colxx>
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button color="primary" onClick={accept}><i className="bi bi-check-lg" /> {intl.formatMessage({ id: 'button.save' })}</Button>
        <Button color="secondary" onClick={() => setOpen(false)}><i className="bi bi-x-lg" /> {intl.formatMessage({ id: 'button.cancel' })}</Button>
      </ModalFooter>
    </>
  );
};

export default ModalContractItem;
