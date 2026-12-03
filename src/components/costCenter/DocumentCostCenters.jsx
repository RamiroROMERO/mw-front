import { Row } from 'reactstrap';
import CostCenterFields from './CostCenterFields';

// Selectores de centro de costo del documento: solo se muestran si la cuenta elegida es de resultados y el control está activo (SPEC ERP-CRM-14).
// `required` (opcional) reemplaza a la cuenta: para documentos que van a resultados sin elegir una cuenta en pantalla.
const DocumentCostCenters = ({ costCenters, accountCode, required, disabled = false, size = { xxs: 12, md: 6 } }) => {
  const show = required === undefined ? costCenters.requiredFor(accountCode) : Boolean(required) && costCenters.enabled;
  if (!show) return null;
  return (
    <Row>
      <CostCenterFields dimensions={costCenters.dimensions} value={costCenters.centers} onChange={costCenters.setCenters} disabled={disabled} size={size} />
    </Row>
  );
};

export default DocumentCostCenters;
