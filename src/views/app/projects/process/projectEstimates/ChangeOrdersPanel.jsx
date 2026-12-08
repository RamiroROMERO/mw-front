import { Badge, Button, Card, CardBody, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import Confirmation from '@Containers/ui/confirmationMsg';
import Modal from '@Components/modal';
import ModalChangeOrder from './ModalChangeOrder';
import AttachmentsPanel from '@Components/attachments/AttachmentsPanel';
import { formatNumber } from '@Helpers/Utils';
import { companyDateCode, formatCompanyDate } from '@Helpers/companyDate';
import { CHANGE_PHASE_COLOR, CHANGE_PHASE_TEXT, canApproveChange, canEditChange, canRemoveChange } from './changeOrderRules';
import { useProjectChanges } from './useProjectChanges';

const money = (value) => formatNumber(Number(value) || 0, 'L. ');

// Órdenes de cambio del proyecto externo (SPEC v2-177-sr): lista con su estado y lo que suman al contrato, y el formulario con los renglones actuales (se cambian cantidad o precio; solo viajan los que
// cambian) y los renglones nuevos. Aprobar y anular una aprobada exigen el permiso especial; el back decide. `feedbackText` recibe la CLAVE de traducción.
const ChangeOrdersPanel = (props) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const c = useProjectChanges(props);
  const dateCode = companyDateCode();

  const confirmTitle = c.pending && c.pending.action === 'approve' ? 'page.accProjects.change.msg.approveConfirm' : (c.pending && c.pending.change.phase === 'APROBADA' ? 'page.accProjects.change.msg.voidConfirm' : 'page.accProjects.change.msg.deleteConfirm');

  return (
    <>
      <Card className="mt-3">
        <CardBody>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h6 className="mb-0">{t('page.accProjects.change.title')}</h6>
            {c.canAdd && <Button size="sm" color="primary" onClick={c.startNew}><i className="bi bi-plus-lg" /> {t('page.accProjects.change.add')}</Button>}
          </div>
          {!c.canApprove && <div className="small text-muted mb-2">{t('page.accProjects.change.noApprove')}</div>}
          <div className="table-responsive">
            <Table size="sm" bordered>
              <thead>
                <tr>
                  <th>#</th><th>{t('page.accProjects.change.col.date')}</th><th>{t('page.accProjects.change.col.description')}</th><th className="text-end">{t('page.accProjects.change.col.delta')}</th>
                  <th className="text-end">{t('page.accProjects.change.col.after')}</th><th className="text-end">{t('page.accProjects.change.col.costDelta')}</th><th>{t('page.accProjects.change.col.phase')}</th><th />
                </tr>
              </thead>
              <tbody>
                {c.changes.length === 0 && <tr><td colSpan={8} className="text-center text-muted">{t('page.accProjects.change.empty')}</td></tr>}
                {c.changes.map((row) => (
                  <tr key={row.id}>
                    <td>{row.number}</td><td>{formatCompanyDate(row.date, dateCode)}</td><td>{row.description}</td>
                    <td className="text-end">{money(row.amountDelta)}</td>
                    <td className="text-end">{row.phase === 'APROBADA' ? money(row.contractAfter) : '-'}</td>
                    <td className="text-end">{row.costDelta !== 0 ? money(row.costDelta) : '-'}</td>
                    <td><Badge color={CHANGE_PHASE_COLOR[row.phase] || 'info'} pill>{t(CHANGE_PHASE_TEXT[row.phase] || CHANGE_PHASE_TEXT.BORRADOR)}</Badge></td>
                    <td className="text-nowrap">
                      <Button size="sm" color={c.attachFor === row.id ? 'primary' : 'secondary'} outline className="me-1" title={t('attachments.title')} onClick={() => c.toggleAttachments(row)}><i className="bi bi-paperclip" /></Button>
                      <Button size="sm" color="secondary" outline className="me-1" title={t('button.print')} onClick={() => c.printChange(row)}><i className="bi bi-printer" /></Button>
                      {canEditChange(row) && <Button size="sm" color="secondary" outline className="me-1" title={t('page.accProjects.change.edit')} onClick={() => c.edit(row)}><i className="bi bi-pencil" /></Button>}
                      {canApproveChange(row, c.canApprove) && <Button size="sm" color="success" outline className="me-1" title={t('page.accProjects.change.approve')} onClick={() => c.setPending({ action: 'approve', change: row })}><i className="bi bi-check2-circle" /></Button>}
                      {canRemoveChange(row, c.changes, c.canApprove) && <Button size="sm" color="danger" outline title={t(row.phase === 'APROBADA' ? 'page.accProjects.change.void' : 'page.accProjects.change.delete')} onClick={() => c.setPending({ action: 'remove', change: row })}><i className={row.phase === 'APROBADA' ? 'bi bi-arrow-counterclockwise' : 'bi bi-trash'} /></Button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>

          {c.attachFor > 0 && (
            <div className="mt-2"><AttachmentsPanel documentType="PROJECT_CHANGE" documentId={c.attachFor} canUpload={c.attachAccess.canUpload} canDelete={c.attachAccess.canDelete} /></div>
          )}

        </CardBody>
      </Card>
      <Modal ModalContent={ModalChangeOrder} title={Number(c.formState.id) > 0 ? 'page.accProjects.change.editTitle' : 'page.accProjects.change.newTitle'} open={c.open}
        setOpen={(value) => { if (!value) c.close(); }} maxWidth="lg" data={{ c }} />
      <Modal {...c.propsToModalViewPdf} />
      <Confirmation open={!!c.pending} setOpen={() => c.setPending(null)} fnOnOk={c.runPending} title={confirmTitle} />
    </>
  );
};

export default ChangeOrdersPanel;
