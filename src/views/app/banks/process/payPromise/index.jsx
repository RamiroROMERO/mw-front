import React, { Suspense, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { onTitleEdit, onBreadcrumbEdit } from '@Redux/actions';
import { adminRoot } from '@Constants/defaultValues';
import Breadcrumb from '@Containers/navs/Breadcrumb';

const Content = React.lazy(() => import('./Content'));
const PayPromise = (props) => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(onTitleEdit('menu.payPromise'));
    dispatch(onBreadcrumbEdit(`${adminRoot}/banks/process/payPromise`));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Suspense fallback={<div className="loading" />}>
      <Breadcrumb />
      <Content {...props} />
    </Suspense>
  );
};

export default PayPromise;
