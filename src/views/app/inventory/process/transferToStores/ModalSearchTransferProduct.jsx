import { useMemo } from 'react'
import { ModalSearchContent } from '@Components/modalSearch'
import { IntlMessages, formatNumber } from '@Helpers/Utils'

// Buscador de productos del traslado: busca en el servidor (de 50 en 50) los productos del almacén origen con su existencia y costo. Elegir uno (ícono de la fila) cierra el
// buscador y abre la modal de cantidad. data = { url, storeId, onSelectProduct(product) }.
const mapRow = (item) => ({ ...item, costText: formatNumber(item.cost), stockText: formatNumber(item.stock) })

const ModalSearchTransferProduct = ({ data, setOpen }) => {
  const { url, storeId, onSelectProduct } = data

  // IntlMessages es un hook: se llama aquí arriba, no dentro de useMemo.
  const textCode = IntlMessages('table.column.code')
  const textName = IntlMessages('table.column.name')
  const textStock = IntlMessages('input.currentExistence')
  const textCost = IntlMessages('table.column.cost')
  const textSelect = IntlMessages('page.transfersToStores.search.select')

  const columns = useMemo(() => [
    { text: textCode, dataField: 'productCode', headerStyle: { width: '20%' } },
    { text: textName, dataField: 'name', headerStyle: { width: '45%' } },
    { text: textStock, dataField: 'stockText', headerStyle: { width: '17%' }, style: { textAlign: 'right' } },
    { text: textCost, dataField: 'costText', headerStyle: { width: '18%' }, style: { textAlign: 'right' } }
  ], [textCode, textName, textStock, textCost])

  const config = useMemo(() => ({
    url, columns, mapRow, extraParams: { storeId }, onSelect: (row) => onSelectProduct(row), selectIcon: 'check', selectToolTip: textSelect
    // onSelectProduct cambia en cada render del padre: la tabla debe usar la versión vigente.
  }), [url, columns, storeId, textSelect, onSelectProduct])

  return <ModalSearchContent data={config} setOpen={setOpen} />
}

export default ModalSearchTransferProduct
