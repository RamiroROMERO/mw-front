import { Alert, Badge, Button, Input, Label, ModalBody, ModalFooter } from 'reactstrap';
import { SimpleTable } from '@Components/SimpleTable/SimpleTable';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import DateCalendar from '@Components/dateCalendar';
import { IntlMessages, formatNumber } from '@Helpers/Utils';
import {
  actionLabelKey, requirementsOf, resultMeta, countByResult, categoryMeta
} from './entryBalancingRules';
import { useIntl } from 'react-intl';

const errorText = (error) => (error ? (error.description || error.name || '') : '');

const previewColumns = [
  { header: '#', field: 'numberLine', cell: (r, idx) => r.numberLine || idx + 1 },
  { title: 'page.entryBalancing.detail.account', field: 'accountNumber' },
  { title: 'page.entryBalancing.table.debit', field: 'valueDebit', align: 'right', cell: (r) => formatNumber(r.valueDebit) },
  { title: 'page.entryBalancing.table.credit', field: 'valueCredit', align: 'right', cell: (r) => formatNumber(r.valueCredit) }
];

const LinesTable = ({ rows, title }) => (
  <>
    <div className="small fw-bold mt-2">{title}</div>
    <SimpleTable columns={previewColumns} data={rows} size="sm" hover={false} wrap={false} className="mb-2" rowIdPrefix="preview-line" />
  </>
);

const Plan = ({ plan }) => {
  const intl = useIntl();
  if (!plan) return null;
  const header = plan.headerUpdate && Object.keys(plan.headerUpdate).length ? plan.headerUpdate : null;
  const updates = plan.lineUpdates || [];
  const inserts = plan.lineInserts || [];
  const entry = plan.newEntry || null;
  return (
    <div className="ps-2">
      {header && (
        <div className="small">
          <span className="fw-bold">{intl.formatMessage({ id: 'page.entryBalancing.preview.header' })}: </span>
          {Object.entries(header).map(([k, v]) => `${k} = ${typeof v === 'number' ? formatNumber(v) : v}`).join(' · ')}
        </div>
      )}
      {updates.length > 0 && (
        <div className="small">
          <span className="fw-bold">{intl.formatMessage({ id: 'page.entryBalancing.preview.lineUpdates' })}: </span>
          {updates.map((u) => JSON.stringify(u)).join(' | ')}
        </div>
      )}
      {inserts.length > 0 && <LinesTable rows={inserts} title={intl.formatMessage({ id: 'page.entryBalancing.preview.lineInserts' })} />}
      {entry && (
        <div>
          <div className="small">
            <span className="fw-bold">{intl.formatMessage({ id: 'page.entryBalancing.preview.newEntry' })}: </span>
            {entry.date} · {entry.description} · {formatNumber(entry.value)}
          </div>
          <LinesTable rows={entry.lines || []} title={intl.formatMessage({ id: 'page.entryBalancing.detail.lines' })} />
        </div>
      )}
    </div>
  );
};

const ResultsList = ({ results, items }) => { const intl = useIntl(); return (
  <>
    {results.map((r) => {
      const item = r.item || items.find((it) => it.key === r.key) || {};
      const meta = resultMeta(r.status);
      const cat = categoryMeta(item.category);
      return (
        <div key={r.key} className="border rounded p-2 mb-2">
          <div className="d-flex flex-wrap align-items-center gap-2">
            <strong>{item.nopda ? `${intl.formatMessage({ id: 'page.entryBalancing.table.entry' })} ${item.nopda}` : r.key}</strong>
            <span>{item.documentCode} {item.documentId}</span>
            {item.category && <Badge color={cat.color}>{intl.formatMessage({ id: cat.labelKey })}</Badge>}
            <Badge color={meta.color}>{intl.formatMessage({ id: meta.labelKey })}</Badge>
            {(r.periodClosed || item.periodClosed) && (
              <Badge color="danger">{intl.formatMessage({ id: 'page.entryBalancing.preview.closedItem' })}</Badge>
            )}
            {r.adjustmentNopda ? <span className="small">{intl.formatMessage({ id: 'page.entryBalancing.detail.adjustment' })}: {r.adjustmentNopda}</span> : null}
          </div>
          {r.periodNote && <div className="small text-danger">{errorText(r.periodNote)}</div>}
          {r.reason && <div className="small text-muted">{r.reason}</div>}
          {r.error && <div className="small text-danger">{errorText(r.error)}</div>}
          <Plan plan={r.plan} />
        </div>
      );
    })}
  </>
); };

