import { useNavigate } from "react-router-dom"
import { Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import IconCard from '@Components/cards/IconCard';
import { adminRoot } from '@Constants/defaultValues';

const Production = () => {
  const history = useNavigate();
  const propsToCard = [{
    id: 1,
    icon: "large-icon iconsminds-files",
    title: "menu.taxDocuments",
    fnOnclick: () => {
      history(
        `${adminRoot}/settings/taxDocuments`,
        { replace: true }
      );
    }
  },
  {
    id: 2,
    icon: "large-icon iconsminds-file",
    title: "menu.internalDocuments",
    fnOnclick: () => {
      history(
        `${adminRoot}/accounting/settings/itemsCodes`,
        { replace: true }
      );
    }
  },
  {
    id: 3,
    icon: "large-icon bi bi-building",
    title: "menu.companyInformation",
    fnOnclick: () => {
      history(
        `${adminRoot}/settings/companyInformation`,
        { replace: true }
      );
    }
  },
  {
    id: 4,
    icon: "large-icon iconsminds-coins-2",
    title: "menu.currency",
    fnOnclick: () => {
      history(
        `${adminRoot}/settings/currency`,
        { replace: true }
      );
    }
  },
  {
    id: 5,
    icon: "large-icon iconsminds-conference",
    title: "menu.providerTypes",
    fnOnclick: () => {
      history(
        `${adminRoot}/settings/providerTypes`,
        { replace: true }
      );
    }
  },
  {
    id: 6,
    icon: "large-icon iconsminds-business-man-woman",
    title: "menu.customerTypes",
    fnOnclick: () => {
      history(
        `${adminRoot}/settings/customerTypes`,
        { replace: true }
      );
    }
  },
  {
    id: 8,
    icon: "large-icon bi bi-clock-history",
    title: "menu.changeHistory",
    fnOnclick: () => {
      history(
        `${adminRoot}/settings/changeHistory`,
        { replace: true }
      );
    }
  },
  {
    id: 9,
    icon: "large-icon bi bi-person-badge",
    title: "menu.roles",
    fnOnclick: () => {
      history(
        `${adminRoot}/settings/roles`,
        { replace: true }
      );
    }
  },
  {
    id: 10,
    icon: "large-icon bi bi-patch-check",
    title: "menu.approvalRules",
    fnOnclick: () => {
      history(
        `${adminRoot}/settings/approvalRules`,
        { replace: true }
      );
    }
  },
  {
    id: 99,
    icon: "large-icon bi bi-person-lines-fill",
    title: "menu.approvalDelegations",
    fnOnclick: () => {
      history(
        `${adminRoot}/settings/approvalDelegations`,
        { replace: true }
      );
    }
  },
  {
    id: 11,
    icon: "large-icon bi bi-alarm",
    title: "menu.scheduledTasks",
    fnOnclick: () => {
      history(
        `${adminRoot}/settings/scheduledTasks`,
        { replace: true }
      );
    }
  }
  // Intercompañías oculto hasta que se necesite: descomentar (y agregar la coma de la tarjeta anterior) para mostrarlo de nuevo.
  // {
  //   id: 7,
  //   icon: "large-icon iconsminds-building",
  //   title: "menu.intercompanies",
  //   fnOnclick: () => {
  //     history(
  //       `${adminRoot}/settings/intercompanies`,
  //       { replace: true }
  //     );
  //   }
  // }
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
export default Production;