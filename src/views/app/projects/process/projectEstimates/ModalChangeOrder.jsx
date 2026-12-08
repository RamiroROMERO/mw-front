import { Button, ModalBody, ModalFooter, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import DateCalendar from '@Components/dateCalendar';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { formatNumber } from '@Helpers/Utils';
import { MAX_DESCRIPTION } from './estimateRules';
import { budgetCurrentOf, budgetResultOf, isChanged } from './changeOrderRules';

const money = (value) => formatNumber(Number(value) || 0, 'L. ');

// Nueva orden de cambio o edición de un borrador en una ventana (antes era un formulario dentro del panel). El estado y las reglas viven en useProjectChanges (`c`): aquí solo se presenta; un formulario
// inválido marca sus campos y no llama al back, y al guardar bien la ventana se cierra.
const ModalChangeOrder = ({ data }) => {
  const { c } = data;
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const rowErrors = c.errors.rows || {};
  const newErrors = c.errors.newRows || {};

  return (
    <>
      <ModalBody>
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
            <div className="mb-3 mt-2">
              <h6>{t('page.accProjects.change.budget.title')}</h6>
              {!c.hasBudget && c.budgetRows.length === 0 && <div className="small text-muted">{t('page.accProjects.change.budget.noBudget')}</div>}
              {(c.hasBudget || c.budgetRows.length > 0) && (
                <>
                  <div className="small text-muted mb-2">{t('page.accProjects.change.budget.hint')}</div>
                  {c.budgetRows.length > 0 && (
                    <div>
                      <Table size="sm" bordered>
                        <thead>
                          <tr>
                            <th style={{ width: '40%' }}>{t('page.accProjects.change.budget.col.rubro')}</th>
                            <th className="text-end">{t('page.accProjects.change.budget.col.current')}</th>
                            <th style={{ minWidth: 140 }}>{t('page.accProjects.change.budget.col.delta')}</th>
                            <th className="text-end">{t('page.accProjects.change.budget.col.result')}</th>
                            <th />
                          </tr>
                        </thead>
                        <tbody>
                          {c.budgetRows.map((row, index) => {
                            const err = (c.errors.budgetRows || {})[index] || {};
                            const result = budgetResultOf(c.budget, row);
                            return (
                              <tr key={`b-${index}`} className={result !== null && result < 0 ? 'table-danger' : ''}>
                                <td>
                                  <SearchSelect label="" name={`brubro-${index}`} inputValue={Number(row.rubroId) || 0} options={c.rubroOptionsFor(index)}
                                    onChange={(e) => c.onBudgetRowChange(index, { rubroId: Number(e.target.value) || 0 })} invalid={!!err.rubro} feedbackText={err.rubro} />
                                </td>
                                <td className="text-end">{Number(row.rubroId) > 0 ? money(budgetCurrentOf(c.budget, row.rubroId)) : '-'}</td>
                                <td>
                                  <InputField name={`bdelta-${index}`} label="" value={row.delta} onChange={(ev) => c.onBudgetRowChange(index, { delta: ev.target.value })} type="number" step="0.01"
                                    invalid={!!err.delta} feedbackText={err.delta} />
                                </td>
                                <td className="text-end">{result !== null ? money(result) : '-'}</td>
                                <td className="text-center"><Button size="sm" color="danger" outline onClick={() => c.removeBudgetRow(index)}><i className="bi bi-trash" /></Button></td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </Table>
                    </div>
                  )}
                  <Button size="sm" color="secondary" outline onClick={c.addBudgetRow}><i className="bi bi-plus-lg" /> {t('page.accProjects.change.budget.add')}</Button>
                  {c.budgetRows.length > 0 && <div className="mt-2 text-end"><strong>{t('page.accProjects.change.budget.total')}:</strong> {money(c.costDelta)}</div>}
                </>
              )}
            </div>
            <div className="text-end mt-3 mb-2">
          <div className="small text-muted">{t('page.accProjects.change.deltaTotal')}</div>
          <div className="fw-bold" style={{ fontSize: '1.6rem', lineHeight: 1.2 }}>{money(c.delta)}</div>
        </div>
      </ModalBody>
      <ModalFooter>
        <Button color="primary" disabled={c.busy} onClick={c.save}><i className="iconsminds-save" /> {t('page.accProjects.change.save')}</Button>
        <Button color="secondary" outline onClick={c.close}>{t('page.accProjects.change.cancel')}</Button>
      </ModalFooter>
    </>
  );
};

export default ModalChangeOrder;
