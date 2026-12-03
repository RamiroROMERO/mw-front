import { Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { useCostCenterSettings } from './useCostCenterSettings';

// Filtro por dimensión y centro de costo de los reportes de Contabilidad (SPEC ERP-CRM-14, entrega E). Dos selectores con búsqueda: la dimensión y, elegida esta, sus centros.
// `onChange(patch)` recibe { dimensionId, centerId } parcial (cambiar de dimensión limpia el centro). No muestra nada si la empresa no tiene dimensiones.
const CenterFilter = ({ dimensionId = 0, centerId = 0, onChange, size = { xxs: 12, sm: 6, lg: 4 } }) => {
  const { dimensions } = useCostCenterSettings();
  if (!dimensions.length) return null;
  const dimension = dimensions.find((item) => item.id === Number(dimensionId));
  return (
    <Row>
      <Colxx {...size}>
        <SearchSelect
          label="costCenter.filter.dimension"
          name="dimensionId"
          inputValue={Number(dimensionId) || 0}
          options={dimensions.map((item) => ({ value: item.id, label: `${item.code} - ${item.name}` }))}
          onChange={(e) => onChange({ dimensionId: Number(e.target.value) || 0, centerId: 0 })}
        />
      </Colxx>
      <Colxx {...size}>
        <SearchSelect
          label="costCenter.filter.center"
          name="centerId"
          inputValue={Number(centerId) || 0}
          options={(dimension ? dimension.centers : []).map((center) => ({ value: center.id, label: `${center.code} - ${center.name}` }))}
          isDisabled={!dimension}
          onChange={(e) => onChange({ centerId: Number(e.target.value) || 0 })}
        />
      </Colxx>
    </Row>
  );
};

export default CenterFilter;