export const ModalPreview = ({ data, setOpen }) => {
  const intl = useIntl();
  const {
    work, listAccount, onFormChange, onAssignmentChange, fnPreview, previewResults, repairResults, confirmClosed,
    setConfirmClosed, busy, progress, closedInPreview, closedAllowed, canConfirm, fnConfirmRepair, privileges
  } = data;
  const req = requirementsOf(work.action);
  const shown = repairResults || previewResults;
  const counts = countByResult(shown || []);

  return (
    <>
      <ModalBody>
        <div className="mb-2">
          <strong>{IntlMessages(actionLabelKey(work.action))}</strong> · {work.items.length}
        </div>
        {!privileges.repair && <Alert color="warning">{intl.formatMessage({ id: 'page.entryBalancing.bar.noPermission' })}</Alert>}

        {(req.account || req.date) && (
          <div className="row">
            {req.account && (
              <div className="col-12 col-md-8">
                <SearchSelect
                  name="accountNumber"
                  inputValue={work.form.accountNumber}
                  onChange={onFormChange}
                  label={req.account === 'optional' ? 'page.entryBalancing.preview.accountOptional' : 'page.entryBalancing.preview.account'}
                  options={listAccount}
                />
              </div>
            )}
            {req.date && (
              <div className="col-12 col-md-4">
                <DateCalendar name="date" value={work.form.date} onChange={onFormChange} label="page.entryBalancing.preview.date" />
              </div>
            )}
          </div>
        )}

        {req.assignments && (
          <div className="mb-3">
            <div className="fw-bold mb-1">{intl.formatMessage({ id: 'page.entryBalancing.preview.assignments' })}</div>
            {work.items.map((it) => (
              <div key={it.key} className="border rounded p-2 mb-2">
                <div className="small mb-1">{intl.formatMessage({ id: 'page.entryBalancing.table.entry' })} {it.nopda} · {it.documentCode} {it.documentId}</div>
                {(work.lines[it.key] || []).map((line) => (
                  <div key={line.id} className="row align-items-end">
                    <div className="col-12 col-md-5 small">
                      #{line.numberLine} · {line.description} · {formatNumber(line.debit)} / {formatNumber(line.credit)}
                    </div>
                    <div className="col-12 col-md-7">
                      <SearchSelect
                        name={`line-${line.id}`}
                        inputValue={work.form.assignments[line.id] || ''}
                        onChange={(e) => onAssignmentChange(line.id, e.target.value)}
                        label=""
                        options={listAccount}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        <div className="mb-3">
          <Button color="primary" size="sm" disabled={busy} onClick={fnPreview}>
            <i className="bi bi-eye" /> {IntlMessages('page.entryBalancing.preview.refresh')}
          </Button>
          {progress && <span className="ms-2 small text-muted">{progress}</span>}
        </div>

        {!shown && <Alert color="light">{intl.formatMessage({ id: 'page.entryBalancing.preview.nothing' })}</Alert>}
        {shown && (
          <>
            <div className="small mb-2">
              {repairResults
                ? <strong>{intl.formatMessage({ id: 'page.entryBalancing.preview.resultTitle' })}: </strong>
                : <strong>{intl.formatMessage({ id: 'page.entryBalancing.preview.title' })}: </strong>}
              {Object.entries(counts).map(([status, n]) => `${intl.formatMessage({ id: resultMeta(status).labelKey })} ${n}`).join(' · ')}
            </div>
            <ResultsList results={shown} items={work.items} />
          </>
        )}

        {previewResults && !repairResults && closedInPreview && (
          closedAllowed ? (
            <Label check className="d-block mt-2">
              <Input type="checkbox" checked={confirmClosed} onChange={(e) => setConfirmClosed(e.target.checked)} />{' '}
              {intl.formatMessage({ id: 'page.entryBalancing.preview.confirmClosed' })}
            </Label>
          ) : (
            <Alert color="danger" className="mt-2">{intl.formatMessage({ id: 'page.entryBalancing.preview.closedNoPrivilege' })}</Alert>
          )
        )}
      </ModalBody>
      <ModalFooter>
        <Button color="secondary" outline onClick={() => setOpen(false)}>{IntlMessages('page.entryBalancing.button.close')}</Button>
        {!repairResults && (
          <Button color="success" disabled={!canConfirm} onClick={fnConfirmRepair}>
            <i className="bi bi-check2-circle" /> {intl.formatMessage({ id: 'page.entryBalancing.button.confirm' })}
          </Button>
        )}
      </ModalFooter>
    </>
  );
};
