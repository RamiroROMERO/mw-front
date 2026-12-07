import { useIntl } from 'react-intl';

export const Checkbox = ({label, name, value, onChange, ...rest}) => {
  const intl = useIntl();
  const genericId = `${name}-${Math.round(Math.random()*100000,0)}`
  return (
    <div className="form-check mb-3">
      <input
        className="form-check-input"
        type="checkbox"
        id={genericId}
        name={name}
        // onClick={onChange}
        onChange={onChange}
        defaultValue={value}
        // value={value}
        checked={value}
        {...rest}
        />
      {label && (<label className="form-check-label" htmlFor={genericId}>
        {intl.formatMessage({ id: label })}
      </label>)}
    </div>
  )
}
