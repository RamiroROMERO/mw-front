import { Row } from 'reactstrap';
import CostCenterFields from './CostCenterFields';

// Selectores de centro de costo del documento: solo se muestran si la cuenta elegida es de resultados y el control está activo (SPEC ERP-CRM-14).
const DocumentCostCenters = ({ costCenters, accountCode, disabled = false, size = { xxs: 12, md: 6 } }) => {
  if (!costCenters.requiredFor(accountCode)) return null;
  return (
    <Row>
      <CostCenterFields dimensions={costCenters.dimensions} value={costCenters.centers} onChange={costCenters.setCenters} disabled={disabled} size={size} />
    </Row>
  );
};

export default DocumentCostCenters;
