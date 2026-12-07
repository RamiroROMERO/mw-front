import React, { Suspense, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Alert } from 'reactstrap';
import { onTitleEdit, onBreadcrumbEdit } from '@Redux/actions';
import { adminRoot } from '@Constants/defaultValues';
import Breadcrumb from '@Containers/navs/Breadcrumb';
import { getPrivilegeData } from '@Helpers/Utils';
import { PRIVILEGE_SCREEN } from './entryBalancingRules';
import { useIntl } from 'react-intl';

const Content = React.lazy(() =>
  import('./Content')
);

const canViewScreen = () => {
  try {
    return Boolean(getPrivilegeData(PRIVILEGE_SCREEN).active);
  } catch {
    return false;
  }
};

const EntryBalancing = (props) => {
  const intl = useIntl();
  const dispatch = useDispatch();
  const canView = canViewScreen();

  useEffect(() => {
    dispatch(onTitleEdit("menu.entryBalancing"))
    dispatch(onBreadcrumbEdit(`${adminRoot}/accounting/process/entryBalancing`))
  }, [])

  return (
    <Suspense fallback={<div className="loading" />}>
      <Breadcrumb />
      {canView
        ? <Content {...props} />
        : <Alert color="warning">{intl.formatMessage({ id: 'page.entryBalancing.notice.noAccess' })}</Alert>}
    </Suspense>
  )
};
export default EntryBalancing;
