import React, { Suspense, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { onTitleEdit, onBreadcrumbEdit } from '@Redux/actions';
import { adminRoot } from '@Constants/defaultValues';
import Breadcrumb from '@Containers/navs/Breadcrumb';

const Dashboard = React.lazy(() => import('../../../home/hr/HrDashboard'));

// Entrada del menú Dashboards (solo administrador). Es el mismo panel que ve el personal de RRHH en el inicio.
const HumanResourcesDashboardPage = (props) => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(onTitleEdit("menu.humanResources"));
    dispatch(onBreadcrumbEdit(`${adminRoot}/dashboards/humanResources`));
  }, [dispatch]);

  return (
    <Suspense fallback={<div className="loading" />}>
      <Breadcrumb />
      <Dashboard {...props} />
    </Suspense>
  );
};

export default HumanResourcesDashboardPage;
