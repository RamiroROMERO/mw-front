import React, { Suspense, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { onTitleEdit, onBreadcrumbEdit } from '@Redux/actions';
import { adminRoot } from '@Constants/defaultValues';
import Breadcrumb from '@Containers/navs/Breadcrumb';

const Dashboard = React.lazy(() => import('../../../home/admin/AdminDashboard'));

// Entrada del menú Dashboards (solo administrador). Es el mismo panel que se ve en el inicio según el tipo de usuario.
const AdministrationDashboardPage = (props) => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(onTitleEdit("menu.administration"));
    dispatch(onBreadcrumbEdit(`${adminRoot}/dashboards/administration`));
  }, [dispatch]);

  return (
    <Suspense fallback={<div className="loading" />}>
      <Breadcrumb />
      <Dashboard {...props} />
    </Suspense>
  );
};

export default AdministrationDashboardPage;
