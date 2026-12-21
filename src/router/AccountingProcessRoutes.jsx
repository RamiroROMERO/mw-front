import React from "react";
import { Route, Routes } from "react-router-dom"

const PageNotFound = React.lazy(() => import("@Views/pageNotFound"));

const AccountingProcess = React.lazy(() => import('@Views/app/accounting/process'));
const AccountsReceivable = React.lazy(() => import('@Views/app/accounting/process/accountsReceivable'));
const AccountsToPay = React.lazy(() => import('@Views/app/accounting/process/accountsToPay'));
const DailyItems = React.lazy(() => import('@Views/app/accounting/process/dailyItems'));
const DiaryBook = React.lazy(() => import('@Views/app/accounting/process/diaryBook'));
const Ledger = React.lazy(() => import('@Views/app/accounting/process/ledger'));
const CashFlow = React.lazy(() => import('@Views/app/accounting/process/cashFlow'));
const Deferrals = React.lazy(() => import('@Views/app/accounting/process/deferrals'));
const Allocations = React.lazy(() => import('@Views/app/accounting/process/allocations'));
const Loans = React.lazy(() => import('@Views/app/accounting/process/loans'));
const CashFlowProjection = React.lazy(() => import('@Views/app/accounting/process/cashFlowProjection'));
const BudgetPlanning = React.lazy(() => import('@Views/app/accounting/process/budgetPlanning'));
const AccountReconciliation = React.lazy(() => import('@Views/app/accounting/process/accountReconciliation'));
const CloseChecklist = React.lazy(() => import('@Views/app/accounting/process/closeChecklist'));
const Obligations = React.lazy(() => import('@Views/app/accounting/process/obligations'));
const InfoRequests = React.lazy(() => import('@Views/app/accounting/process/infoRequests'));
const EntryBalancing = React.lazy(() => import('@Views/app/accounting/process/entryBalancing'));
const AdminExpenses = React.lazy(() => import('@Views/app/accounting/process/adminExpenses'));

const AccountingProcessRoutes = (props) => {
  const { setLoading } = props;
  return <Routes>
    <Route
      index
      element={<AccountingProcess {...props} setLoading={setLoading} match={{ isExact: true, params: {} }} />}
    />
    <Route
      index
      path="/accountsReceivable"
      element={<AccountsReceivable setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/accountsToPay"
      element={<AccountsToPay setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/dailyItems"
      element={<DailyItems setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/diaryBook"
      element={<DiaryBook setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/ledger"
      element={<Ledger setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/cashFlow"
      element={<CashFlow setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/deferrals"
      element={<Deferrals setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/allocations"
      element={<Allocations setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/loans"
      element={<Loans setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/cashFlowProjection"
      element={<CashFlowProjection setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/budgetPlanning"
      element={<BudgetPlanning setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/accountReconciliation"
      element={<AccountReconciliation setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/closeChecklist"
      element={<CloseChecklist setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/infoRequests"
      element={<InfoRequests setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/obligations"
      element={<Obligations setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/adminExpenses"
      element={<AdminExpenses setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/entryBalancing"
      element={<EntryBalancing setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route path={`/*`} element={<PageNotFound />} />
  </Routes>
}

export default AccountingProcessRoutes;