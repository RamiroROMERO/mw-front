import { FormGroup, Input, Label } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { IntlMessages } from '@Helpers/Utils';
import { fromCenterMap, toCenterMap } from './costCenterRules';

// Un selector por dimensión para elegir los centros de costo de una línea o de un documento (SPEC ERP-CRM-14). `value`: [{ dimensionId, centerId }]; `onChange` recibe la lista nueva.
// `invalidIds`: dimensiones que faltan (se marcan en rojo). El texto de la dimensión es su nombre; los centros muestran "código - nombre".
const CostCenterFields = ({ dimensions = [], value = [], onChange, disabled = false, invalidIds = [], size = { xxs: 12, sm: 6 } }) => {
  const chosen = toCenterMap(value);
  const placeholder = IntlMessages('costCenter.select.placeholder');
  const handle = (dimensionId, centerId) => onChange(fromCenterMap({ ...chosen, [dimensionId]: Number(centerId) || 0 }));
  return (
    <>
      {dimensions.map((dimension) => (
        <Colxx key={dimension.id} {...size}>
          <FormGroup className="mb-2">
            <Label className="mb-1">{dimension.name}</Label>
            <Input
              type="select"
              bsSize="sm"
              disabled={disabled}
              invalid={invalidIds.includes(dimension.id)}
              value={chosen[dimension.id] || ''}
              onChange={(e) => handle(dimension.id, e.target.value)}
              aria-label={dimension.name}
            >
              <option value="">{placeholder}</option>
              {dimension.centers.map((center) => <option key={center.id} value={center.id}>{`${center.code} - ${center.name}`}</option>)}
            </Input>
          </FormGroup>
        </Colxx>
      ))}
    </>
  );
};

export default CostCenterFields;
