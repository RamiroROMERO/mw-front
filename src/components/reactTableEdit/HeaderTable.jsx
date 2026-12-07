import { HeaderItem } from './HeaderItem'
import { useIntl } from 'react-intl';

export const HeaderTable = ({columns=[]}) => {
  const intl = useIntl();
  return (
    <thead>
      <tr>
      {columns.map((elem, key)=>{
        return(
          <HeaderItem key={key} label={intl.formatMessage({ id: elem.label })} headerStyle={elem.headerStyle}/>
        )
      })}
      </tr>
    </thead>
  )
}
