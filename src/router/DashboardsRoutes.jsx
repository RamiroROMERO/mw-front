import React from "react";
import { Route, Routes } from "react-router-dom"

const PageNotFound = React.lazy(() => import("@Views/pageNotFound"));
const Dashboards = React.lazy(() => import("@Views/app/dashboards"));
const BillingSales = React.lazy(() => import("@Views/app/dashboards/billing/sales"));
const Administration = React.lazy(() => import('@Views/app/dashboards/administration'));
const Inventories = React.lazy(() => import('@Views/app/dashboards/inventories'));
const HumanResources = React.lazy(() => import('@Views/app/dashboards/humanResources'));
const Banks = React.lazy(() => import('@Views/app/dashboards/banks'));
const Accounting = React.lazy(() => import('@Views/app/dashboards/accounting'));
const Hospital = React.lazy(() => import('@Views/app/dashboards/hospital'));
const ProductCatalog = React.lazy(() => import('@Views/app/dashboards/productCatalog'));

const DashboardsRoutes = (props) => {
  const { setLoading } = props
  return <Routes>
    <Route
      index
      element={<Dashboards {...props} setLoading={setLoading} match={{ isExact: true, params: {} }} />} >
    </Route>
    <Route
      index
      path="/billingSales"
      element={<BillingSales setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      path="/hospital"
      element={<Hospital setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      path="/accounting"
      element={<Accounting setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      path="/administration"
      element={<Administration setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      path="/banks"
      element={<Banks setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      path="/humanResources"
      element={<HumanResources setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      path="/inventories"
      element={<Inventories setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/productCatalog"
      element={<ProductCatalog setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      path={`/*`} element={<PageNotFound />} />
  </Routes >
}

export default DashboardsRoutes