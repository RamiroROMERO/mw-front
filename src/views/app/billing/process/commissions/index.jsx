import React, { Suspense, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { onTitleEdit, onBreadcrumbEdit } from '@Redux/actions';
import { adminRoot } from '@Constants/defaultValues';
import Breadcrumb from '@Containers/navs/Breadcrumb';

const Content = React.lazy(() => import('./Content'));
const Commissions = (props) => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(onTitleEdit('menu.commissions'));
    dispatch(onBreadcrumbEdit(`${adminRoot}/billing/process/commissions`));
  }, []);

  return (
    <Suspense fallback={<div className="loading" />}>
      <Breadcrumb />
      <Content {...props} />
    </Suspense>
  );
};

export default Commissions;
