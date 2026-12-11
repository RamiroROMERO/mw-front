import { useIntl } from 'react-intl';
import { Card, CardBody, Row, Button, Input } from 'reactstrap';
import { IntlMessages } from "@Helpers/Utils";
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import ReactTable from '@Components/reactTable';
import useCostsAndPrices from './useCostsAndPrices';
import { countPages, describeRange } from '@Components/modalSearch/searchRules';

const CostsAndPrices = ({ setLoading, canEditCosts = false }) => {

  const intl = useIntl();
  const { dataFull, search, setSearch, currentPage, setCurrentPage, pageSize, pagination,
    rowErrors, fnRowChange, fnSave, fnExport } = useCostsAndPrices({ setLoading, canEditCosts });

  // Marca la celda con error (borde rojo y el motivo al pasar el mouse); los errores solo existen después de intentar guardar.
  const errorOf = (row, field) => rowErrors[row.original.rowKey]?.[field];
  const withError = (row, field, node) => {
    const id = errorOf(row, field);
    return id ? <div className="border border-danger rounded" title={intl.formatMessage({ id })}>{node}</div> : node;
  };

  const inputCell = (field, { disabled = false } = {}) => function InputCell({ row }) {
    return withError(row, field, (
      <Input
        bsSize="sm"
        type="text"
        inputMode="decimal"
        disabled={disabled}
        invalid={!!errorOf(row, field)}
        value={row.original[field] ?? ''}
        onChange={(e) => fnRowChange(row.original.rowKey, field, e.target.value)}
      />
    ));
  };

  // Los precios pertenecen a la distribución: una fila sin distribución no los tiene.
  const priceCell = (field) => function PriceCell({ row }) {
    if (!(Number(row.original.distId) > 0)) return <span className="text-muted">-</span>;
    return inputCell(field)({ row });
  };

  // La unidad de salida de una distribución se muestra como referencia (no se edita aquí).
  function OutputUnitCell({ row }) {
    return <span>{String(row.original.undOutName || '').toUpperCase()}</span>;
  }

  const totalPages = countPages(pagination, pageSize);
  const widthStyle = (px) => ({ headerStyle: { minWidth: `${px}px` }, style: { minWidth: `${px}px` } });

  // Código + Nombre quedan fijos a la izquierda al hacer scroll horizontal (como el
  // LockColumns=3 del legacy), igual que se congelaría la primera columna de un Excel.
  const CODE_WIDTH = 100;
  const NAME_WIDTH = 220;
  const stickyStyle = (px, left) => ({
    headerStyle: { minWidth: `${px}px`, position: 'sticky', left: `${left}px`, zIndex: 2, backgroundColor: '#fff' },
    style: { minWidth: `${px}px`, position: 'sticky', left: `${left}px`, zIndex: 1, backgroundColor: '#fff' }
  });

  const columns = [
    { header: IntlMessages("page.costsAndPrices.table.code"), accessorKey: "code", ...stickyStyle(CODE_WIDTH, 0) },
    { header: IntlMessages("page.costsAndPrices.table.name"), accessorKey: "name", ...stickyStyle(NAME_WIDTH, CODE_WIDTH) },
    { header: IntlMessages("page.costsAndPrices.table.outputUnit"), accessorKey: "undOutName", cell: OutputUnitCell, ...widthStyle(140) },
    { header: IntlMessages("page.costsAndPrices.table.cost"), accessorKey: "costValue", cell: inputCell('costValue', { disabled: !canEditCosts }), ...widthStyle(110) },
    { header: IntlMessages("page.costsAndPrices.table.price1"), accessorKey: "localMinPrice", cell: priceCell('localMinPrice'), ...widthStyle(110) },
    { header: IntlMessages("page.costsAndPrices.table.price2"), accessorKey: "localMedPrice", cell: priceCell('localMedPrice'), ...widthStyle(110) },
    { header: IntlMessages("page.costsAndPrices.table.price3"), accessorKey: "localMaxPrice", cell: priceCell('localMaxPrice'), ...widthStyle(110) },
    { header: IntlMessages("page.costsAndPrices.table.price1Foran"), accessorKey: "foranMinPrice", cell: priceCell('foranMinPrice'), ...widthStyle(130) },
    { header: IntlMessages("page.costsAndPrices.table.price2Foran"), accessorKey: "foranMedPrice", cell: priceCell('foranMedPrice'), ...widthStyle(130) },
    { header: IntlMessages("page.costsAndPrices.table.price3Foran"), accessorKey: "foranMaxPrice", cell: priceCell('foranMaxPrice'), ...widthStyle(130) }
  ];

  return (
    <Row>
      <Colxx xxs="12">
        <Card className="mb-3">
          <CardBody>
            <Row>
              <Colxx xxs="12" sm="6" lg="4">
                <InputField
                  label="page.costsAndPrices.input.search"
                  name="search"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </Colxx>
              <Colxx xxs="12" sm="6" lg="8" className="div-action-button-container">
                <Button color="info" onClick={fnExport}><i className="bi bi-file-earmark-excel" /> {IntlMessages("button.export")}</Button>
                <Button color="primary" onClick={fnSave}><i className="iconsminds-save" /> {IntlMessages("button.save")}</Button>
              </Colxx>
            </Row>
            <p className="text-muted mt-2 mb-0">{intl.formatMessage({ id: "page.costsAndPrices.msg.scope" })}</p>
            {!canEditCosts && (
              <p className="text-muted mt-2 mb-0">{intl.formatMessage({ id: "page.costsAndPrices.msg.costReadOnly" })}</p>
            )}
          </CardBody>
        </Card>
        <ReactTable
          columns={columns}
          data={dataFull}
          options={{ typePagination: 2, pageSize: 500, currentPage, totalPages, setCurrentPage, paginationSummary: describeRange(pagination, new Set(dataFull.map((row) => row.productId)).size) }}
        />
      </Colxx>
    </Row>
  );
}

export default CostsAndPrices;
