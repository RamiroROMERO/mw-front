import { Button, ModalBody, ModalFooter, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import DateCalendar from '@Components/dateCalendar';
import { formatNumber } from '@Helpers/Utils';
import { MAX_DESCRIPTION, linesTotal } from './estimateRules';

const money = (value) => formatNumber(Number(value) || 0, 'L. ');

// Agregar o editar una estimación en una ventana (antes era un formulario debajo de la lista). El estado y las reglas viven en useProjectEstimates (`e`): aquí solo se presenta; un formulario
// inválido marca sus campos y no llama al back, y al guardar bien la ventana se cierra.
const ModalEstimate = ({ data }) => {
  const { e } = data;
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const editing = Number(e.formState.id) > 0;
  const lineErrors = e.errors.lines || {};

  return (
    <>
      <ModalBody>
        <Row>
          <Colxx xxs={12} sm={4} md={3}>
            <DateCalendar name="date" label="page.accProjects.estimate.col.date" value={e.formState.date} onChange={e.onInputChange} feedbackText={e.errors.date} />
          </Colxx>
          <Colxx xxs={12} sm={8} md={5}>
            <InputField name="description" label="page.accProjects.estimate.col.description" value={e.formState.description} onChange={e.onInputChange} type="text" maxLength={MAX_DESCRIPTION}
              invalid={!!e.errors.description} feedbackText={e.errors.description} />
          </Colxx>
          {!e.hasItems && (
            <Colxx xxs={12} sm={6} md={4}>
              <InputField name="grossAmount" label="page.accProjects.estimate.col.gross" value={e.formState.grossAmount} onChange={e.onInputChange} type="number" min="0" step="0.01"
                invalid={!!e.errors.grossAmount} feedbackText={e.errors.grossAmount} />
            </Colxx>
          )}
        </Row>
        {e.hasItems && (
          <div className="table-responsive">
            <Table size="sm" bordered>
              <thead>
                <tr>
                  <th>#</th><th>{t('page.accProjects.items.col.description')}</th><th>{t('page.accProjects.items.col.unit')}</th><th className="text-end">{t('page.accProjects.items.col.quantity')}</th>
                  <th className="text-end">{t('page.accProjects.items.col.available')}</th><th className="text-end">{t('page.accProjects.items.col.unitPrice')}</th>
                  <th style={{ minWidth: 120 }}>{t('page.accProjects.estimate.line.quantity')}</th><th className="text-end">{t('page.accProjects.items.col.amount')}</th>
                </tr>
              </thead>
              <tbody>
                {e.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.number}</td><td>{item.description}</td><td>{item.unit}</td><td className="text-end">{item.quantity}</td><td className="text-end">{item.available}</td>
                    <td className="text-end">{money(item.unitPrice)}</td>
                    <td>
                      <InputField name={`line-${item.id}`} label="" value={e.quantities[item.id] ?? ''} onChange={(ev) => e.onQuantityChange(item.id, ev.target.value)} type="number" min="0" step="0.0001"
                        invalid={!!lineErrors[item.id]} feedbackText={lineErrors[item.id]} />
                    </td>
                    <td className="text-end">{money(linesTotal([item], e.quantities))}</td>
                  </tr>
                ))}
                <tr><td colSpan={7} className="text-end fw-bold">{t('page.accProjects.estimate.line.total')}</td><td className="text-end fw-bold">{money(linesTotal(e.items, e.quantities))}</td></tr>
              </tbody>
            </Table>
          </div>
        )}
        {lineErrors._list && <div className="text-danger small mb-2">{t(lineErrors._list)}</div>}
        <div className="small text-muted mb-2">{t(e.hasItems ? 'page.accProjects.estimate.hintLines' : 'page.accProjects.estimate.hint')}</div>
      </ModalBody>
      <ModalFooter>
        <Button color="primary" disabled={e.busy} onClick={e.save}><i className="iconsminds-save" /> {t(editing ? 'button.update' : 'button.save')}</Button>
        <Button color="secondary" onClick={e.cancelEdit}><i className="bi bi-x-lg" /> {t('button.cancel')}</Button>
      </ModalFooter>
    </>
  );
};

export default ModalEstimate;
