import DateHelper from '@Helpers/DateHelper'
import { formatNumber } from '@Helpers/Utils'

const fieldTypes = ['date', 'number', 'currency']

export const SimpleTableTD = ({ value, formatTd, item, index }) => {

  let formatedValue = '', textAlign = formatTd.align || 'left'
  const { type, format = '', prefix = '', cell, className = '', rowHeader = false } = formatTd

  if (typeof cell === 'function') {
    formatedValue = cell(item, index);
  } else if (!fieldTypes.includes(type)) {
    formatedValue = value;
  } else if (type == 'date' && format != '') {
    formatedValue = DateHelper.format(value, format);
  } else if (type == 'number') {
    textAlign = formatTd.align || 'right';
    formatedValue = formatNumber(value, '', 2);
  }
  else if (type == 'currency') {
    textAlign = formatTd.align || 'right';
    formatedValue = formatNumber(value, prefix, 2);
  }

  const classes = `text-${textAlign} ${className}`.trim()
  return rowHeader
    ? <th scope="row" className={classes}>{formatedValue}</th>
    : <td className={classes}>{formatedValue}</td>
}
