import { adminRoot } from '@Constants/defaultValues';
import { getPrivilegeData } from '@Helpers/Utils';

// Enlace a la Vista 360 de cliente (SPEC ERP-CRM-15) desde otras pantallas (Clientes, Cuentas por Cobrar): solo se ofrece si el usuario tiene el privilegio activo.
export const CUSTOMER360_CODE = '01.02.013';
export const CUSTOMER360_PATH = `${adminRoot}/billing/process/customer360`;
export const canOpenCustomer360 = () => Boolean(getPrivilegeData(CUSTOMER360_CODE)?.active);
// Estado de la navegación: la pantalla lo lee en `location.state.customerId`.
export const customer360State = (customerId) => ({ state: { customerId: Number(customerId) } });
