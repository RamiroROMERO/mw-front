import React from "react";
import { Route, Routes } from "react-router-dom"

const PageNotFound = React.lazy(() => import("@Views/pageNotFound"));
const FiscalPeriods = React.lazy(() => import('@Views/app/taxes/settings/fiscalPeriods'));
const TypesTaxes = React.lazy(() => import('@Views/app/taxes/settings/typesTaxes'));
const TypesRetention = React.lazy(() => import('@Views/app/taxes/settings/typesRetention'));
const DeclarationTypes = React.lazy(() => import('@Views/app/taxes/settings/declarationTypes'));
const FiscalAccounts = React.lazy(() => import('@Views/app/taxes/settings/fiscalAccounts'));
const TaxSettings = React.lazy(() => import('@Views/app/taxes/settings'));

const TaxSettingsRoutes = (props) => {
  const { setLoading } = props;
  return <Routes>
    <Route
      index
      element={<TaxSettings {...props} setLoading={setLoading} match={{ isExact: true, params: {} }} />}
    />
    <Route
      index
      path="/fiscalPeriods"
      element={<FiscalPeriods setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/typesTaxes"
      element={<TypesTaxes setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/typeRetentions"
      element={<TypesRetention setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/declarationTypes"
      element={<DeclarationTypes setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/fiscalAccounts"
      element={<FiscalAccounts setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route path={`/*`} element={<PageNotFound />} />
  </Routes>
}

export default TaxSettingsRoutes;