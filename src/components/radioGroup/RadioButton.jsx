import { Input, Label } from 'reactstrap'
import { validInt } from '@Helpers/Utils'
import { useIntl } from 'react-intl';

export const RadioButton = ({ id, name, label, value, onChange, divLength, ...rest }) => {
  const intl = useIntl();

  return (
    <div className='form-check'
      style={{ width: divLength }} >
      <Input
        className='form-check-input'
        type="radio"
        id={`${name}-${id}`}
        name={name}
        value={id}
        checked={validInt(value) === validInt(id)}
        onChange={onChange}
        onClick={onChange}
        {...rest}
      />
      {label && (<Label htmlFor={`${name}-${id}`}
        className='form-check-label'
      >
        {intl.formatMessage({ id: label })}
      </Label>)}
    </div>
  )
}
