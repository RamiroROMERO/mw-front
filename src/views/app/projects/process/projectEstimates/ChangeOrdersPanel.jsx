import { Badge, Button, Card, CardBody, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import DateCalendar from '@Components/dateCalendar';
import Confirmation from '@Containers/ui/confirmationMsg';
import { formatNumber } from '@Helpers/Utils';
import { MAX_DESCRIPTION } from './estimateRules';
import { CHANGE_PHASE_COLOR, CHANGE_PHASE_TEXT, canApproveChange, canEditChange, canRemoveChange, isChanged } from './changeOrderRules';
import { useProjectChanges } from './useProjectChanges';

const money = (value) => formatNumber(Number(value) || 0, 'L. ');

// Órdenes de cambio del proyecto externo (SPEC v2-177-sr): lista con su estado y lo que suman al contrato, y el formulario con los renglones actuales (se cambian cantidad o precio; solo viajan los que
// cambian) y los renglones nuevos. Aprobar y anular una aprobada exigen el permiso especial; el back decide. `feedbackText` recibe la CLAVE de traducción.
const ChangeOrdersPanel = (props) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const c = useProjectChanges(props);
  const rowErrors = c.errors.rows || {};
  const newErrors = c.errors.newRows || {};

  const confirmTitle = c.pending && c.pending.action === 'approve' ? 'page.accProjects.change.msg.approveConfirm' : (c.pending && c.pending.change.phase === 'APROBADA' ? 'page.accProjects.change.msg.voidConfirm' : 'page.accProjects.change.msg.deleteConfirm');

  return (
    <>
      <Card className="mt-3">
        <CardBody>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h6 className="mb-0">{t('page.accProjects.change.title')}</h6>
            {c.canAdd && !c.open && <Button size="sm" color="primary" onClick={c.startNew}><i className="bi bi-plus-lg" /> {t('page.accProjects.change.add')}</Button>}
          </div>
          {!c.canApprove && <div className="small text-muted mb-2">{t('page.accProjects.change.noApprove')}</div>}
          <div className="table-responsive">
            <Table size="sm" bordered>
              <thead>
                <tr>
                  <th>#</th><th>{t('page.accProjects.change.col.date')}</th><th>{t('page.accProjects.change.col.description')}</th><th className="text-end">{t('page.accProjects.change.col.delta')}</th>
                  <th className="text-end">{t('page.accProjects.change.col.after')}</th><th>{t('page.accProjects.change.col.phase')}</th><th />
                </tr>
              </thead>
              <tbody>
                {c.changes.length === 0 && <tr><td colSpan={7} className="text-center text-muted">{t('page.accProjects.change.empty')}</td></tr>}
                {c.changes.map((row) => (
                  <tr key={row.id}>
                    <td>{row.number}</td><td>{row.date}</td><td>{row.description}</td>
                    <td className="text-end">{money(row.amountDelta)}</td>
                    <td className="text-end">{row.phase === 'APROBADA' ? money(row.contractAfter) : '-'}</td>
                    <td><Badge color={CHANGE_PHASE_COLOR[row.phase] || 'info'} pill>{t(CHANGE_PHASE_TEXT[row.phase] || CHANGE_PHASE_TEXT.BORRADOR)}</Badge></td>
                    <td className="text-nowrap">
                      {canEditChange(row) && <Button size="sm" color="secondary" outline className="me-1" title={t('page.accProjects.change.edit')} onClick={() => c.edit(row)}><i className="bi bi-pencil" /></Button>}
                      {canApproveChange(row, c.canApprove) && <Button size="sm" color="success" outline className="me-1" title={t('page.accProjects.change.approve')} onClick={() => c.setPending({ action: 'approve', change: row })}><i className="bi bi-check2-circle" /></Button>}
                      {canRemoveChange(row, c.changes, c.canApprove) && <Button size="sm" color="danger" outline title={t(row.phase === 'APROBADA' ? 'page.accProjects.change.void' : 'page.accProjects.change.delete')} onClick={() => c.setPending({ action: 'remove', change: row })}><i className={row.phase === 'APROBADA' ? 'bi bi-arrow-counterclockwise' : 'bi bi-trash'} /></Button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>

          {c.open && (
            <Card className="mt-3 border">
              <CardBody>
                <h6>{t(Number(c.formState.id) > 0 ? 'page.accProjects.change.editTitle' : 'page.accProjects.change.newTitle')}</h6>
                <Row>
                  <Colxx xxs={12} md={3}>
                    <DateCalendar name="date" label="page.accProjects.change.col.date" value={c.formState.date} onChange={c.onInputChange} invalid={!!c.errors.date} feedbackText={c.errors.date} />
                  </Colxx>
                  <Colxx xxs={12} md={9}>
                    <InputField name="description" label="page.accProjects.change.col.description" value={c.formState.description} onChange={c.onInputChange} maxLength={MAX_DESCRIPTION}
                      invalid={!!c.errors.description} feedbackText={c.errors.description} />
                  </Colxx>
                </Row>
                {!c.hasItems && (
                  <Row>
                    <Colxx xxs={12} md={4}>
                      <InputField name="amountDelta" label="page.accProjects.change.amountDelta" value={c.formState.amountDelta} onChange={c.onInputChange} type="number" step="0.01"
                        invalid={!!c.errors.amountDelta} feedbackText={c.errors.amountDelta} />
                    </Colxx>
                    <Colxx xxs={12} md={8} className="small text-muted align-self-center">{t('page.accProjects.change.amountHint')}</Colxx>
                  </Row>
                )}
                {c.hasItems && (
                  <>
                    <div className="table-responsive">
                      <Table size="sm" bordered>
                        <thead>
                          <tr>
                            <th>#</th><th>{t('page.accProjects.items.col.description')}</th><th>{t('page.accProjects.items.col.unit')}</th><th className="text-end">{t('page.accProjects.change.col.current')}</th>
                            <th className="text-end">{t('page.accProjects.items.col.executed')}</th><th>{t('page.accProjects.items.col.quantity')}</th><th>{t('page.accProjects.items.col.unitPrice')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {c.items.map((item) => {
                            const edit = c.edits[item.id] || { quantity: String(item.quantity), unitPrice: String(item.unitPrice) };
                            const err = rowErrors[item.id] || {};
                            return (
                              <tr key={item.id} className={isChanged(item, edit) ? 'table-warning' : ''}>
                                <td>{item.number}</td><td>{item.description}</td><td>{item.unit}</td>
                                <td className="text-end">{item.quantity} x {money(item.unitPrice)}</td><td className="text-end">{item.executedQuantity}</td>
                                <td style={{ minWidth: 100 }}><InputField name={`q-${item.id}`} label="" value={edit.quantity} onChange={(ev) => c.onEditChange(item.id, 'quantity', ev.target.value)} type="number" step="0.0001" invalid={!!err.quantity} feedbackText={err.quantity} /></td>
                                <td style={{ minWidth: 100 }}><InputField name={`p-${item.id}`} label="" value={edit.unitPrice} onChange={(ev) => c.onEditChange(item.id, 'unitPrice', ev.target.value)} type="number" step="0.01" invalid={!!err.price} feedbackText={err.price} /></td>
                              </tr>
                            );
                          })}
                          {c.newRows.map((row, index) => {
                            const err = newErrors[index] || {};
                            return (
                              <tr key={`n-${index}`} className="table-info">
                                <td>+</td>
                                <td><InputField name={`nd-${index}`} label="" value={row.description} onChange={(ev) => c.onNewRowChange(index, 'description', ev.target.value)} invalid={!!err.description} feedbackText={err.description} /></td>
                                <td><InputField name={`nu-${index}`} label="" value={row.unit} onChange={(ev) => c.onNewRowChange(index, 'unit', ev.target.value)} invalid={!!err.unit} feedbackText={err.unit} /></td>
                                <td colSpan={2}><Button size="sm" color="danger" outline onClick={() => c.removeNewRow(index)}><i className="bi bi-trash" /></Button></td>
                                <td><InputField name={`nq-${index}`} label="" value={row.quantity} onChange={(ev) => c.onNewRowChange(index, 'quantity', ev.target.value)} type="number" step="0.0001" invalid={!!err.quantity} feedbackText={err.quantity} /></td>
                                <td><InputField name={`np-${index}`} label="" value={row.unitPrice} onChange={(ev) => c.onNewRowChange(index, 'unitPrice', ev.target.value)} type="number" step="0.01" invalid={!!err.price} feedbackText={err.price} /></td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </Table>
                    </div>
                    {c.errors.lines && <div className="text-danger small mb-2">{t(c.errors.lines)}</div>}
                    <Button size="sm" color="secondary" outline className="mb-2" onClick={c.addNewRow}><i className="bi bi-plus-lg" /> {t('page.accProjects.change.addItem')}</Button>
                    <div className="small text-muted mb-2">{t('page.accProjects.change.itemsHint')}</div>
                  </>
                )}
                <div className="mb-2"><strong>{t('page.accProjects.change.deltaTotal')}:</strong> {money(c.delta)}</div>
                <Button size="sm" color="primary" className="me-2" disabled={c.busy} onClick={c.save}><i className="iconsminds-save" /> {t('page.accProjects.change.save')}</Button>
                <Button size="sm" color="secondary" outline onClick={c.close}>{t('page.accProjects.change.cancel')}</Button>
              </CardBody>
            </Card>
          )}
        </CardBody>
      </Card>
      <Confirmation open={!!c.pending} setOpen={() => c.setPending(null)} fnOnOk={c.runPending} title={confirmTitle} />
    </>
  );
};

export default ChangeOrdersPanel;
