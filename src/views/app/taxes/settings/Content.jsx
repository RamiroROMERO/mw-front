import { useNavigate } from "react-router-dom"
import { Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import IconCard from '@Components/cards/IconCard';
import { adminRoot } from '@Constants/defaultValues';

const Settings = () => {
  const history = useNavigate();
  const propsToCard = [{
    id: 1,
    icon: "large-icon bi bi-calendar2-week",
    title: "menu.fiscalPeriods",
    fnOnclick: () => {
      history(
        `${adminRoot}/taxes/settings/fiscalPeriods`,
        { replace: true }
      );
    }
  },
  {
    id: 2,
    icon: "large-icon bi bi-list-ol",
    title: "menu.typesTaxes",
    fnOnclick: () => {
      history(
        `${adminRoot}/taxes/settings/typesTaxes`,
        { replace: true }
      );
    }
  },
  {
    id: 3,
    icon: "large-icon bi bi-list-stars",
    title: "menu.typesRetention",
    fnOnclick: () => {
      history(
        `${adminRoot}/taxes/settings/typeRetentions`,
        { replace: true }
      );
    }
  },
  {
    id: 4,
    icon: "large-icon bi bi-calendar-check",
    title: "menu.declarationTypes",
    fnOnclick: () => {
      history(
        `${adminRoot}/taxes/settings/declarationTypes`,
        { replace: true }
      );
    }
  },
  {
    id: 5,
    icon: "large-icon bi bi-journal-check",
    title: "menu.fiscalAccounts",
    fnOnclick: () => {
      history(
        `${adminRoot}/taxes/settings/fiscalAccounts`,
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