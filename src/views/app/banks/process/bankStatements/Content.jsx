import { useMemo, useRef } from 'react';
import { Alert, Badge, Button, Card, CardBody, CardTitle, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import ReactTable from '@Components/reactTable';
import Modal from '@Components/modal';
import Confirmation from '@Containers/ui/confirmationMsg';
import { useBankStatements } from './useBankStatements';
import ModalCreateDocument from './ModalCreateDocument';
import ModalRules from './ModalRules';
import ModalBatch from './ModalBatch';
import { useStatementRules } from './useStatementRules';
import { PAGE_SIZE, STATUSES, STATUS_COLOR, canConfirmSuggestion, canCreateFromLine, canUndoLine, documentLabel } from './bankStatementRules';

// Estados de cuenta bancarios (SPEC ERP-CRM-20): importar el archivo del banco, ver qué movimientos ya están en el libro y crear el documento de los
// que faltan, una fila por vez. Un solo useIntl (`t`) arriba: los textos nunca se piden dentro de condiciones.
const Content = ({ setLoading }) => {
  const s = useBankStatements({ setLoading });
  const { t, money, detail, fileState } = s;
  const r = useStatementRules({ s, setLoading });
  const fileInput = useRef(null);

  const onPick = (event) => {
    const [file] = event.target.files || [];
    event.target.value = '';
    s.fnPickFile(file);
  };

  const columns = [
    { text: t('page.bankStatements.column.date'), dataField: 'date', headerStyle: { width: '9%' } },
    { text: t('page.bankStatements.column.reference'), dataField: 'reference', headerStyle: { width: '13%' } },
    { text: t('page.bankStatements.column.description'), dataField: 'description', headerStyle: { width: '27%' } },
    { text: t('page.bankStatements.column.debit'), dataField: 'debit', headerStyle: { width: '9%', textAlign: 'right' }, cell: ({ row }) => <div className="text-end">{Number(row.original.debit) ? money(row.original.debit) : ''}</div> },
    { text: t('page.bankStatements.column.credit'), dataField: 'credit', headerStyle: { width: '9%', textAlign: 'right' }, cell: ({ row }) => <div className="text-end">{Number(row.original.credit) ? money(row.original.credit) : ''}</div> },
    { text: t('page.bankStatements.column.status'), dataField: 'matchStatus', headerStyle: { width: '10%' }, cell: ({ row }) => <Badge color={STATUS_COLOR[row.original.matchStatus]} pill>{t(`page.bankStatements.status.${row.original.matchStatus}`)}</Badge> },
    { text: t('page.bankStatements.column.document'), dataField: 'document', headerStyle: { width: '10%' }, cell: ({ row }) => documentLabel(row.original) },
    {
      // El componente de tabla no oculta un botón por fila: la columna de acciones es propia.
      text: '', dataField: 'actions', headerStyle: { width: '13%' }, cell: ({ row }) => (
        <div className="d-flex gap-1">
          {s.privileges.canCreate && canConfirmSuggestion(row.original) && <Button color="success" size="xs" title={t('page.bankStatements.button.confirmSuggestion')} onClick={() => s.fnConfirmSuggestion(row.original)}><i className="bi bi-check2" /></Button>}
          {s.privileges.canCreate && canCreateFromLine(row.original) && <Button color="primary" size="xs" title={t('page.bankStatements.button.createDocument')} onClick={() => s.fnOpenCreate(row.original)}><i className="bi bi-plus-lg" /></Button>}
          {s.privileges.canDelete && canUndoLine(row.original) && <Button color="danger" size="xs" title={t('page.bankStatements.button.undoDocument')} onClick={() => s.fnAskUndo(row.original)}><i className="bi bi-arrow-counterclockwise" /></Button>}
        </div>
      )
    }
  ];

  const offset = detail ? Number(detail.pagination.offset) || 0 : 0;
  const options = useMemo(() => ({
    typePagination: 2,
    searchFullWidth: true,
    pageSize: PAGE_SIZE,
    searchDebounceMs: 400,
    currentPage: s.page,
    totalPages: s.totalPages,
    setCurrentPage: s.setPage,
    setSearch: (value) => { s.setSearch(value); s.setPage(1); },
    paginationSummary: detail ? `${detail.lines.length === 0 ? 0 : offset + 1}-${offset + detail.lines.length} / ${detail.pagination.totalRecords}` : ''
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [s.page, s.totalPages, detail, offset]);

  const summary = fileState.summary;
  const header = detail && detail.header;

  return (
    <>
      <Row>
        <Colxx xxs="12" className="mb-3">
          <Card>
            <CardBody>
              <CardTitle>{t('page.bankStatements.title.import')}</CardTitle>
              <Alert color="info" className="mb-3">{t('page.bankStatements.notice.hint')}</Alert>
              <input ref={fileInput} type="file" className="d-none" data-testid="statement-file" accept=".xls,.xlsx" onChange={onPick} />
              <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
                <Button color="primary" size="sm" disabled={s.importing || !s.privileges.canCreate} onClick={() => fileInput.current && fileInput.current.click()}><i className="bi bi-file-earmark-spreadsheet" /> {t('page.bankStatements.button.chooseFile')}</Button>
                {fileState.fileName && <span className="small">{fileState.fileName}</span>}
                {!s.privileges.canCreate && <span className="small text-muted">{t('page.bankStatements.notice.noCreate')}</span>}
              </div>
              {fileState.error && <Alert color="danger" className="mb-3">{fileState.error}</Alert>}
              {summary && (
                <>
                  <div className="d-flex flex-wrap gap-3 mb-3">
                    <Badge color="primary" pill>{summary.bank} · {summary.accountNumber}</Badge>
                    <Badge color="secondary" pill>{summary.dateStart} / {summary.dateEnd}</Badge>
                    <Badge color="secondary" pill>{t('page.bankStatements.summary.lines')}: {summary.lines}</Badge>
                    <Badge color="secondary" pill>{t('page.bankStatements.summary.opening')}: {money(summary.openingBalance)}</Badge>
                    <Badge color="secondary" pill>{t('page.bankStatements.summary.totalDebit')}: {money(summary.totalDebit)}</Badge>
                    <Badge color="secondary" pill>{t('page.bankStatements.summary.totalCredit')}: {money(summary.totalCredit)}</Badge>
                    <Badge color="secondary" pill>{t('page.bankStatements.summary.closing')}: {money(summary.closingBalance)}</Badge>
                  </div>
                  {summary.chain.ok
                    ? <Alert color="success" className="mb-3">{t('page.bankStatements.parse.chainOk')}</Alert>
                    : <Alert color="danger" className="mb-3">{t('page.bankStatements.parse.chain', { line: summary.chain.line, expected: money(summary.chain.expected), actual: money(summary.chain.actual) })}</Alert>}
                  <div className="form-check mb-3">
                    <input id="applyRulesOnImport" type="checkbox" className="form-check-input" checked={s.applyRules} disabled={s.importing} onChange={(e) => s.setApplyRules(e.target.checked)} />
                    <label htmlFor="applyRulesOnImport" className="form-check-label">{t('page.bankStatements.applyRulesOnImport')}</label>
                  </div>
                  <div className="d-flex gap-2">
                    <Button color="primary" disabled={!s.canImport} onClick={s.fnImport}><i className="bi bi-upload" /> {t('page.bankStatements.button.import')}</Button>
                    <Button color="secondary" disabled={s.importing} onClick={s.fnClearFile}><i className="bi bi-x-lg" /> {t('page.bankStatements.button.cancel')}</Button>
                  </div>
                </>
              )}
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <CardTitle>{t('page.bankStatements.title.statements')}</CardTitle>
              <Row>
                <Colxx xxs="12" md="8">
                  <SearchSelect name="statement" label="page.bankStatements.select.statement" inputValue={s.selectedId} onChange={s.onSelectStatement} options={s.statementOptions} />
                </Colxx>
                <Colxx xxs="12" md="4" className="d-flex align-items-end justify-content-end gap-2">
                  <Button color="secondary" size="sm" className="mb-3" onClick={r.fnOpenRules}><i className="bi bi-funnel" /> {t('page.bankStatements.rules.button.rules')}</Button>
                  <Button color="primary" size="sm" className="mb-3" disabled={!s.selectedId || !s.privileges.canCreate} onClick={r.fnOpenBatch}><i className="bi bi-lightning-charge" /> {t('page.bankStatements.rules.button.apply')}</Button>
                  <Button color="secondary" size="sm" className="mb-3" disabled={!s.selectedId || !s.privileges.canCreate} onClick={s.fnRematch}><i className="bi bi-arrow-repeat" /> {t('page.bankStatements.button.rematch')}</Button>
                  <Button color="danger" size="sm" className="mb-3" disabled={!s.selectedId || !s.privileges.canDelete} onClick={s.fnAskDelete}><i className="bi bi-trash" /> {t('page.bankStatements.button.delete')}</Button>
                </Colxx>
              </Row>
              {header && (
                <>
                  <div className="d-flex flex-wrap gap-3 mb-3">
                    <Badge color="primary" pill>{header.bankName || header.bankCode} · {header.accountNumber}</Badge>
                    <Badge color="secondary" pill>{header.dateStart} / {header.dateEnd}</Badge>
                    <Badge color="secondary" pill>{t('page.bankStatements.summary.opening')}: {money(header.openingBalance)}</Badge>
                    <Badge color="secondary" pill>{t('page.bankStatements.summary.closing')}: {money(header.closingBalance)}</Badge>
                  </div>
                  <div className="d-flex flex-wrap gap-2 mb-3">
                    {STATUSES.map((status) => (
                      <Button key={status} size="xs" color={STATUS_COLOR[status]} outline={s.status !== status} onClick={() => s.onFilterStatus(status)}>
                        {t(`page.bankStatements.status.${status}`)}: {detail.summary[status]}
                      </Button>
                    ))}
                  </div>
                  <ReactTable title={t('page.bankStatements.title.lines')} columns={columns} data={detail.lines} options={options} />
                </>
              )}
              {!header && <Alert color="secondary" className="mb-0">{t('page.bankStatements.notice.select')}</Alert>}
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Confirmation {...s.propsToMsgDelete} />
      <Confirmation {...s.propsToMsgUndo} />
      <Confirmation open={Boolean(r.deleteRule)} setOpen={(open) => { if (!open) r.setDeleteRule(null); }} fnOnOk={r.fnConfirmDelete} setCurrentItem={() => {}} title="page.bankStatements.rules.msg.deleteConfirm" textLegend={r.deleteRule ? r.deleteRule.name : ''} />
      <Modal open={r.rulesOpen} setOpen={(open) => { if (!open) r.fnCloseRules(); }} title="page.bankStatements.rules.title" maxWidth="xl" ModalContent={ModalRules} data={r} />
      <Modal open={r.batchOpen} setOpen={(open) => { if (!open) r.fnCloseBatch(); }} title="page.bankStatements.rules.batch.title" maxWidth="xl" ModalContent={ModalBatch} data={r} />
      <Modal
        open={Boolean(s.createLine)}
        setOpen={(open) => { if (!open) s.fnCloseCreate(); }}
        title="page.bankStatements.modal.title"
        maxWidth="lg"
        ModalContent={ModalCreateDocument}
        data={s}
      />
    </>
  );
};

export default Content;