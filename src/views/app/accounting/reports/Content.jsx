import { useNavigate } from "react-router-dom"
import { Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import IconCard from '@Components/cards/IconCard';
import { adminRoot } from '@Constants/defaultValues';

const Reports = (props) => {
  const navigate = useNavigate();
  const propsToCard = [{
    id: 1,
    icon: "large-icon iconsminds-check",
    title: "menu.moduleAudit",
    fnOnclick: () => {
      navigate(
        `${adminRoot}/accounting/reports/moduleAudit`,
        { replace: true }
      );
    }
  },
  {
    id: 2,
    icon: "large-icon iconsminds-switch",
    title: "menu.moduleOpeningClosing",
    fnOnclick: () => {
      navigate(
        `${adminRoot}/accounting/reports/moduleIO`,
        { replace: true }
      );
    }
  },
  {
    id: 3,
    icon: "large-icon bi bi-journal-check",
    title: "menu.accountingClosures",
    fnOnclick: () => {
      navigate(
        `${adminRoot}/accounting/reports/accountingClosures`,
        { replace: true }
      );
    }
  },
  {
    id: 4,
    icon: "large-icon iconsminds-line-chart-1",
    title: "menu.accountingReports",
    fnOnclick: () => {
      navigate(
        `${adminRoot}/accounting/reports/accountingReports`,
        { replace: true }
      );
    }
  },
  {
    id: 5,
    icon: "large-icon iconsminds-financial",
    title: "menu.otherReceivableReports",
    fnOnclick: () => {
      navigate(
        `${adminRoot}/accounting/reports/otherReceivableReports`,
        { replace: true }
      );
    }
  },
  {
    id: 6,
    icon: "large-icon iconsminds-calendar-4",
    title: "menu.cxcWeekly",
    fnOnclick: () => {
      navigate(
        `${adminRoot}/accounting/reports/cxcWeekly`,
        { replace: true }
      );
    }
  },
  {
    id: 7,
    icon: "large-icon iconsminds-receipt-4",
    title: "menu.cxcPaymentHistory",
    fnOnclick: () => {
      navigate(
        `${adminRoot}/accounting/reports/cxcPaymentHistory`,
        { replace: true }
      );
    }
  },
  {
    id: 8,
    icon: "large-icon iconsminds-magnifi-glass",
    title: "menu.cxcInvoiceTrace",
    fnOnclick: () => {
      navigate(
        `${adminRoot}/accounting/reports/cxcInvoiceTrace`,
        { replace: true }
      );
    }
  },
  {
    id: 9,
    icon: "large-icon iconsminds-statistic",
    title: "menu.cxcProjection",
    fnOnclick: () => {
      navigate(
        `${adminRoot}/accounting/reports/cxcProjection`,
        { replace: true }
      );
    }
  },
  {
    id: 10,
    icon: "large-icon bi bi-hospital",
    title: "menu.cxcByInsurer",
    fnOnclick: () => {
      navigate(
        `${adminRoot}/accounting/reports/cxcByInsurer`,
        { replace: true }
      );
    }
  },
  {
    id: 11,
    icon: "large-icon bi bi-search",
    title: "menu.cxpInvoiceTrace",
    fnOnclick: () => {
      navigate(
        `${adminRoot}/accounting/reports/cxpInvoiceTrace`,
        { replace: true }
      );
    }
  },
  {
    id: 12,
    icon: "large-icon iconsminds-receipt-4",
    title: "menu.cxpProviderHistory",
    fnOnclick: () => {
      navigate(
        `${adminRoot}/accounting/reports/cxpProviderHistory`,
        { replace: true }
      );
    }
  },
  {
    id: 13,
    icon: "large-icon iconsminds-money-bag",
    title: "menu.cxpCashInvoices",
    fnOnclick: () => {
      navigate(
        `${adminRoot}/accounting/reports/cxpCashInvoices`,
        { replace: true }
      );
    }
  },
  {
    id: 14,
    icon: "large-icon iconsminds-coins",
    title: "menu.cxpPeriodSummary",
    fnOnclick: () => {
      navigate(
        `${adminRoot}/accounting/reports/cxpPeriodSummary`,
        { replace: true }
      );
    }
  },{
      id: 15,
      icon: "large-icon bi bi-hourglass-split",
      title: "menu.deferralsReport",
      fnOnclick: () => {
        navigate(
          `${adminRoot}/accounting/reports/deferralsReport`,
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
export default Reports;