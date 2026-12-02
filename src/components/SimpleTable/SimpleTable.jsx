import { Table } from 'reactstrap'
import { useIntl } from 'react-intl'
import { SimpleTableTD } from './SimpleTableTD'

// Tabla simple de solo lectura (con botones por fila si se necesitan). Una columna es:
//   { title (o `header` con el texto ya traducido), field, width?, type?: 'number' | 'currency' | 'date', prefix?, format?,
//     align?: 'left' | 'right' | 'center',   // alinea encabezado y celda (con `type` numérico ya es 'right')
//     className?,                             // por ejemplo 'd-md-none-table-cell' para ocultar la columna en pantallas pequeñas
//     rowHeader?: boolean,                    // la celda va como encabezado de fila (en negrita), como el código y el nombre del producto
//     cell?: (item, index) => node }          // contenido propio de la celda (botones, textos armados)
// Props: `bordered`/`borderless`/`hover`/`responsive`/`size`/`className` de la tabla, `rowClassName(item)` por fila, `onRowClick(item, índice)` (fila clicable) y `footer` (un <tfoot>). `wrap={false}` quita el margen exterior.
// Sin filas muestra la leyenda "No hay datos" (`showEmpty`, activa por defecto).
export const SimpleTable = ({
  columns = [], data = [], showEmpty = true, size, rowIdPrefix = 'det-cot', footer = null, bordered = true, borderless = false, hover = true, responsive = true, className, rowClassName, onRowClick, wrap = true
}) => {
  // Un solo hook: IntlMessages dentro de un .map cambiaba el orden de los hooks cuando las columnas variaban.
  const intl = useIntl()
  const t = (id) => intl.formatMessage({ id })

  return (
    <div className={wrap ? 'mt-3 mb-3' : undefined}>
      <Table bordered={bordered && !borderless} borderless={borderless} hover={hover} responsive={responsive} size={size} className={className}>
        <thead>
          <tr>
            {columns.map(col => {
              const align = col.align || (['number', 'currency'].includes(col.type) ? 'right' : undefined)
              const classes = [align ? `text-${align}` : '', col.className || ''].filter(Boolean).join(' ')
              return (<th key={col.field} scope="col" className={classes || undefined} style={col.width ? { width: `${col.width}%` } : undefined}>{col.header !== undefined ? col.header : t(col.title)}</th>)
            })}
          </tr>
        </thead>
        <tbody>
          {showEmpty && data.length === 0 && (
            <tr><td colSpan={columns.length} className='text-center text-muted'>{t('table.noDataAvailable')}</td></tr>
          )}
          {data.map((item, idx) => {
            return (<tr key={`${rowIdPrefix}-${item.id ?? idx}`} id={`${rowIdPrefix}-${item.id ?? idx}`} className={rowClassName ? rowClassName(item) : undefined} style={onRowClick ? { cursor: 'pointer' } : undefined} onClick={onRowClick ? () => onRowClick(item, idx) : undefined}>
              {columns.map(col => (
                <SimpleTableTD key={col.field} value={item[col.field]} formatTd={col} item={item} index={idx} />
              ))}
            </tr>)
          })}
        </tbody>
        {footer}
      </Table>
    </div>
  )
}
