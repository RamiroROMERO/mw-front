import { Button, ModalBody, ModalFooter, Row } from 'reactstrap'
import { IntlMessages } from '@Helpers/Utils'
import { Colxx } from '@Components/common/CustomBootstrap';
import { ContainerWithLabel } from '@Components/containerWithLabel';
import { InputField } from '@Components/inputFields';
import { SimpleTable } from '@Components/SimpleTable/SimpleTable';
import TableButton from '@Components/tableButtons';
import Modal from '@Components/modal';
import { useModalEditService } from './useModalEditService';
import ModalAddEditProvider from './ModalAddEditProvider';
import { isClosed } from './eventDetailRules';
import { useIntl } from 'react-intl';

const ModalEditService = ({ data, setOpen }) => {
  const intl = useIntl();
  const { currentItem, event, setLoading, fnGetDataDetail } = data;

  const { rows, fnOpenProvider, fnRemoveProvider, openModalProvider, setOpenModalProvider, currentProviderItem, fnSaveProvider, fnSave } = useModalEditService({ setLoading, currentItem, event, fnGetDataDetail });
  const closed = isClosed(event);

  const propsToModalAddEditProvider = {
    ModalContent: ModalAddEditProvider,
    title: "page.events.modalAddEditProvider.title",
    open: openModalProvider,
    setOpen: setOpenModalProvider,
    maxWidth: 'md',
    data: { currentItem: currentProviderItem, fnSaveProvider }
  }

  const columns = [
    { title: 'table.column.provider', field: 'providerName', width: 30 },
    { title: 'table.column.qty', field: 'quantity', width: 10, type: 'number' },
    { title: 'table.column.price', field: 'price', width: 10, type: 'number' },
    { title: 'input.hospValue', field: 'hospValue', width: 15, type: 'number' },
    { title: 'input.provValue', field: 'provValue', width: 15, type: 'number' },
    { title: 'table.column.total', field: 'total', width: 10, type: 'number' },
    ...(closed ? [] : [{
      title: 'table.column.options', field: 'options', width: 10, align: 'right', className: 'text-nowrap',
      cell: (item) => (
        <>
          <TableButton color="warning" icon="pencil" fnOnClick={() => fnOpenProvider(rows.indexOf(item))} />
          <TableButton color="danger" icon="trash" fnOnClick={() => fnRemoveProvider(rows.indexOf(item))} />
        </>
      )
    }])
  ];

  return (
    <>
      <ModalBody>
        <Row>
          <Colxx xxs={12}>
            <ContainerWithLabel label="table.column.description">
              <Row>
                <Colxx xxs={12} sm={6}>
                  <InputField name="description" label="table.column.description" value={currentItem?.description || ''} disabled />
                </Colxx>
                <Colxx xxs={6} sm={3}>
                  <InputField name="quantity" label="table.column.qty" value={currentItem?.quantity || ''} disabled />
                </Colxx>
                <Colxx xxs={6} sm={3}>
                  <InputField name="total" label="table.column.total" value={currentItem?.total || ''} disabled />
                </Colxx>
              </Row>
            </ContainerWithLabel>
          </Colxx>
        </Row>
        <Row className="mt-3">
          <Colxx xxs={12}>
            {!closed && (
              <div className="text-right">
                <Button color="primary" onClick={() => fnOpenProvider(-1)}>
                  <i className="bi bi-plus-lg" /> {intl.formatMessage({ id: 'button.add' })}
                </Button>
              </div>
            )}
            <SimpleTable columns={columns} data={rows} size="sm" rowIdPrefix="event-provider" />
          </Colxx>
        </Row>
      </ModalBody>
      <ModalFooter>
        {!closed && (
          <Button color="primary" onClick={fnSave}>
            <i className="bi bi-floppy" /> {intl.formatMessage({ id: 'button.save' })}
          </Button>
        )}
        <Button color="danger" onClick={() => { setOpen(false) }} >
          <i className="bi bi-box-arrow-right" />{` ${IntlMessages('button.exit')}`}
        </Button>
      </ModalFooter>
      <Modal {...propsToModalAddEditProvider} />
    </>
  )
}

export default ModalEditService
