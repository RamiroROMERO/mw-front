import React, { Suspense, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { onTitleEdit, onBreadcrumbEdit } from '@Redux/actions';
import { adminRoot } from '@Constants/defaultValues';
import Breadcrumb from '@Containers/navs/Breadcrumb';

const Dashboard = React.lazy(() => import('../../../home/accounting/AccountingDashboard'));

// Entrada del menú Dashboards (solo administrador). Es el mismo panel que ve el personal de Contabilidad en el inicio.
const AccountingDashboardPage = (props) => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(onTitleEdit("menu.accounting"));
    dispatch(onBreadcrumbEdit(`${adminRoot}/dashboards/accounting`));
  }, [dispatch]);

  return (
    <Suspense fallback={<div className="loading" />}>
      <Breadcrumb />
      <Dashboard {...props} />
    </Suspense>
  );
};

export default AccountingDashboardPage;
