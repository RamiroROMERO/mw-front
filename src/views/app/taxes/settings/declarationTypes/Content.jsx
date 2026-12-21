import { Badge, Button, Card, CardBody, Modal, ModalBody, ModalFooter, ModalHeader, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { FREQUENCIES, SOURCES } from '../../process/declarations/declarationRules';
import { useDeclarationTypes } from './useDeclarationTypes';

const Content = () => {
  const t = useIntl();
  const h = useDeclarationTypes();
  const tx = (id, values) => t.formatMessage({ id }, values);
  const f = h.form;
  const userOpts = [{ value: 0, label: tx('page.declarationTypes.field.noResponsible') }, ...h.users];
  const userName = (id) => h.users.find((u) => u.value === Number(id))?.label || '—';
  const freqOpts = FREQUENCIES.map((x) => ({ value: x, label: tx(`page.declarationTypes.frequency.${x}`) }));
  const sourceOpts = SOURCES.map((x) => ({ value: x, label: tx(`page.declarationTypes.source.${x}`) }));
  const statusOpts = [{ value: 1, label: tx('page.declarationTypes.status.active') }, { value: 0, label: tx('page.declarationTypes.status.inactive') }];

  return (
    <Row>
      <Colxx xxs="12">
        <Card><CardBody>
          <div className="d-flex justify-content-between align-items-start mb-2">
            <p className="small text-muted mb-0" style={{ maxWidth: 760 }}>{tx('page.declarationTypes.help')}</p>
            <Button color="primary" onClick={h.openNew}>{tx('page.declarationTypes.button.new')}</Button>
          </div>
          <Table responsive hover size="sm">
            <thead><tr>
              <th>{tx('page.declarationTypes.col.code')}</th><th>{tx('page.declarationTypes.col.name')}</th><th>{tx('page.declarationTypes.col.frequency')}</th><th>{tx('page.declarationTypes.col.due')}</th>
              <th>{tx('page.declarationTypes.col.source')}</th><th>{tx('page.declarationTypes.col.responsible')}</th><th>{tx('page.declarationTypes.col.status')}</th><th />
            </tr></thead>
            <tbody>
              {h.rows.length === 0 && <tr><td colSpan={8} className="text-muted">{tx('page.declarationTypes.empty')}</td></tr>}
              {h.rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.code}</td>
                  <td>{row.name}</td>
                  <td>{tx(`page.declarationTypes.frequency.${row.frequency}`)}</td>
                  <td>{tx('page.declarationTypes.dueText', { day: row.dueDay, months: row.monthOffset })}</td>
                  <td>{tx(`page.declarationTypes.source.${row.source}`)}</td>
                  <td>{row.responsibleName || userName(row.responsibleId)}</td>
                  <td><Badge color={row.status === 1 ? 'success' : 'secondary'}>{tx(row.status === 1 ? 'page.declarationTypes.status.active' : 'page.declarationTypes.status.inactive')}</Badge></td>
                  <td className="text-end"><Button size="xs" outline onClick={() => h.openEdit(row)}>{tx('page.declarationTypes.button.edit')}</Button></td>
                </tr>
              ))}
            </tbody>
          </Table>
        </CardBody></Card>
      </Colxx>

      {f && (
        <Modal isOpen toggle={() => h.setForm(null)} size="lg">
          <ModalHeader>{tx(f.form.id ? 'page.declarationTypes.title.edit' : 'page.declarationTypes.title.new')}</ModalHeader>
          <ModalBody>
            <Row>
              <Colxx xxs="12" md="4"><InputField label="page.declarationTypes.field.code" name="code" value={f.form.code} maxLength={20} onChange={(ev) => h.changeForm('code', ev.target.value)} feedbackText={f.errors.code} /></Colxx>
              <Colxx xxs="12" md="8"><InputField label="page.declarationTypes.field.name" name="name" value={f.form.name} maxLength={80} onChange={(ev) => h.changeForm('name', ev.target.value)} feedbackText={f.errors.name} /></Colxx>
              <Colxx xxs="12" md="4"><SearchSelect label="page.declarationTypes.field.frequency" name="frequency" inputValue={f.form.frequency} options={freqOpts} onChange={(ev) => h.changeForm('frequency', ev.target.value)} /></Colxx>
              <Colxx xxs="12" md="4"><InputField label="page.declarationTypes.field.dueDay" name="dueDay" type="number" value={f.form.dueDay} onChange={(ev) => h.changeForm('dueDay', ev.target.value)} feedbackText={f.errors.dueDay} /></Colxx>
              <Colxx xxs="12" md="4"><InputField label="page.declarationTypes.field.monthOffset" name="monthOffset" type="number" value={f.form.monthOffset} onChange={(ev) => h.changeForm('monthOffset', ev.target.value)} feedbackText={f.errors.monthOffset} /></Colxx>
              <Colxx xxs="12" md="4"><SearchSelect label="page.declarationTypes.field.source" name="source" inputValue={f.form.source} options={sourceOpts} onChange={(ev) => h.changeForm('source', ev.target.value)} /></Colxx>
              <Colxx xxs="12" md="4"><InputField label="page.declarationTypes.field.alertDays" name="alertDays" type="number" value={f.form.alertDays} onChange={(ev) => h.changeForm('alertDays', ev.target.value)} feedbackText={f.errors.alertDays} /></Colxx>
              <Colxx xxs="12" md="4"><SearchSelect label="page.declarationTypes.field.status" name="status" inputValue={f.form.status} options={statusOpts} onChange={(ev) => h.changeForm('status', ev.target.value)} /></Colxx>
              <Colxx xxs="12" md="6"><SearchSelect label="page.declarationTypes.field.responsible" name="responsibleId" inputValue={f.form.responsibleId} options={userOpts} onChange={(ev) => h.changeForm('responsibleId', ev.target.value)} /></Colxx>
              <Colxx xxs="12" md="6"><InputField label="page.declarationTypes.field.notes" name="notes" value={f.form.notes} maxLength={300} onChange={(ev) => h.changeForm('notes', ev.target.value)} feedbackText={f.errors.notes} /></Colxx>
            </Row>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" outline onClick={() => h.setForm(null)}>{tx('page.declarationTypes.button.cancel')}</Button>
            <Button color="primary" onClick={h.save}>{tx('page.declarationTypes.button.save')}</Button>
          </ModalFooter>
        </Modal>
      )}
    </Row>
  );
};

export default Content;
