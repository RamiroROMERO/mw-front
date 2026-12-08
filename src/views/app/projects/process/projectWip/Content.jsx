import { Row, Card, CardBody, CardTitle, Button, Alert, Badge } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import ReactTable from '@Components/reactTable';
import Confirmation from '@Containers/ui/confirmationMsg';
import Modal from '@Components/modal';
import { companyDateCode, formatCompanyDate } from '@Helpers/companyDate';
import { useIntl } from 'react-intl';
import { formatNumber } from '@Helpers/Utils';
import { formatMonth } from './wipRules';
import { useProjectWip } from './useProjectWip';
import RubroBreakdown from './RubroBreakdown';
import ModalRunRubros from './ModalRunRubros';

const money = (value) => formatNumber(value, '', 2);
const right = (value) => <div className="text-end">{money(value)}</div>;

// Ajuste mensual de WIP (SPEC v2-182-sr): vista previa de lo que se contabilizaría, ejecución con confirmación e historial con "Deshacer" de la última corrida.
const Content = ({ setLoading }) => {
  // IntlMessages es un hook: un solo useIntl arriba, porque hay bloques condicionales.
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const {
    period, monthList, onChangePeriod, preview, summary, blockers, warnings, history, monthNames, canPressRun, canUndo, fnAskRun, fnAskUndo, fnViewRunRubros, previewRubros, openRubros, setOpenRubros, runDetail, fnRefresh, propsToMsgRun, propsToMsgUndo
  } = useProjectWip({ setLoading });

  const previewColumns = [
    { text: t('page.projectWip.column.project'), dataField: 'name', headerStyle: { width: '18%' } },
    { text: t('page.projectWip.column.cost'), dataField: 'cost', headerStyle: { width: '9%', textAlign: 'right' }, cell: ({ row }) => right(row.original.cost) },
    { text: t('page.projectWip.column.earned'), dataField: 'earned', headerStyle: { width: '10%', textAlign: 'right' }, cell: ({ row }) => right(row.original.earned) },
    { text: t('page.projectWip.column.billed'), dataField: 'billed', headerStyle: { width: '10%', textAlign: 'right' }, cell: ({ row }) => right(row.original.billed) },
    { text: t('page.projectWip.column.booked'), dataField: 'bookedAsset', headerStyle: { width: '11%', textAlign: 'right' }, cell: ({ row }) => right(row.original.bookedAsset - row.original.bookedLiability) },
    { text: t('page.projectWip.column.target'), dataField: 'targetAsset', headerStyle: { width: '11%', textAlign: 'right' }, cell: ({ row }) => right(row.original.targetAsset - row.original.targetLiability) },
    { text: t('page.projectWip.column.assetAdjust'), dataField: 'assetAdjust', headerStyle: { width: '10%', textAlign: 'right' }, cell: ({ row }) => right(row.original.assetAdjust) },
    { text: t('page.projectWip.column.liabilityAdjust'), dataField: 'liabilityAdjust', headerStyle: { width: '10%', textAlign: 'right' }, cell: ({ row }) => right(row.original.liabilityAdjust) },
    { text: t('page.projectWip.column.incomeAdjust'), dataField: 'incomeAdjust', headerStyle: { width: '11%', textAlign: 'right' }, cell: ({ row }) => right(row.original.incomeAdjust) }
  ];

  const historyColumns = [
    { text: t('page.projectWip.column.month'), dataField: 'period', headerStyle: { width: '22%' }, cell: ({ row }) => formatMonth(row.original.period, monthNames) },
    { text: t('page.projectWip.column.date'), dataField: 'date', headerStyle: { width: '18%' }, cell: ({ row }) => formatCompanyDate(row.original.date, companyDateCode()) },
    { text: t('page.projectWip.column.entry'), dataField: 'pdaNumber', headerStyle: { width: '16%' }, cell: ({ row }) => (row.original.pdaNumber > 0 ? row.original.pdaNumber : '-') },
    { text: t('page.projectWip.column.total'), dataField: 'total', headerStyle: { width: '20%', textAlign: 'right' }, cell: ({ row }) => right(row.original.total) },
    { text: t('page.projectWip.column.state'), dataField: 'active', headerStyle: { width: '14%' }, cell: ({ row }) => (row.original.active ? <Badge color="success" pill>{t('page.projectWip.state.active')}</Badge> : <Badge color="secondary" pill>{t('page.projectWip.state.undone')}</Badge>) },
    // El componente de tabla no oculta un botón por fila: la columna de acciones es propia (solo las corridas activas se pueden deshacer).
    { text: '', dataField: 'actions', headerStyle: { width: '14%' }, cell: ({ row }) => (
      <div className="d-flex gap-1">
        <Button color="info" size="xs" title={t('page.projectWip.button.rubros')} onClick={() => fnViewRunRubros(row.original)}><i className="bi bi-list-ul" /></Button>
        {row.original.active && <Button color="danger" size="xs" title={t('page.projectWip.button.undo')} onClick={() => fnAskUndo(row.original)}><i className="bi bi-arrow-counterclockwise" /></Button>}
      </div>) }
  ];


  return (
    <>
      <Row>
        <Colxx xs="12">
          <Card className="mb-4">
            <CardBody>
              <Row>
                <Colxx xxs="12" md="4">
                  <SearchSelect name="period" label="page.projectWip.select.period" inputValue={period} onChange={onChangePeriod} options={monthList} isClearable={false} />
                </Colxx>
                <Colxx xxs="12" md="8" className="d-flex align-items-end justify-content-end gap-2">
                  <Button color="secondary" size="sm" className="mb-3" onClick={fnRefresh}><i className="bi bi-arrow-repeat" /> {t('page.projectWip.button.refresh')}</Button>
                  <Button color="primary" size="sm" className="mb-3" onClick={fnAskRun} disabled={!canPressRun}><i className="bi bi-check2-square" /> {t('page.projectWip.button.run')}</Button>
                </Colxx>
              </Row>
              <Alert color="info" className="mb-3">{t('page.projectWip.notice.scope')}</Alert>
              {!canUndo && <Alert color="warning" className="mb-3">{t('page.projectWip.notice.noUndo')}</Alert>}
              {blockers.length > 0 && (
                <Alert color="danger" className="mb-3">
                  <strong>{t('page.projectWip.notice.blockers')}</strong>
                  <ul className="mb-0 mt-1">{blockers.map((text) => <li key={text}>{text}</li>)}</ul>
                </Alert>
              )}
              {warnings.length > 0 && (
                <Alert color="warning" className="mb-3">
                  <strong>{t('page.projectWip.notice.warnings')}</strong>
                  <ul className="mb-0 mt-1">{warnings.map((text) => <li key={text}>{text}</li>)}</ul>
                </Alert>
              )}
              {preview && summary.projectsCount === 0 && blockers.length === 0 && <Alert color="secondary" className="mb-3">{t('page.projectWip.notice.nothing')}</Alert>}
              {preview && summary.projectsCount > 0 && (
                <>
                  <div className="mb-3 d-flex flex-wrap gap-3 align-items-center">
                    <Badge color="primary" pill>{t('page.projectWip.summary.date')}: {formatCompanyDate(summary.date, companyDateCode())}</Badge>
                    <Badge color="primary" pill>{t('page.projectWip.summary.total')}: {money(summary.total)}</Badge>
                    <Badge color="secondary" pill>{t('page.projectWip.summary.projects')}: {summary.projectsCount}</Badge>
                  </div>
                  <ReactTable columns={previewColumns} data={preview.projects} />
                  {previewRubros.length > 0 && (
                    <div className="mt-4">
                      <CardTitle>{t('page.projectWip.rubro.title')}</CardTitle>
                      <Alert color="info" className="mb-3">{t('page.projectWip.rubro.notice')}</Alert>
                      <RubroBreakdown projects={previewRubros} />
                    </div>
                  )}
                </>
              )}
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Row>
        <Colxx xs="12">
          <Card>
            <CardBody>
              <CardTitle>{t('page.projectWip.title.history')}</CardTitle>
              <ReactTable columns={historyColumns} data={history} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Confirmation {...propsToMsgRun} />
      <Confirmation {...propsToMsgUndo} />
      <Modal open={openRubros} setOpen={setOpenRubros} title="page.projectWip.rubro.modalTitle" valueTitle={runDetail ? formatMonth(runDetail.run.period, monthNames) : ''} maxWidth="lg" ModalContent={ModalRunRubros} data={runDetail} />
    </>
  );
};

export default Content;
