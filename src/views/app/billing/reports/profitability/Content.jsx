import { Button, Card, CardBody, Modal, ModalBody, ModalFooter, ModalHeader, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import DateCalendar from '@Components/dateCalendar';
import ModalView from '@Components/modal';
import { formatNumber } from '@Helpers/Utils';
import { COLUMNS, GROUPS, MAX_SCREEN_ROWS, PERCENT_COLUMNS } from './profitabilityRules';
import { useProfitability } from './useProfitability';

const Content = ({ setLoading }) => {
  const intl = useIntl();
  const tx = (id, values) => intl.formatMessage({ id }, values);
  const h = useProfitability({ setLoading });
  const err = (key) => key && tx(key);
  const cell = (row, key) => (PERCENT_COLUMNS.includes(key) ? `${formatNumber(Number(row[key]) || 0)} %` : formatNumber(Number(row[key]) || 0));
  const color = (row, key) => (['grossMargin', 'contribution', 'net'].includes(key) && Number(row[key]) < 0 ? 'text-danger' : '');

  return (
    <Row>
      <Colxx xxs="12">
        <Card className="mb-3"><CardBody>
          <Row className="align-items-end">
            <Colxx xxs="12" md="3"><SearchSelect label="page.profitability.field.type" name="type" inputValue={h.form.type} options={GROUPS.map((g) => ({ value: g, label: tx(`page.profitability.group.${g}`) }))} onChange={(ev) => h.change('type', ev.target.value)} /></Colxx>
            <Colxx xxs="6" md="2"><DateCalendar label="page.profitability.field.dateStart" name="dateStart" value={h.form.dateStart} onChange={(ev) => h.change('dateStart', ev.target.value)} feedbackText={err(h.errors.dateStart)} /></Colxx>
            <Colxx xxs="6" md="2"><DateCalendar label="page.profitability.field.dateEnd" name="dateEnd" value={h.form.dateEnd} onChange={(ev) => h.change('dateEnd', ev.target.value)} feedbackText={err(h.errors.dateEnd)} /></Colxx>
            <Colxx xxs="12" md="5" className="d-flex flex-wrap gap-2 mb-3">
              <Button color="primary" onClick={h.search}><i className="bi bi-search" /> {tx('page.profitability.button.search')}</Button>
              <Button color="secondary" outline disabled={h.downloading} onClick={() => h.download('pdf')}><i className="bi bi-printer" /> {tx('page.profitability.button.print')}</Button>
              <Button color="success" outline disabled={h.downloading} onClick={() => h.download('xlsx')}><i className="bi bi-file-earmark-excel" /> {tx('page.profitability.button.export')}</Button>
              {h.canConfigure && <Button color="secondary" outline onClick={h.openAccounts}><i className="bi bi-gear" /> {tx('page.profitability.button.accounts')}</Button>}
            </Colxx>
          </Row>
          <p className="small text-muted mb-0">{tx('page.profitability.note')}</p>
        </CardBody></Card>

        {h.searched && (
          <Card><CardBody>
            {h.report.rows.length > MAX_SCREEN_ROWS && <p className="small text-muted">{tx('page.profitability.truncated', { shown: MAX_SCREEN_ROWS, total: h.report.rows.length })}</p>}
            <Table hover responsive size="sm" className="small">
              <thead><tr>
                <th>{tx(`page.profitability.group.${h.searched}`)}</th>
                {COLUMNS.map((k) => <th key={k} className="text-end">{tx(`page.profitability.column.${k}`)}</th>)}
              </tr></thead>
              <tbody>
                {h.report.rows.length === 0 && <tr><td colSpan={COLUMNS.length + 1} className="text-center text-muted">{tx('page.profitability.empty')}</td></tr>}
                {h.report.rows.slice(0, MAX_SCREEN_ROWS).map((row) => (
                  <tr key={row.key || row.name}>
                    <td style={{ minWidth: 220 }}>{row.name}</td>
                    {COLUMNS.map((k) => <td key={k} className={`text-end text-nowrap ${color(row, k)}`}>{cell(row, k)}</td>)}
                  </tr>
                ))}
              </tbody>
              {h.report.rows.length > 0 && (
                <tfoot><tr className="fw-bold">
                  <td>{tx('page.profitability.total')}</td>
                  {COLUMNS.map((k) => <td key={k} className={`text-end text-nowrap ${color(h.report.totals, k)}`}>{cell(h.report.totals, k)}</td>)}
                </tr></tfoot>
              )}
            </Table>
          </CardBody></Card>
        )}
      </Colxx>

      {h.accounts && (
        <Modal isOpen toggle={() => h.setAccounts(null)} size="lg">
          <ModalHeader>{tx('page.profitability.accounts.title')}</ModalHeader>
          <ModalBody>
            <p className="small text-muted">{tx('page.profitability.accounts.help')}</p>
            {['selling', 'operating'].map((layer) => (
              <div key={layer} className="mb-3">
                <SearchSelect label={`page.profitability.accounts.${layer}`} name={layer} inputValue="" options={h.accountOptions} onChange={(ev) => h.addAccount(layer, ev.target.value)} />
                <ul className="list-unstyled mb-0">
                  {h.accounts[layer].length === 0 && <li className="small text-muted">{tx('page.profitability.accounts.none')}</li>}
                  {h.accounts[layer].map((code) => (
                    <li key={code} className="d-flex align-items-center gap-2">
                      <Button size="xs" color="danger" outline onClick={() => h.removeAccount(layer, code)}><i className="bi bi-x-lg" /></Button>
                      <span>{code} - {h.accountNames[code] || ''}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" outline onClick={() => h.setAccounts(null)}>{tx('page.profitability.button.cancel')}</Button>
            <Button color="primary" onClick={h.saveAccounts}>{tx('page.profitability.button.save')}</Button>
          </ModalFooter>
        </Modal>
      )}
      <ModalView {...h.propsToModalViewPdf} />
    </Row>
  );
};

export default Content;
