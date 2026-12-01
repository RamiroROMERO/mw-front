import { Row } from 'reactstrap'
import { Colxx } from '@Components/common/CustomBootstrap'
import { InputField } from '@Components/inputFields'
import { MAX } from './transferRules'

// Pie del traslado: debajo de la tabla, "Enviado por" y "Recibido por" y luego las notas.
const FooterTransferForm = ({ senderName, receiverName, notes, onInputChange, formValidation, sendForm, disabled }) => {
  const { senderNameValid, receiverNameValid } = formValidation || {};

  return (
    <Row>
      <Colxx xxs="12" md="6">
        <InputField
          name="senderName"
          label="page.transfersToStores.input.senderName"
          value={senderName}
          onChange={onInputChange}
          type="text"
          maxLength={MAX.senderName}
          disabled={disabled}
          invalid={sendForm && !!senderNameValid}
          feedbackText={sendForm && (senderNameValid || null)}
        />
      </Colxx>
      <Colxx xxs="12" md="6">
        <InputField
          name="receiverName"
          label="page.transfersToStores.input.receiverName"
          value={receiverName}
          onChange={onInputChange}
          type="text"
          maxLength={MAX.receiverName}
          disabled={disabled}
          invalid={sendForm && !!receiverNameValid}
          feedbackText={sendForm && (receiverNameValid || null)}
        />
      </Colxx>
      <Colxx xxs="12">
        <InputField
          name="notes"
          label='input.notes'
          value={notes}
          onChange={onInputChange}
          type="textarea"
          disabled={disabled}
        />
      </Colxx>
    </Row>
  )
}

export default FooterTransferForm
