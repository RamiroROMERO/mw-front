import { FormGroup } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { fromCenterMap, toCenterMap } from './costCenterRules';

// Un selector con BÚSQUEDA por dimensión para elegir los centros de costo de una línea o de un documento (SPEC ERP-CRM-14). Usa SearchSelect (react-select) y no un
// <select> nativo: con muchos centros hay que poder escribir para filtrar. `value`: [{ dimensionId, centerId }]; `onChange` recibe la lista nueva.
// `invalidIds`: dimensiones que faltan (se marcan en rojo). El texto de la dimensión es su nombre; los centros muestran "código - nombre".
const CostCenterFields = ({ dimensions = [], value = [], onChange, disabled = false, invalidIds = [], size = { xxs: 12, sm: 6 } }) => {
  const chosen = toCenterMap(value);
  const handle = (dimensionId, centerId) => onChange(fromCenterMap({ ...chosen, [dimensionId]: Number(centerId) || 0 }));
  return (
    <>
      {dimensions.map((dimension) => (
        <Colxx key={dimension.id} {...size}>
          <FormGroup className="mb-2">
            <SearchSelect
              name={`costCenter-${dimension.id}`}
              label={dimension.name}
              inputValue={chosen[dimension.id] || 0}
              options={dimension.centers.map((center) => ({ value: center.id, label: `${center.code} - ${center.name}` }))}
              onChange={(e) => handle(dimension.id, e.target.value)}
              isDisabled={disabled}
              invalid={invalidIds.includes(dimension.id)}
              aria-label={dimension.name}
            />
          </FormGroup>
        </Colxx>
      ))}
    </>
  );
};

export default CostCenterFields;
