import React, { Suspense, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { onTitleEdit, onBreadcrumbEdit } from '@Redux/actions';
import { adminRoot } from '@Constants/defaultValues';
import Breadcrumb from '@Containers/navs/Breadcrumb';

const Content = React.lazy(() => import('./Content'));
const CashFlowProjection = (props) => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(onTitleEdit('menu.cashFlowProjection'));
    dispatch(onBreadcrumbEdit(`${adminRoot}/accounting/process/cashFlowProjection`));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Suspense fallback={<div className="loading" />}>
      <Breadcrumb />
      <Content {...props} />
    </Suspense>
  );
};

export default CashFlowProjection;
