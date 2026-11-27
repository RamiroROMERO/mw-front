import { Input } from 'reactstrap'
import { InputLabel } from '@Components/inputLabel/InputLabel'

// Porcentajes de ISV vigentes (los mismos del catálogo de productos): se elige de la lista para no digitar un valor incorrecto.
const TAX_PERCENTS = [0, 15, 18];

// Select del porcentaje de impuesto. Una línea guardada con un porcentaje que ya no es vigente sigue mostrándose (y se puede cambiar a uno vigente).
export const TaxPercentSelect = ({ name = 'percentTax', label = 'page.purchaseOrders.input.percentTax', value, onChange, disabled = false, invalid = false, feedbackText = undefined }) => {
  const current = Number(value) || 0;
  const options = [...new Set([...TAX_PERCENTS, current])].sort((a, b) => a - b);
  return (
    <InputLabel label={label} feedbackText={feedbackText}>
      <Input
        type="select"
        bsSize="sm"
        name={name}
        value={current}
        onChange={onChange}
        disabled={disabled}
        invalid={invalid}
        style={{ resize: 'none', boxShadow: '0 0 5px rgba(0, 0, 0, 0.1)' }}
      >
        {options.map((percent) => (<option key={percent} value={percent}>{percent} %</option>))}
      </Input>
    </InputLabel>
  )
}
