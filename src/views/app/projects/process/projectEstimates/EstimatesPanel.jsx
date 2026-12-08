import { Badge, Button, Card, CardBody, Row, Table } from 'reactstrap';
import RowActionsMenu from './RowActionsMenu';
import { ContainerWithLabel } from '@Components/containerWithLabel';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import ModalContractItem from './ModalContractItem';
import ModalEstimate from './ModalEstimate';
import DateCalendar from '@Components/dateCalendar';
import Confirmation from '@Containers/ui/confirmationMsg';
import { formatNumber } from '@Helpers/Utils';
import { companyDateCode, formatCompanyDate } from '@Helpers/companyDate';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import Modal from '@Components/modal';
import AttachmentsPanel from '@Components/attachments/AttachmentsPanel';
import { PHASE_COLOR, PHASE_TEXT, canApproveEstimate, canEditEstimate, canEditItems, canInvoiceEstimate, canVoidEstimate, itemsTotal } from './estimateRules';
import { useProjectEstimates } from './useProjectEstimates';

const money = (value) => formatNumber(Number(value) || 0, 'L. ');

// Estimaciones del proyecto externo (pantalla Proceso > Estimaciones): resumen del contrato, renglones, lista con sus montos (los calcula el back) y el formulario del avance. `feedbackText` recibe la CLAVE de traducción.
const EstimatesPanel = (props) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const e = useProjectEstimates(props);
  const dateCode = companyDateCode();
  const { summary, rows } = e.data;
  const itemsEditable = canEditItems(rows, props.kind, props.phase);

  return (
    <>
      <Card className="mb-3">
        <CardBody>
      <div className="mb-3">
        <ContainerWithLabel label="page.accProjects.estimate.infoCard">
          <Row className="text-center">
            {[['contractAmount', 'contract'], ['estimated', 'estimated'], ['remaining', 'remaining'], ['advanceLeft', 'advanceLeft'], ['retention', 'retention']].map(([key, label]) => (
              <Colxx xxs={6} md key={key}>
                <div className="small text-muted">{t(`page.accProjects.estimate.summary.${label}`)}</div>
                <strong>{money(summary[key])}</strong>
              </Colxx>
            ))}
          </Row>
        </ContainerWithLabel>
      </div>
      <Row>
        <Colxx xxs={12} lg={6} className="mb-3">
        <ContainerWithLabel label="page.accProjects.items.title">
            {(itemsEditable || e.itemRows.length > 0) ? (
              <div className="table-responsive">
                <Table size="sm" bordered>
                  <thead>
                    <tr>
                      <th>#</th><th>{t('page.accProjects.items.col.description')}</th><th>{t('page.accProjects.items.col.unit')}</th><th className="text-end">{t('page.accProjects.items.col.quantity')}</th>
                      <th className="text-end">{t('page.accProjects.items.col.unitPrice')}</th><th className="text-end">{t('page.accProjects.items.col.amount')}</th>
                      {!itemsEditable && <th className="text-end">{t('page.accProjects.items.col.executed')}</th>}
                      {!itemsEditable && <th className="text-end">%</th>}
                      {itemsEditable && <th />}
                    </tr>
                  </thead>
                  <tbody>
                    {e.itemRows.map((row, index) => {
                      const saved = e.items[index];
                      return (
                        <tr key={index}>
                          <td>{index + 1}</td>
                          <td>{row.description}</td><td>{row.unit}</td><td className="text-end">{row.quantity}</td><td className="text-end">{money(row.unitPrice)}</td>
                          <td className="text-end">{money(itemsEditable ? itemsTotal([row]) : saved?.amount)}</td>
                          {!itemsEditable && <td className="text-end">{saved?.executedQuantity}</td>}
                          {!itemsEditable && <td className="text-end">{Number(saved?.progressPercent || 0).toFixed(2)}</td>}
                          {itemsEditable && (
                            <td className="text-nowrap text-end">
                              <Button size="sm" color="warning" outline className="me-1" title={t('button.edit')} onClick={() => e.openItemModal(index)}><i className="bi bi-pencil" /></Button>
                              <Button size="sm" color="danger" outline title={t('button.delete')} onClick={() => e.removeItemRow(index)}><i className="bi bi-trash" /></Button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                    <tr><td colSpan={5} className="text-end fw-bold">{t('page.accProjects.items.total')}</td><td className="text-end fw-bold">{money(itemsTotal(e.itemRows))}</td><td colSpan={3} /></tr>
                  </tbody>
                </Table>
              </div>
            ) : <div className="text-muted small mb-2">{t('page.accProjects.items.empty')}</div>}
            {e.itemErrors._list && <div className="text-danger small mb-2">{t(e.itemErrors._list)}</div>}
            {itemsEditable ? (
              <>
                <Button size="sm" color="secondary" outline className="me-2" onClick={() => e.openItemModal(-1)}><i className="bi bi-plus-lg" /> {t('page.accProjects.items.add')}</Button>
                <Button size="sm" color="primary" disabled={e.busy} onClick={e.saveItems}><i className="iconsminds-save" /> {t('page.accProjects.items.save')}</Button>
                <div className="small text-muted mt-2">{t('page.accProjects.items.hint')}</div>
              </>
            ) : e.itemRows.length > 0 && <div className="small text-muted">{t('page.accProjects.items.locked')}</div>}
        </ContainerWithLabel>
        </Colxx>
        <Colxx xxs={12} lg={6} className="mb-3">
      <ContainerWithLabel label="page.accProjects.estimate.listTitle">
      <div>
        {e.canAdd && (
          <div className="mb-2 text-end">
            <Button size="sm" color="primary" onClick={e.openNewEstimate}><i className="bi bi-plus-lg" /> {t('page.accProjects.estimate.add')}</Button>
          </div>
        )}
        <div>
          <Table size="sm" bordered>
            <thead>
              <tr>
                <th>#</th><th>{t('page.accProjects.estimate.col.date')}</th><th>{t('page.accProjects.estimate.col.description')}</th>
                <th className="text-end">{t('page.accProjects.estimate.col.gross')}</th><th className="text-end">{t('page.accProjects.estimate.col.tax')}</th>
                <th className="text-end">{t('page.accProjects.estimate.col.advance')}</th><th className="text-end">{t('page.accProjects.estimate.col.retention')}</th>
                <th className="text-end">{t('page.accProjects.estimate.col.net')}</th><th>%</th><th>{t('page.accProjects.estimate.col.phase')}</th><th />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={11} className="text-center text-muted">{t('page.accProjects.estimate.empty')}</td></tr>}
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.number}</td><td>{formatCompanyDate(row.date, dateCode)}</td><td>{row.description}</td>
                  <td className="text-end">{money(row.grossAmount)}</td><td className="text-end">{money(row.taxAmount)}</td>
                  <td className="text-end">{money(row.advanceAmortized)}</td><td className="text-end">{money(row.retentionAmount)}</td>
                  <td className="text-end fw-bold">{money(row.netAmount)}</td><td>{Number(row.progressPercent).toFixed(2)}</td>
                  <td><Badge color={PHASE_COLOR[row.phase] || 'info'} pill>{t(PHASE_TEXT[row.phase] || PHASE_TEXT.BORRADOR)}</Badge></td>
                  <td className="text-end">
                    <RowActionsMenu title={t('page.accProjects.estimate.actions')} items={[
                      { key: 'attach', icon: 'bi-paperclip', label: t('attachments.title'), onClick: () => e.toggleAttachments(row) },
                      { key: 'print', icon: 'bi-printer', label: t('button.print'), onClick: () => e.printEstimate(row) },
                      ...(canEditEstimate(row.phase) ? [{ key: 'edit', icon: 'bi-pencil', label: t('button.edit'), onClick: () => e.edit(row) }] : []),
                      ...(canApproveEstimate(row.phase) ? [{ key: 'approve', icon: 'bi-check-circle', label: t('page.accProjects.estimate.approve'), onClick: () => e.setPending({ action: 'approve', id: row.id }) }] : []),
                      ...(canInvoiceEstimate(row.phase, row.invoiceId) ? [{ key: 'invoice', icon: 'bi-receipt', label: t('page.accProjects.estimate.invoice.button'), onClick: () => e.openInvoice(row) }] : []),
                      ...(canVoidEstimate(row.phase) ? [{ key: 'void', icon: 'bi-x-circle', label: t('page.accProjects.estimate.void'), onClick: () => e.setPending({ action: 'void', id: row.id }), danger: true }] : [])
                    ]} />
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
        {e.attachFor > 0 && (
          <div className="mt-2"><AttachmentsPanel documentType="PROJECT_ESTIMATE" documentId={e.attachFor} canUpload={e.attachAccess.canUpload} canDelete={e.attachAccess.canDelete} /></div>
        )}
        {e.invoiceFor && (
          <>
            <hr />
            <h6>{t('page.accProjects.estimate.invoice.title')} #{e.invoiceFor.number} - {money(e.invoiceFor.netAmount)}</h6>
            <Row>
              <Colxx xxs={12} md={3}>
                <SearchSelect label="page.accProjects.estimate.invoice.document" name="documentCode" inputValue={e.invoiceForm.documentCode} options={e.invoiceOptions.documents} onChange={e.onInvoiceChange}
                  invalid={!!e.invoiceErrors.documentCode} feedbackText={e.invoiceErrors.documentCode} />
              </Colxx>
              <Colxx xxs={12} md={4}>
                <SearchSelect label="page.accProjects.estimate.invoice.product" name="productCode" inputValue={e.invoiceForm.productCode} options={e.invoiceOptions.services} onChange={e.onInvoiceChange}
                  invalid={!!e.invoiceErrors.productCode} feedbackText={e.invoiceErrors.productCode} />
              </Colxx>
              <Colxx xxs={12} md={3}>
                <SearchSelect label="page.accProjects.estimate.invoice.area" name="areaId" inputValue={Number(e.invoiceForm.areaId) || 0} options={e.invoiceOptions.areas} onChange={e.onInvoiceChange}
                  invalid={!!e.invoiceErrors.areaId} feedbackText={e.invoiceErrors.areaId} />
              </Colxx>
              <Colxx xxs={12} md={2}>
                <DateCalendar name="date" label="page.accProjects.estimate.invoice.date" value={e.invoiceForm.date} onChange={e.onInvoiceChange} feedbackText={e.invoiceErrors.date} />
              </Colxx>
            </Row>
            <div className="mb-2">
              <Button color="primary" size="sm" disabled={e.busy} onClick={e.submitInvoice}><i className="bi bi-receipt" /> {t('page.accProjects.estimate.invoice.generate')}</Button>{' '}
              <Button color="secondary" size="sm" onClick={e.closeInvoice}>{t('button.cancel')}</Button>
            </div>
          </>
        )}
      </div>
      </ContainerWithLabel>
        </Colxx>
      </Row>
        </CardBody>
      </Card>
      <Modal ModalContent={ModalContractItem} title="page.accProjects.items.modal.title" open={e.itemModal.open} setOpen={e.setItemModalOpen} maxWidth="md"
        data={{ row: e.itemModal.index >= 0 ? e.itemRows[e.itemModal.index] : undefined, onAccept: (row) => e.applyItem(e.itemModal.index, row) }} key={`item-${e.itemModal.index}-${e.itemModal.open}`} />
      <Modal ModalContent={ModalEstimate} title="page.accProjects.estimate.modal.title" open={e.estimateModalOpen} setOpen={e.setEstimateModalOpen} maxWidth="lg" data={{ e }} />
      <Modal {...e.propsToModalViewPdf} />
      <Confirmation open={!!e.pending} setOpen={(v) => { if (!v) e.setPending(null); }} fnOnOk={e.runPending}
        title={e.pending?.action === 'approve' ? 'page.accProjects.estimate.confirmApprove' : 'page.accProjects.estimate.confirmVoid'} />
    </>
  );
};

export default EstimatesPanel;
