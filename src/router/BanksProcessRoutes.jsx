import React from "react";
import { Route, Routes } from "react-router-dom"

// Ocultos del menú y de las rutas por decisión (2026-12-01): Depósitos de Afiliadas y Traslados entre afiliadas no se usan hoy (sin transacciones entre afiliadas) y Caja Chica se completa al final de la migración.
const PageNotFound = React.lazy(() => import("@Views/pageNotFound"));
const BanksProcess = React.lazy(() => import('@Views/app/banks/process'));
const CheckRequest = React.lazy(() => import('@Views/app/banks/process/checkRequest'));
const PayPromise = React.lazy(() => import('@Views/app/banks/process/payPromise'));
const EmployeeAdvances = React.lazy(() => import('@Views/app/banks/process/employeeAdvances'));
const Checks = React.lazy(() => import('@Views/app/banks/process/checks'));
const Transfers = React.lazy(() => import('@Views/app/banks/process/transfers'));
const TransBetweenAccounts = React.lazy(() => import('@Views/app/banks/process/transBetweenAccounts'));
const CustomerDeposits = React.lazy(() => import('@Views/app/banks/process/customerDeposits'));
const VariousDeposits = React.lazy(() => import('@Views/app/banks/process/variousDeposits'));
const CashWithdrawal = React.lazy(() => import('@Views/app/banks/process/cashWithdrawal'));
const DebCredNotes = React.lazy(() => import('@Views/app/banks/process/debCredNotes'));
const BankStatements = React.lazy(() => import('@Views/app/banks/process/bankStatements'));

const BanksProcessRoutes = (props) => {
  const { setLoading } = props;
  return <Routes>
    <Route
      index
      element={<BanksProcess {...props} setLoading={setLoading} match={{ isExact: true, params: {} }} />}
    />
    <Route
      index
      path="/checkRequest"
      element={<CheckRequest setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/payPromise"
      element={<PayPromise setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/employeeAdvances"
      element={<EmployeeAdvances setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/checks"
      element={<Checks setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/transBetweenAccounts"
      element={<TransBetweenAccounts setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/transfers"
      element={<Transfers setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/cashWithdrawal"
      element={<CashWithdrawal setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/CustomerDeposits"
      element={<CustomerDeposits setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/variousDeposits"
      element={<VariousDeposits setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/debCredNotes"
      element={<DebCredNotes setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/bankStatements"
      element={<BankStatements setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route path={`/*`} element={<PageNotFound />} />
  </Routes>
}

export default BanksProcessRoutes;