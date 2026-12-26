import React from 'react';
import { isAdminUser } from './admin/adminDashboardRules';
import { hasInventoryAccess } from './inventory/inventoryDashboardRules';
import { hasHrAccess, hasScheduleAccess } from './hr/hrDashboardRules';
import { hasBanksAccess } from './banks/bankDashboardRules';
import { hasAccountingAccess } from './accounting/accountingDashboardRules';
import { hasHospitalAccess } from './hospital/hospitalDashboardRules';
const AdminDashboard = React.lazy(() => import('./admin/AdminDashboard'));
const InventoryDashboard = React.lazy(() => import('./inventory/InventoryDashboard'));
const HrDashboard = React.lazy(() => import('./hr/HrDashboard'));
const BankDashboard = React.lazy(() => import('./banks/BankDashboard'));
const AccountingDashboard = React.lazy(() => import('./accounting/AccountingDashboard'));
const HospitalDashboard = React.lazy(() => import('./hospital/HospitalDashboard'));
const ContentHotel = React.lazy(() => import('./ContentHotel'));
const ContentHR = React.lazy(() => import('./ContentHR'));

const readStorage = (key) => {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
};

// El inicio depende del tipo de usuario: el administrador del sistema ve su tablero de indicadores; el personal de inventarios (pantalla Existencias asignada y activa) ve el panel de inventarios; el de RRHH (pantalla Empleados asignada y activa) ve el de RRHH y el de Bancos (pantalla Libro de Bancos asignada y activa) ve el de Bancos y el de Contabilidad (pantalla Partidas de Diario asignada y activa) ve el de Contabilidad;
// el resto conserva el inicio de siempre: hotel, o la programación de RRHH si tiene Empleados o Proyectos.
const Content = (props) => {
  const { setLoading } = props;

  if (isAdminUser(readStorage('mw_current_user'))) {
    return <AdminDashboard setLoading={setLoading} />;
  }

  if (hasInventoryAccess(readStorage('mw_current_userModules'))) {
    return <InventoryDashboard setLoading={setLoading} />;
  }

  if (hasHrAccess(readStorage('mw_current_userModules'))) {
    return <HrDashboard setLoading={setLoading} />;
  }

  if (hasBanksAccess(readStorage('mw_current_userModules'))) {
    return <BankDashboard setLoading={setLoading} />;
  }

  if (hasAccountingAccess(readStorage('mw_current_userModules'))) {
    return <AccountingDashboard setLoading={setLoading} />;
  }

  if (hasHospitalAccess(readStorage('mw_current_userModules'))) {
    return <HospitalDashboard setLoading={setLoading} />;
  }

  const companyData = readStorage('mw_current_company');
  if (companyData) {
    if (companyData.enableHotelMenu) {
      return <ContentHotel setLoading={setLoading} />;
    }
    if (hasScheduleAccess(readStorage('mw_current_userModules'))) {
      return <ContentHR setLoading={setLoading} />;
    }
  }

  return (<></>)
}
export default Content;
