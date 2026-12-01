import React, { Suspense, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { onTitleEdit, onBreadcrumbEdit } from '@Redux/actions';
import { adminRoot } from '@Constants/defaultValues';
import Breadcrumb from '@Containers/navs/Breadcrumb';

const Dashboard = React.lazy(() => import('../../../home/hospital/HospitalDashboard'));

// Entrada del menú Dashboards (solo administrador). Es el mismo panel que ve el personal del hospital en el inicio.
const HospitalDashboardPage = (props) => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(onTitleEdit("menu.hospital"));
    dispatch(onBreadcrumbEdit(`${adminRoot}/dashboards/hospital`));
  }, [dispatch]);

  return (
    <Suspense fallback={<div className="loading" />}>
      <Breadcrumb />
      <Dashboard {...props} />
    </Suspense>
  );
};

export default HospitalDashboardPage;
