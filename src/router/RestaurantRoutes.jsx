import React from "react";
import { Route, Routes } from "react-router-dom"
import RestaurantGate from "@Components/RestaurantGate";
const Restaurant = React.lazy(() => import('@Views/app/restaurant/process/restaurant'));
const RestaurantKitchen = React.lazy(() => import('@Views/app/restaurant/process/restaurantKitchen'));
const RestaurantSettings = React.lazy(() => import('@Views/app/restaurant/settings/restaurantSettings'));
const RestaurantReports = React.lazy(() => import('@Views/app/restaurant/reports/restaurantReports'));
const PageNotFound = React.lazy(() => import("@Views/pageNotFound"));

// Menú Restaurante (SPEC ERP-CRM-22): ajustes, proceso y reportes del restaurante; solo existe si la empresa lo habilita (mw_setting.cafeteria_menu).
const RestaurantRoutes = (props) => {
  const { setLoading } = props
  return <RestaurantGate><Routes>
    <Route
      path="/process/restaurant"
      element={<Restaurant setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      path="/process/restaurantKitchen"
      element={<RestaurantKitchen {...props} />} />
    <Route
      path="/settings/restaurantSettings"
      element={<RestaurantSettings setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      path="/reports/restaurantReports"
      element={<RestaurantReports setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      path={`/*`} element={<PageNotFound />} />
  </Routes></RestaurantGate>
}

export default RestaurantRoutes;
