import { useTableConfig } from '@Hooks';
import { Badge, Button, ModalBody, ModalFooter, Row } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import ReactTable from '@Components/reactTable';
import { PHASE_COLOR, PHASE_TEXT, companyDateCode, formatCompanyDate } from './projectRules';

const ModalViewProjects = ({ data, setOpen }) => {
  const intl = useIntl();
  const { tableData, fnView } = data;
  const t = (id) => intl.formatMessage({ id });
  const dateCode = companyDateCode();
  const rows = (tableData || []).map((item) => ({ ...item, phaseText: t(PHASE_TEXT[item.phase] || PHASE_TEXT.ABIERTO), startDateText: formatCompanyDate(item.startDate, dateCode) }));

  const { tableInfo } = useTableConfig({
    title: t('page.accProjects.table.title'),
    columns: [
      { text: t('page.accProjects.table.startDate'), dataField: 'startDateText', headerStyle: { width: '12%' } },
      { text: t('page.accProjects.table.name'), dataField: 'name', headerStyle: { width: '34%' } },
      { text: t('page.accProjects.table.responsible'), dataField: 'responsibleName', headerStyle: { width: '20%' } },
      {
        text: t('page.accProjects.table.phase'), dataField: 'phaseText', headerStyle: { width: '14%' },
        // El mismo badge de color que muestra el estado en la pantalla principal del proyecto.
        cell: ({ row }) => <Badge color={PHASE_COLOR[row.original.phase] || 'info'} pill>{row.original.phaseText}</Badge>
      },
      { text: t('page.accProjects.table.total'), dataField: 'total', type: 'number', headerStyle: { width: '12%' } }
    ],
    data: rows,
    actions: [{ color: 'primary', icon: 'eye', toolTip: t('button.view'), onClick: fnView }],
    options: { enabledRowSelection: false }
  });

  return (
    <>
      <ModalBody>
        <Row>
          <Colxx xxs="12">
            <ReactTable {...tableInfo} />
          </Colxx>
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button color="danger" onClick={() => setOpen(false)}><i className="bi bi-box-arrow-right" /> {t('button.exit')}</Button>
      </ModalFooter>
    </>
  );
};

export default ModalViewProjects;
