import React, { Suspense, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { onTitleEdit, onBreadcrumbEdit } from '@Redux/actions';
import { adminRoot } from '@Constants/defaultValues';
import Breadcrumb from '@Containers/navs/Breadcrumb';
import { getPrivilegeData } from '@Helpers/Utils';
import { DISCOUNT_PRIVILEGE_CODE, hasDiscountPrivilege } from './restaurantRules';
import { WASTE_PRIVILEGE_CODE, hasWastePrivilege } from './restaurantWasteRules';
import { ADJUST_PRIVILEGE_CODE, hasAdjustPrivilege } from './restaurantLoyaltyRules';

const Content = React.lazy(() => import('./Content'));
const Restaurant = (props) => {
  const dispatch = useDispatch();
  // Descuentos y cortesías (99.10.001): sin el privilegio no se muestra el botón (el back también lo exige).
  const canDiscount = hasDiscountPrivilege(getPrivilegeData(DISCOUNT_PRIVILEGE_CODE));
  // Mermas (99.10.002): sin el privilegio no se muestra el botón (el back también lo exige).
  const canWaste = hasWastePrivilege(getPrivilegeData(WASTE_PRIVILEGE_CODE));
  // Ajuste manual de puntos (99.10.003): sin el privilegio no se muestra el botón (el back también lo exige).
  const canAdjustPoints = hasAdjustPrivilege(getPrivilegeData(ADJUST_PRIVILEGE_CODE));

  useEffect(() => {
    dispatch(onTitleEdit('menu.restaurant'));
    dispatch(onBreadcrumbEdit(`${adminRoot}/restaurant/process/restaurant`));
  }, [dispatch]);

  return (
    <Suspense fallback={<div className="loading" />}>
      <Breadcrumb />
      <Content {...props} canDiscount={canDiscount} canWaste={canWaste} canAdjustPoints={canAdjustPoints} />
    </Suspense>
  );
};

export default Restaurant;
