import { useTableConfig } from '@Hooks';
import { Button, ModalBody, ModalFooter, Row } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import ReactTable from '@Components/reactTable';
import { PHASE_TEXT } from './projectRules';

const ModalViewProjects = ({ data, setOpen }) => {
  const intl = useIntl();
  const { tableData, fnView } = data;
  const t = (id) => intl.formatMessage({ id });
  const rows = (tableData || []).map((item) => ({ ...item, phaseText: t(PHASE_TEXT[item.phase] || PHASE_TEXT.ABIERTO) }));

  const { tableInfo } = useTableConfig({
    title: t('page.accProjects.table.title'),
    columns: [
      { text: t('page.accProjects.table.name'), dataField: 'name', headerStyle: { width: '34%' } },
      { text: t('page.accProjects.table.responsible'), dataField: 'responsibleName', headerStyle: { width: '20%' } },
      { text: t('page.accProjects.table.phase'), dataField: 'phaseText', headerStyle: { width: '14%' } },
      { text: t('page.accProjects.table.startDate'), dataField: 'startDate', headerStyle: { width: '12%' } },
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
