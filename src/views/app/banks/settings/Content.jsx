import { useNavigate } from "react-router-dom"
import { Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import IconCard from '@Components/cards/IconCard';
import { adminRoot } from '@Constants/defaultValues';

const Settings = () => {
  const history = useNavigate();
  const propsToCard = [{
    id: 1,
    icon: "large-icon simple-icon-book-open",
    title: "menu.banksAccounts",
    fnOnclick: () => {
      history(
        `${adminRoot}/banks/settings/banksAccounts`,
        { replace: true }
      );
    }
  },
  {
    id: 2,
    icon: "large-icon bi bi-calendar4-week",
    title: "menu.scheduling",
    fnOnclick: () => {
      history(
        `${adminRoot}/banks/settings/scheduling`,
        { replace: true }
      );
    }
  },
  {
    id: 3,
    icon: "large-icon bi bi-tags",
    title: "menu.expenseCategories",
    fnOnclick: () => {
      history(
        `${adminRoot}/banks/settings/expenseCategories`,
        { replace: true }
      );
    }
  }
  ]
  return (
    <>
      <Row className="icon-cards-row mb-2">
        {propsToCard.map((item) => {
          return (
            <Colxx xxs="6" sm="4" md="3" lg="2" key={`icon_card_${item.id}`}>
              <IconCard {...item} className="mb-4" />
            </Colxx>
          );
        })}
      </Row>
    </>
  );
}
export default Settings;