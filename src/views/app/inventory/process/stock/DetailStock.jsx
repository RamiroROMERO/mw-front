import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import { Row } from 'reactstrap';
import { ContainerWithLabel } from '@Components/containerWithLabel';

import { balanceColor } from './kardexRules';

const noop = () => { };
// Existencia actual y valor total: en negrita, rojo si son negativos y verde si son positivos.
const BALANCE_FIELDS = ['currentExistence', 'totalValue'];
const BASE_STYLE = { resize: 'none', boxShadow: '0 0 5px rgba(0, 0, 0, 0.1)' };

// Información del producto: los calcula el back (kardexRules.buildSummary solo los da formateados). Primera fila, los costos (máximo,
// mínimo, promedio y última compra). Segunda, la cadena de existencias: entradas - salidas = existencia actual, y existencia x costo = valor total.
const FIELDS_LEFT = [['maximumCost', 'input.maximumCost'], ['minimumCost', 'input.minimumCost'], ['averageCost', 'input.averageCost'], ['lastPurchaseCost', 'page.stock.input.lastPurchase']];
const FIELDS_RIGHT = [['totalInputs', 'input.totalInputs'], ['totalOutputs', 'input.totalOutputs'], ['currentExistence', 'input.currentExistence'], ['totalValue', 'page.stock.input.totalValue']];

const DetailStock = ({ summary }) => {
  // Cada grupo es una fila de cuatro campos que ocupa todo el ancho del recuadro.
  const renderRow = (fields) => (
    <Row>
      {fields.map(([name, label]) => (
        <Colxx xxs="6" lg="3" key={name}>
          {BALANCE_FIELDS.includes(name)
            ? <InputField name={name} label={label} value={summary[name]} onChange={noop} type="text" disabled style={{ ...BASE_STYLE, fontWeight: 'bold', color: balanceColor(summary[name]) }} />
            : <InputField name={name} label={label} value={summary[name]} onChange={noop} type="text" disabled />}
        </Colxx>
      ))}
    </Row>
  );

  return (
    <ContainerWithLabel label="page.stock.title.productInfo">
      {renderRow(FIELDS_LEFT)}
      {renderRow(FIELDS_RIGHT)}
    </ContainerWithLabel>
  )
}

export default DetailStock
