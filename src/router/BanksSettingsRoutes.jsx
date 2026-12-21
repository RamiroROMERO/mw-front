import React from "react";
import { Route, Routes } from "react-router-dom"

// Ocultos del menú y de las rutas por decisión (2026-12-01): Depósitos de Afiliadas y Traslados entre afiliadas no se usan hoy (sin transacciones entre afiliadas) y Caja Chica se completa al final de la migración.
const PageNotFound = React.lazy(() => import("@Views/pageNotFound"));
const BanksSettings = React.lazy(() => import('@Views/app/banks/settings'));
const BanksAccounts = React.lazy(() => import('@Views/app/banks/settings/banksAccounts'));
const Scheduling = React.lazy(() => import('@Views/app/banks/settings/scheduling'));
const ExpenseCategories = React.lazy(() => import('@Views/app/banks/settings/expenseCategories'));

const BanksSettingsRoutes = (props) => {
  const { setLoading } = props;
  return <Routes>
    <Route
      index
      element={<BanksSettings {...props} setLoading={setLoading} match={{ isExact: true, params: {} }} />}
    />
    <Route
      index
      path="/banksAccounts"
      element={<BanksAccounts setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/scheduling"
      element={<Scheduling setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/expenseCategories"
      element={<ExpenseCategories setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route path={`/*`} element={<PageNotFound />} />
  </Routes>
}

export default BanksSettingsRoutes;