import { Colxx } from '@Components/common/CustomBootstrap';
import { useState } from 'react'
import { RadioItem } from './RadioItem';
import { useIntl } from 'react-intl';

export const CustomRadio = (props) => {
  const intl = useIntl();
  const { title = "", list = [], fnExecute = undefined, display } = props;

  const [selectedIndex, setSelectedIndex] = useState(1);

  const handleListItemClick = (event, index) => {
    setSelectedIndex(index);
    if (fnExecute) {
      fnExecute(index);
    }
  };

  return (
    <>
      {title !== "" && (<><h6>{intl.formatMessage({ id: title })}</h6><hr /></>)}
      <Colxx className="mb-4 radio-custom-container">
        {list.map((item, key) => {
          return (
            <RadioItem
              key={key}
              id={item.id}
              caption={item.name}
              image={item.image}
              selectedIndex={selectedIndex}
              handleClick={handleListItemClick}
            />
          )
        })}
      </Colxx>
    </>
  )
}
