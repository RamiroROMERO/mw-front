import React from "react";
import { Route, Routes } from "react-router-dom"

import CafeteriaGate from "@Components/CafeteriaGate";
const PageNotFound = React.lazy(() => import("@Views/pageNotFound"));
const Customers = React.lazy(() => import("@Views/app/billing/process/customers"));
const Customer360 = React.lazy(() => import("@Views/app/billing/process/customer360"));
const Collections = React.lazy(() => import("@Views/app/billing/process/collections"));
const Pipeline = React.lazy(() => import("@Views/app/billing/process/pipeline"));
const Invoicing = React.lazy(() => import("@Views/app/billing/process/invoicing"));
const PointSales = React.lazy(() => import("@Views/app/billing/process/pointSales"));
const Cafeteria = React.lazy(() => import("@Views/app/billing/process/cafeteria"));
const CafeteriaKitchen = React.lazy(() => import("@Views/app/billing/process/cafeteriaKitchen"));
const CreditNotes = React.lazy(() => import("@Views/app/billing/process/custCreditNotes"));
const DebitNotes = React.lazy(() => import("@Views/app/billing/process/custDebitNotes"));
const Quotes = React.lazy(() => import("@Views/app/billing/process/quotes"));
const PurchaseOrders = React.lazy(() => import("@Views/app/billing/process/purchaseOrders"));

const BillingProcess = React.lazy(() =>
  import('@Views/app/billing/process')
);

const BillingProcessRoutes = (props) => {
  const { setLoading } = props;
  return <Routes>
    <Route
      index
      element={<BillingProcess {...props} setLoading={setLoading} match={{ isExact: true, params: {} }} />}
    />
    <Route
      index
      path="/customers"
      element={<Customers setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/customer360"
      element={<Customer360 setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/collections"
      element={<Collections setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/pipeline"
      element={<Pipeline setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/quotes"
      element={<Quotes setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/purchaseOrders"
      element={<PurchaseOrders setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/invoicing"
      element={<Invoicing setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/cafeteria"
      element={<CafeteriaGate><Cafeteria setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} /></CafeteriaGate>} />
    <Route
      path="/cafeteriaKitchen"
      element={<CafeteriaGate><CafeteriaKitchen {...props} /></CafeteriaGate>} />
    <Route
      index
      path="/pointSales"
      element={<PointSales setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/custDebitNotes"
      element={<DebitNotes setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      index
      path="/custCreditNotes"
      element={<CreditNotes setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route path={`/*`} element={<PageNotFound />} />
  </Routes>
}

export default BillingProcessRoutes;