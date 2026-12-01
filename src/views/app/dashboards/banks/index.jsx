import React, { Suspense, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { onTitleEdit, onBreadcrumbEdit } from '@Redux/actions';
import { adminRoot } from '@Constants/defaultValues';
import Breadcrumb from '@Containers/navs/Breadcrumb';

const Dashboard = React.lazy(() => import('../../../home/banks/BankDashboard'));

// Entrada del menú Dashboards (solo administrador). Es el mismo panel que ve el personal de Bancos en el inicio.
const BanksDashboardPage = (props) => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(onTitleEdit("menu.banks"));
    dispatch(onBreadcrumbEdit(`${adminRoot}/dashboards/banks`));
  }, [dispatch]);

  return (
    <Suspense fallback={<div className="loading" />}>
      <Breadcrumb />
      <Dashboard {...props} />
    </Suspense>
  );
};

export default BanksDashboardPage;
