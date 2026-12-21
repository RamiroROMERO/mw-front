import { Button, Card, CardBody, Input, Modal, ModalBody, ModalFooter, ModalHeader, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import Confirmation from '@Containers/ui/confirmationMsg';
import { useExpenseCategories } from './useExpenseCategories';

const Content = ({ setLoading }) => {
  const t = useIntl();
  const h = useExpenseCategories({ setLoading });
  const tx = (id, values) => t.formatMessage({ id }, values);
  const ed = h.editing;
  const canWrite = Boolean(h.screen.fnCreate || h.screen.fnUpdate);

  return (
    <Row>
      <Colxx xxs="12">
        <Card className="mb-3"><CardBody>
          <h6>{tx('page.expenseCategories.section.account')}</h6>
          <p className="small text-muted">{tx('page.expenseCategories.account.help')}</p>
          <Row className="align-items-end">
            <Colxx xxs="12" md="8"><SearchSelect label="page.expenseCategories.field.advanceCta" name="advanceCta" inputValue={h.advanceCta} options={h.accountOptions} isDisabled={!canWrite} onChange={(ev) => h.setAdvanceCta(ev.target.value)} /></Colxx>
            <Colxx xxs="12" md="4" className="mb-3">{canWrite && <Button color="primary" disabled={!h.accountChanged || !h.advanceCta} onClick={h.saveAccount}><i className="bi bi-save" /> {tx('page.expenseCategories.button.saveAccount')}</Button>}</Colxx>
          </Row>
        </CardBody></Card>

        <Card className="mb-3"><CardBody>
          <div className="d-flex align-items-center mb-2">
            <h6 className="mb-0">{tx('page.expenseCategories.section.categories')}</h6>
            {h.screen.fnCreate && <Button className="ms-auto" color="primary" onClick={h.openNew}><i className="bi bi-plus-lg" /> {tx('page.expenseCategories.button.new')}</Button>}
          </div>
          <Table hover responsive size="sm">
            <thead><tr><th>{tx('page.expenseCategories.table.name')}</th><th>{tx('page.expenseCategories.table.account')}</th><th>{tx('page.expenseCategories.table.receipt')}</th><th /></tr></thead>
            <tbody>
              {h.categories.length === 0 && <tr><td colSpan="4" className="text-center text-muted">{tx('page.expenseCategories.empty')}</td></tr>}
              {h.categories.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td><td>{c.expenseCta} - {h.names[c.expenseCta] || ''}</td><td>{tx(c.requiresReceipt ? 'page.expenseCategories.yes' : 'page.expenseCategories.no')}</td>
                  <td className="text-end text-nowrap">
                    {h.screen.fnUpdate && <Button size="sm" color="primary" outline onClick={() => h.openEdit(c)}>{tx('page.expenseCategories.button.edit')}</Button>}{' '}
                    {h.screen.fnDelete && <Button size="sm" color="danger" outline onClick={() => h.setToDelete(c)}><i className="bi bi-trash" /></Button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </CardBody></Card>
      </Colxx>

      {ed && (
        <Modal isOpen toggle={() => h.setEditing(null)}>
          <ModalHeader>{tx(ed.form.id ? 'page.expenseCategories.title.edit' : 'page.expenseCategories.title.new')}</ModalHeader>
          <ModalBody>
            <InputField label="page.expenseCategories.field.name" name="name" value={ed.form.name} maxLength={80} onChange={(ev) => h.change('name', ev.target.value)} invalid={!!ed.errors.name} feedbackText={ed.errors.name && tx(ed.errors.name)} />
            <SearchSelect label="page.expenseCategories.field.expenseCta" name="expenseCta" inputValue={ed.form.expenseCta} options={h.accountOptions} onChange={(ev) => h.change('expenseCta', ev.target.value)} invalid={!!ed.errors.expenseCta} feedbackText={ed.errors.expenseCta && tx(ed.errors.expenseCta)} />
            <div className="form-check mt-2">
              <Input type="checkbox" id="requiresReceipt" checked={Boolean(ed.form.requiresReceipt)} onChange={(ev) => h.change('requiresReceipt', ev.target.checked)} />
              <label className="form-check-label" htmlFor="requiresReceipt">{tx('page.expenseCategories.field.requiresReceipt')}</label>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" outline onClick={() => h.setEditing(null)}>{tx('page.expenseCategories.button.cancel')}</Button>
            <Button color="primary" onClick={h.save}>{tx('page.expenseCategories.button.save')}</Button>
          </ModalFooter>
        </Modal>
      )}
      <Confirmation open={Boolean(h.toDelete)} setOpen={(v) => { if (!v) h.setToDelete(null); }} textLegend={h.toDelete ? h.toDelete.name : ''} fnOnOk={h.remove} />
    </Row>
  );
};

export default Content;
