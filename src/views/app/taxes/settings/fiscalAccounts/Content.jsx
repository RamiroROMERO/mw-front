import { Button, Card, CardBody, Modal, ModalBody, ModalFooter, ModalHeader, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { useFiscalAccounts } from './useFiscalAccounts';

const Content = () => {
  const t = useIntl();
  const h = useFiscalAccounts();
  const tx = (id, values) => t.formatMessage({ id }, values);

  return (
    <Row>
      <Colxx xxs="12">
        <Card className="mb-3"><CardBody>
          <p className="small text-muted mb-0">{tx('page.fiscalAccounts.help')}</p>
        </CardBody></Card>

        {h.roles.map((r) => (
          <Card className="mb-3" key={r.role}><CardBody>
            <div className="d-flex justify-content-between align-items-start mb-2">
              <div>
                <h5 className="mb-0">{tx(`page.fiscalAccounts.role.${r.role}`)}</h5>
                <div className="small text-muted">{tx(`page.fiscalAccounts.roleHelp.${r.role}`)}</div>
              </div>
              <Button size="sm" color="primary" onClick={() => h.openAdd(r.role)}>{tx('page.fiscalAccounts.button.add')}</Button>
            </div>
            <Table responsive hover size="sm" className="mb-0">
              <tbody>
                {r.accounts.length === 0 && <tr><td className="text-muted">{tx('page.fiscalAccounts.empty')}</td></tr>}
                {r.accounts.map((a) => (
                  <tr key={a.id}>
                    <td style={{ width: 160 }}>{a.accountCode}</td>
                    <td>{a.accountName}</td>
                    <td className="text-end"><Button size="xs" outline color="danger" onClick={() => h.remove(a)}>{tx('page.fiscalAccounts.button.remove')}</Button></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardBody></Card>
        ))}

        {h.suggestions.length > 0 && (
          <Card className="mb-3"><CardBody>
            <h6>{tx('page.fiscalAccounts.suggestions.title')}</h6>
            <p className="small text-muted">{tx('page.fiscalAccounts.suggestions.help')}</p>
            <Table responsive size="sm" className="mb-0">
              <tbody>
                {h.suggestions.map((s) => (
                  <tr key={`${s.role}-${s.accountCode}`}>
                    <td>{tx(`page.fiscalAccounts.role.${s.role}`)}</td>
                    <td>{s.accountCode} - {s.accountName}</td>
                    <td className="text-muted">{tx('page.fiscalAccounts.suggestions.uses', { n: s.uses })}</td>
                    <td className="text-end"><Button size="xs" outline color="primary" onClick={() => h.add(s.role, s.accountCode, false)}>{tx('page.fiscalAccounts.button.use')}</Button></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardBody></Card>
        )}
      </Colxx>

      {h.adding && (
        <Modal isOpen toggle={() => h.setAdding(null)}>
          <ModalHeader>{tx('page.fiscalAccounts.title.add')}: {tx(`page.fiscalAccounts.role.${h.adding.role}`)}</ModalHeader>
          <ModalBody>
            <SearchSelect label="page.fiscalAccounts.field.account" name="accountCode" inputValue={h.adding.accountCode} options={h.accounts} onChange={(ev) => h.changeAdding(ev.target.value)} feedbackText={h.adding.errors.accountCode} />
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" outline onClick={() => h.setAdding(null)}>{tx('page.fiscalAccounts.button.cancel')}</Button>
            <Button color="primary" onClick={h.saveAdding}>{tx('page.fiscalAccounts.button.save')}</Button>
          </ModalFooter>
        </Modal>
      )}
    </Row>
  );
};

export default Content;
