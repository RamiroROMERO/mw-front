import { Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import Confirmation from '@Containers/ui/confirmationMsg';
import { SimpleTable } from '@Components/SimpleTable/SimpleTable';
import TableButton from '@Components/tableButtons';
import Detail from './Detail';
import { useAreasIncome } from './useAreasIncome';

const Content = (props) => {
  const {setLoading} = props;

  const {data, fnEditDocument, fnDeleteDocument, currentItem, setCurrentItem, fnGetData, propsToMsgDelete} = useAreasIncome({setLoading});

  // Código de estado como casilla y acciones por fila (la lista es corta: sin búsqueda ni paginación).
  const columns = [
    { title: 'input.id', field: 'id', width: 10 },
    { title: 'input.name', field: 'name', width: 80 },
    { title: 'check.status', field: 'statusIcon', width: 10, className: 'd-sm-none-table-cell' },
    {
      title: 'table.column.options', field: 'options', width: 10, align: 'right', className: 'text-nowrap',
      cell: (item) => (
        <>
          <TableButton color="warning" icon="pencil" fnOnClick={() => fnEditDocument(item)} />
          <TableButton color="danger" icon="trash" fnOnClick={() => fnDeleteDocument(item)} />
        </>
      )
    }
  ];

  const propsToDetail = {
    currentItem,
    setCurrentItem,
    setLoading,
    fnGetData
  }

  return (
    <>
      <Row>
        <Colxx xxs={12} xs={12} sm={12} md={12} lg={5}>
          <Detail {...propsToDetail}/>
        </Colxx>
        <Colxx xxs={12} xs={12} sm={12} md={12} lg={7}>
          <SimpleTable columns={columns} data={data} size="sm" wrap={false} rowIdPrefix="areasIncome" />
        </Colxx>
      </Row>
      <Confirmation {...propsToMsgDelete}/>
    </>
  );
}
export default Content;
