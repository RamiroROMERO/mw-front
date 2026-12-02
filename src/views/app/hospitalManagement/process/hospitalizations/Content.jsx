import { Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { Separator } from '@Components/common/CustomBootstrap';
import ControlPanel from '@Components/controlPanel';
import { SimpleTable } from '@Components/SimpleTable/SimpleTable';
import TableButton from '@Components/tableButtons';
import Confirmation from '@Containers/ui/confirmationMsg';
import Modal from '@Components/modal';
import { useHospitalizations } from './useHospitalizations';
import ModalDetail from '../events/ModalDetail';
import ModalChangeRoom from './ModalChangeRoom';

const Content = (props) => {
  const { setLoading } = props;

  const {
    propsToControlPanel, data, fnDetailDocument, fnChangeRoom, fnDischarge, openModalDetail, setOpenModalDetail, dataModalDetail,
    openModalRoom, setOpenModalRoom, dataModalRoom, propsToMsgDischarge
  } = useHospitalizations({ setLoading });

  const columns = [
    { title: 'table.column.no', field: 'id', width: 8 },
    { title: 'table.column.admissionDate', field: 'dateEvent', width: 12 },
    { title: 'table.column.patient', field: 'patient', width: 30 },
    { title: 'table.column.room', field: 'room', width: 15 },
    { title: 'table.column.responsibleDoctor', field: 'doctor', width: 20 },
    { title: 'table.column.daysStay', field: 'daysStay', width: 10, className: 'd-sm-none-table-cell' },
    {
      title: 'table.column.options', field: 'options', width: 10, align: 'right', className: 'text-nowrap',
      cell: (item) => (
        <>
          <TableButton color="info" icon="list" fnOnClick={() => fnDetailDocument(item)} />
          <TableButton color="warning" icon="arrow-left-right" fnOnClick={() => fnChangeRoom(item)} />
          <TableButton color="success" icon="box-arrow-right" fnOnClick={() => fnDischarge(item)} />
        </>
      )
    }
  ];

  const propsToModalDetail = {
    ModalContent: ModalDetail,
    title: "page.events.modalDetail.title",
    open: openModalDetail,
    setOpen: setOpenModalDetail,
    maxWidth: 'lg',
    data: dataModalDetail
  }

  const propsToModalRoom = {
    ModalContent: ModalChangeRoom,
    title: "page.hospitalizations.modalChangeRoom.title",
    open: openModalRoom,
    setOpen: setOpenModalRoom,
    maxWidth: 'lg',
    data: dataModalRoom
  }

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-2" />
              <SimpleTable columns={columns} data={data} size="sm" wrap={false} rowIdPrefix="hospitalization" />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalDetail} />
      <Modal {...propsToModalRoom} />
      <Confirmation {...propsToMsgDischarge} />
    </>
  );
}
export default Content;