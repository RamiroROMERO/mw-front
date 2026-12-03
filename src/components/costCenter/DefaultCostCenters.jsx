import { Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { ContainerWithLabel } from '@Components/containerWithLabel';
import CostCenterFields from './CostCenterFields';

// Selectores del centro de costo por defecto de un registro de configuración (área de facturación, asignación de activo). Solo con el control activo.
const DefaultCostCenters = ({ defaults, label = 'costCenter.defaultLabel', disabled = false }) => {
  if (!defaults.enabled) return null;
  return (
    <Row>
      <Colxx xxs={12}>
        <ContainerWithLabel label={label}>
          <Row>
            <CostCenterFields dimensions={defaults.dimensions} value={defaults.centers} onChange={defaults.setCenters} disabled={disabled} size={{ xxs: 12, sm: 6, lg: 4 }} />
          </Row>
        </ContainerWithLabel>
      </Colxx>
    </Row>
  );
};

export default DefaultCostCenters;
