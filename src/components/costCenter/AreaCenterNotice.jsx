import { IntlMessages } from '@Helpers/Utils';
import { showAreaNotice } from './costCenterRules';
import { useCostCenterSettings } from './useCostCenterSettings';

// Leyenda del POS y del cobro de eventos hospitalarios (SPEC ERP-CRM-14): con el control de centros de costo activo, el centro de la factura sale del área de facturación y debe
// estar configurado ANTES de facturar. No pide nada: el selector vive en Ajustes > Áreas de Facturación.
const AreaCenterNotice = () => {
  const settings = useCostCenterSettings();
  if (!showAreaNotice(settings)) return null;
  return (
    <div className="alert alert-info py-2 mt-2 mb-0" role="note">
      <i className="bi bi-info-circle me-2" />{IntlMessages('costCenter.areaNotice')}
    </div>
  );
};

export default AreaCenterNotice;
