import { Badge, Button, ModalBody, ModalFooter, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import DateCalendar from '@Components/dateCalendar';
import Confirmation from '@Containers/ui/confirmationMsg';
import { formatNumber } from '@Helpers/Utils';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import Modal from '@Components/modal';
import AttachmentsPanel from '@Components/attachments/AttachmentsPanel';
import { MAX_DESCRIPTION, PHASE_COLOR, PHASE_TEXT, canApproveEstimate, canEditEstimate, canInvoiceEstimate, canVoidEstimate } from './estimateRules';
import { useProjectEstimates } from './useProjectEstimates';

const money = (value) => formatNumber(Number(value) || 0, 'L. ');

// Estimaciones del proyecto externo: resumen del contrato, lista con sus montos (los calcula el back) y el formulario del avance. `feedbackText` recibe la CLAVE de traducción.
const ModalProjectEstimates = ({ data: props, setOpen }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const e = useProjectEstimates(props);
  const { summary, rows } = e.data;
  const editing = Number(e.formState.id) > 0;

  return (
    <>
      <ModalBody>
        <Row className="mb-3 text-center">
          {[['contractAmount', 'contract'], ['estimated', 'estimated'], ['remaining', 'remaining'], ['advanceLeft', 'advanceLeft'], ['retention', 'retention']].map(([key, label]) => (
            <Colxx xxs={6} md key={key}>
              <div className="small text-muted">{t(`page.accProjects.estimate.summary.${label}`)}</div>
              <strong>{money(summary[key])}</strong>
            </Colxx>
          ))}
        </Row>
        <div className="table-responsive">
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
                  <td>{row.number}</td><td>{String(row.date || '').slice(0, 10)}</td><td>{row.description}</td>
                  <td className="text-end">{money(row.grossAmount)}</td><td className="text-end">{money(row.taxAmount)}</td>
                  <td className="text-end">{money(row.advanceAmortized)}</td><td className="text-end">{money(row.retentionAmount)}</td>
                  <td className="text-end fw-bold">{money(row.netAmount)}</td><td>{Number(row.progressPercent).toFixed(2)}</td>
                  <td><Badge color={PHASE_COLOR[row.phase] || 'info'} pill>{t(PHASE_TEXT[row.phase] || PHASE_TEXT.BORRADOR)}</Badge></td>
                  <td className="text-nowrap">
                    <Button size="sm" color={e.attachFor === row.id ? 'primary' : 'secondary'} outline className="me-1" title={t('attachments.title')} onClick={() => e.toggleAttachments(row)}><i className="bi bi-paperclip" /></Button>
                    <Button size="sm" color="secondary" outline className="me-1" title={t('button.print')} onClick={() => e.printEstimate(row)}><i className="bi bi-printer" /></Button>
                    {canEditEstimate(row.phase) && <Button size="sm" color="warning" outline className="me-1" title={t('button.edit')} onClick={() => e.edit(row)}><i className="bi bi-pencil" /></Button>}
                    {canApproveEstimate(row.phase) && <Button size="sm" color="success" outline className="me-1" title={t('page.accProjects.estimate.approve')} onClick={() => e.setPending({ action: 'approve', id: row.id })}><i className="bi bi-check2-circle" /></Button>}
                    {canInvoiceEstimate(row.phase, row.invoiceId) && <Button size="sm" color="primary" outline className="me-1" title={t('page.accProjects.estimate.invoice.button')} onClick={() => e.openInvoice(row)}><i className="bi bi-receipt" /></Button>}
                    {canVoidEstimate(row.phase) && <Button size="sm" color="danger" outline title={t('page.accProjects.estimate.void')} onClick={() => e.setPending({ action: 'void', id: row.id })}><i className="bi bi-x-circle" /></Button>}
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
        {(e.canAdd || editing) && (
          <>
            <hr />
            <Row>
              <Colxx xxs={12} sm={4} md={3}>
                <DateCalendar name="date" label="page.accProjects.estimate.col.date" value={e.formState.date} onChange={e.onInputChange} feedbackText={e.errors.date} />
              </Colxx>
              <Colxx xxs={12} sm={8} md={5}>
                <InputField name="description" label="page.accProjects.estimate.col.description" value={e.formState.description} onChange={e.onInputChange} type="text" maxLength={MAX_DESCRIPTION}
                  invalid={!!e.errors.description} feedbackText={e.errors.description} />
              </Colxx>
              <Colxx xxs={12} sm={6} md={4}>
                <InputField name="grossAmount" label="page.accProjects.estimate.col.gross" value={e.formState.grossAmount} onChange={e.onInputChange} type="number" min="0" step="0.01"
                  invalid={!!e.errors.grossAmount} feedbackText={e.errors.grossAmount} />
              </Colxx>
            </Row>
            <div className="small text-muted mb-2">{t('page.accProjects.estimate.hint')}</div>
          </>
        )}
      </ModalBody>
      <ModalFooter>
        {(e.canAdd || editing) && <Button color="primary" disabled={e.busy} onClick={e.save}><i className="iconsminds-save" /> {t(editing ? 'button.update' : 'button.save')}</Button>}
        {editing && <Button color="secondary" onClick={e.cancelEdit}><i className="bi bi-x-lg" /> {t('button.cancel')}</Button>}
        <Button color="secondary" onClick={() => setOpen(false)}>{t('button.exit')}</Button>
      </ModalFooter>
      <Modal {...e.propsToModalViewPdf} />
      <Confirmation open={!!e.pending} setOpen={(v) => { if (!v) e.setPending(null); }} fnOnOk={e.runPending}
        title={e.pending?.action === 'approve' ? 'page.accProjects.estimate.confirmApprove' : 'page.accProjects.estimate.confirmVoid'} />
    </>
  );
};

export default ModalProjectEstimates;
