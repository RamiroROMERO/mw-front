import { Progress } from 'reactstrap'
import { useIntl } from 'react-intl';

export const ProgressBar = ({ value = 0, color = 'primary', label = '', showValue = false, className = '' }) => {
  const intl = useIntl();
  return (
    <div className={className}>
      {label && <span className="d-block mb-1">{intl.formatMessage({ id: label })}</span>}
      <Progress color={color} value={value} style={{ height: '0.6rem' }}>
        {showValue ? `${value}%` : null}
      </Progress>
    </div>
  )
}
