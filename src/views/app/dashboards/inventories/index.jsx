import React, { Suspense, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { onTitleEdit, onBreadcrumbEdit } from '@Redux/actions';
import { adminRoot } from '@Constants/defaultValues';
import Breadcrumb from '@Containers/navs/Breadcrumb';

const Dashboard = React.lazy(() => import('../../../home/inventory/InventoryDashboard'));

// Entrada del menú Dashboards (solo administrador). Es el mismo panel que se ve en el inicio según el tipo de usuario.
const InventoriesDashboardPage = (props) => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(onTitleEdit("menu.inventories"));
    dispatch(onBreadcrumbEdit(`${adminRoot}/dashboards/inventories`));
  }, [dispatch]);

  return (
    <Suspense fallback={<div className="loading" />}>
      <Breadcrumb />
      <Dashboard {...props} />
    </Suspense>
  );
};

export default InventoriesDashboardPage;
