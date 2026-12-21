import { useNavigate } from "react-router-dom"
import { Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import IconCard from '@Components/cards/IconCard';
import { adminRoot } from '@Constants/defaultValues';

const Process = () => {
  const history = useNavigate();
  const propsToCard = [{
    id: 1,
    icon: "large-icon simple-icon-note",
    title: "menu.checkRequest",
    fnOnclick: () => {
      history(
        `${adminRoot}/banks/process/checkRequest`,
        { replace: true }
      );
    }
  },
  {
    id: 2,
    icon: "large-icon bi bi-card-text",
    title: "menu.checks",
    fnOnclick: () => {
      history(
        `${adminRoot}/banks/process/checks`,
        { replace: true }
      );
    }
  },
  {
    id: 3,
    icon: "large-icon bi bi-arrow-right-square",
    title: "menu.transfers",
    fnOnclick: () => {
      history(
        `${adminRoot}/banks/process/transfers`,
        { replace: true }
      );
    }
  },
  {
    id: 4,
    icon: "large-icon bi bi-arrow-left-right",
    title: "menu.transBetweenAccounts",
    fnOnclick: () => {
      history(
        `${adminRoot}/banks/process/transBetweenAccounts`,
        { replace: true }
      );
    }
  },
  {
    id: 6,
    icon: "large-icon iconsminds-financial",
    title: "menu.customerDeposits",
    fnOnclick: () => {
      history(
        `${adminRoot}/banks/process/customerDeposits`,
        { replace: true }
      );
    }
  },
  {
    id: 6,
    icon: "large-icon bi bi-cash-coin",
    title: "menu.variousDeposits",
    fnOnclick: () => {
      history(
        `${adminRoot}/banks/process/variousDeposits`,
        { replace: true }
      );
    }
  },
  {
    id: 7,
    icon: "large-icon iconsminds-dollar",
    title: "menu.cashWithdrawal",
    fnOnclick: () => {
      history(
        `${adminRoot}/banks/process/cashWithdrawal`,
        { replace: true }
      );
    }
  },
  {
    id: 9,
    icon: "large-icon simple-icon-docs",
    title: "menu.debCredNotes",
    fnOnclick: () => {
      history(
        `${adminRoot}/banks/process/debCredNotes`,
        { replace: true }
      );
    }
  },
  {
    id: 10,
    icon: "large-icon iconsminds-bank",
    title: "menu.bankStatements",
    fnOnclick: () => {
      history(
        `${adminRoot}/banks/process/bankStatements`,
        { replace: true }
      );
    }
  },
  {
    id: 11,
    icon: "large-icon bi bi-journal-check",
    title: "menu.payPromise",
    fnOnclick: () => {
      history(
        `${adminRoot}/banks/process/payPromise`,
        { replace: true }
      );
    }
  },
  {
    id: 12,
    icon: "large-icon bi bi-wallet2",
    title: "menu.employeeAdvances",
    fnOnclick: () => {
      history(
        `${adminRoot}/banks/process/employeeAdvances`,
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
export default Process;