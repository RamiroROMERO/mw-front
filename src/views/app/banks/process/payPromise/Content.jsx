import { Fragment, useState } from 'react';
import { Badge, Button, Card, CardBody, Input, Modal, ModalBody, ModalFooter, ModalHeader, Row, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import DateCalendar from '@Components/dateCalendar';
import AttachmentsPanel from '@Components/attachments/AttachmentsPanel';
import ModalView from '@Components/modal';
import Confirmation from '@Containers/ui/confirmationMsg';
import { showDate } from '@Helpers/companyDate';
import { formatNumber } from '@Helpers/Utils';
import { REQUEST_TYPES, STATES, stateColor } from './payPromiseRules';
import { usePayPromise } from './usePayPromise';

const money = (v) => formatNumber(Number(v) || 0);

const Content = ({ setLoading }) => {
  const t = useIntl();
  const h = usePayPromise({ setLoading });
  const tx = (id, values) => t.formatMessage({ id }, values);
  const a = h.actions;
  const p = h.promise;
  const [open, setOpen] = useState({}); // proveedores con el detalle desplegado
  const stateBadge = (state) => <Badge color={stateColor(state)}>{tx(`page.payPromise.state.${state}`)}</Badge>;
  const all = { value: '', label: tx('page.payPromise.filter.all') };
  const stateOpts = [all, ...STATES.map((s) => ({ value: s, label: tx(`page.payPromise.state.${s}`) }))];
  const providerOpts = [{ value: '', label: tx('page.payPromise.filter.allProviders') }, ...h.providers];
  const sg = h.signing;
  const vo = h.voiding;
  const ge = h.generating;

  // ---------- Lista ----------
  if (h.view === 'list') {
    return (
      <Row>
        <Colxx xxs="12">
          <Card className="mb-3"><CardBody>
            <Row className="align-items-end">
              <Colxx xxs="12" md="3"><SearchSelect label="page.payPromise.field.state" name="state" inputValue={h.stateFilter} options={stateOpts} onChange={(ev) => h.changeStateFilter(ev.target.value)} /></Colxx>
              <Colxx xxs="12" md="9" className="text-end mb-3">
                {h.screen.fnCreate && <Button color="primary" onClick={h.openNew}><i className="bi bi-plus-lg" /> {tx('page.payPromise.button.new')}</Button>}
              </Colxx>
            </Row>
            <Table hover responsive size="sm">
              <thead><tr>
                <th>{tx('page.payPromise.table.number')}</th><th>{tx('page.payPromise.table.date')}</th><th>{tx('page.payPromise.table.title')}</th>
                <th className="text-end">{tx('page.payPromise.table.providers')}</th><th className="text-end">{tx('page.payPromise.table.invoices')}</th>
                <th className="text-end">{tx('page.payPromise.table.total')}</th><th>{tx('page.payPromise.table.state')}</th><th />
              </tr></thead>
              <tbody>
                {h.rows.length === 0 && <tr><td colSpan="8" className="text-center text-muted">{tx('page.payPromise.empty')}</td></tr>}
                {h.rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.id}</td><td>{showDate(r.date)}</td><td>{r.title}</td><td className="text-end">{r.providers}</td><td className="text-end">{r.invoices}</td>
                    <td className="text-end">{money(r.total)}</td><td>{stateBadge(r.state)}</td>
                    <td className="text-end"><Button size="sm" color="primary" outline onClick={() => h.openPromise(r.id)}>{tx('page.payPromise.button.open')}</Button></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardBody></Card>
        </Colxx>
        <ModalView {...h.propsToModalViewPdf} />
      </Row>
    );
  }

  // ---------- Editor ----------
  const lineStatus = (l) => {
    if (!l.requestId) return <span className="text-muted">{tx('page.payPromise.line.noRequest')}</span>;
    return <span>{tx('page.payPromise.line.request', { id: l.requestId })} {l.requestPaid && <Badge color="success">{tx('page.payPromise.line.paid')}</Badge>}</span>;
  };
  const savedLines = (promiseId) => (p?.lines || []).filter((l) => l.providerId === promiseId);

  return (
    <Row>
      <Colxx xxs="12">
        <Card className="mb-3"><CardBody>
          <div className="d-flex flex-wrap align-items-center mb-3">
            <h5 className="mb-0 me-3">{p?.id ? tx('page.payPromise.title.number', { id: p.id }) : tx('page.payPromise.title.new')}</h5>
            {p?.id && stateBadge(p.state)}
            {p?.signedBy && <span className="ms-3 small text-muted">{tx('page.payPromise.signedBy', { by: p.signedBy, date: showDate(p.signedDate) })}</span>}
            {p?.state === 'VOIDED' && p.voidReason && <span className="ms-3 small text-danger">{p.voidReason}</span>}
            <div className="ms-auto">
              <Button color="secondary" outline size="sm" onClick={h.backToList}><i className="bi bi-arrow-left" /> {tx('page.payPromise.button.back')}</Button>
            </div>
          </div>
          <Row>
            <Colxx xxs="12" md="3"><DateCalendar label="page.payPromise.field.date" name="date" value={h.header.date} disabled={!h.editable} onChange={(ev) => h.changeHeader('date', ev.target.value)} feedbackText={h.errors.date && tx(h.errors.date)} /></Colxx>
            <Colxx xxs="12" md="4"><InputField label="page.payPromise.field.title" name="title" value={h.header.title} maxLength={100} disabled={!h.editable} onChange={(ev) => h.changeHeader('title', ev.target.value)} feedbackText={h.errors.title && tx(h.errors.title)} /></Colxx>
            <Colxx xxs="12" md="5"><InputField label="page.payPromise.field.notes" name="notes" value={h.header.notes} maxLength={300} disabled={!h.editable} onChange={(ev) => h.changeHeader('notes', ev.target.value)} feedbackText={h.errors.notes && tx(h.errors.notes)} /></Colxx>
          </Row>
          <div className="d-flex flex-wrap gap-2 mt-2">
            {a.edit && (h.screen.fnCreate || h.screen.fnUpdate) && <Button color="primary" onClick={h.save}><i className="bi bi-save" /> {tx('page.payPromise.button.save')}</Button>}
            {a.print && <Button color="secondary" outline onClick={() => h.print('summary')}><i className="bi bi-printer" /> {tx('page.payPromise.button.printSummary')}</Button>}
            {a.print && <Button color="secondary" outline onClick={() => h.print('detail')}><i className="bi bi-printer" /> {tx('page.payPromise.button.printDetail')}</Button>}
            {a.sign && <Button color="success" onClick={h.openSign}><i className="bi bi-pen" /> {tx('page.payPromise.button.sign')}</Button>}
            {a.unsign && <Button color="warning" outline onClick={h.unsign}>{tx('page.payPromise.button.unsign')}</Button>}
            {a.generate && <Button color="primary" onClick={h.openGenerate}><i className="bi bi-file-earmark-text" /> {tx('page.payPromise.button.generate')}</Button>}
            {a.void && <Button color="danger" outline onClick={h.openVoid}>{tx('page.payPromise.button.void')}</Button>}
            {a.remove && <Button color="danger" outline onClick={() => h.setConfirmRemove(true)}><i className="bi bi-trash" /> {tx('page.payPromise.button.delete')}</Button>}
          </div>
          {h.errors.lines && <div className="text-danger mt-2">{tx(h.errors.lines)}</div>}
        </CardBody></Card>

        {h.editable && (
          <Card className="mb-3"><CardBody>
            <h6>{tx('page.payPromise.section.payables')}</h6>
            <Row className="align-items-end">
              <Colxx xxs="12" md="4"><SearchSelect label="page.payPromise.field.provider" name="providerId" inputValue={h.filters.providerId} options={providerOpts} onChange={(ev) => h.changeFilters('providerId', ev.target.value)} /></Colxx>
              <Colxx xxs="12" md="3"><DateCalendar label="page.payPromise.field.dueTo" name="dueTo" value={h.filters.dueTo} onChange={(ev) => h.changeFilters('dueTo', ev.target.value)} /></Colxx>
              <Colxx xxs="12" md="3"><InputField label="page.payPromise.field.search" name="search" value={h.filters.search} onChange={(ev) => h.changeFilters('search', ev.target.value)} /></Colxx>
              <Colxx xxs="12" md="2" className="mb-3"><Button color="primary" outline onClick={h.search}><i className="bi bi-search" /> {tx('page.payPromise.button.search')}</Button></Colxx>
            </Row>
            {h.payables.truncated && <div className="text-warning small mb-2">{tx('page.payPromise.payables.truncated')}</div>}
            <div style={{ maxHeight: 360, overflowY: 'auto' }}>
              <Table size="sm" hover>
                <thead><tr>
                  <th style={{ width: 36 }} /><th>{tx('page.payPromise.table.provider')}</th><th>{tx('page.payPromise.table.invoice')}</th><th>{tx('page.payPromise.table.due')}</th>
                  <th className="text-end">{tx('page.payPromise.table.balance')}</th><th className="text-end">{tx('page.payPromise.table.reserved')}</th><th className="text-end">{tx('page.payPromise.table.available')}</th>
                </tr></thead>
                <tbody>
                  {h.payables.rows.length === 0 && <tr><td colSpan="7" className="text-center text-muted">{tx('page.payPromise.payables.empty')}</td></tr>}
                  {h.payables.rows.map((r) => (
                    <tr key={r.id} className={h.selected[r.id] ? 'table-active' : ''}>
                      <td><Input type="checkbox" checked={Boolean(h.selected[r.id])} onChange={() => h.toggle(r)} /></td>
                      <td>{r.providerName}</td><td>{r.documentCode}</td><td>{showDate(r.dueDate)}</td>
                      <td className="text-end">{money(r.balance)}</td><td className="text-end">{money(r.reserved)}</td><td className="text-end">{money(r.available)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </CardBody></Card>
        )}

        <Card className="mb-3"><CardBody>
          <div className="d-flex align-items-center mb-2">
            <h6 className="mb-0">{tx('page.payPromise.section.summary')}</h6>
            <div className="ms-auto fw-bold">{tx('page.payPromise.total')}: {money(h.editable ? h.total : p?.total)}</div>
          </div>
          <Table size="sm">
            <thead><tr><th style={{ width: 30 }} /><th>{tx('page.payPromise.table.provider')}</th><th className="text-end">{tx('page.payPromise.table.invoices')}</th><th className="text-end">{tx('page.payPromise.table.toPay')}</th><th /></tr></thead>
            <tbody>
              {h.groups.length === 0 && <tr><td colSpan="5" className="text-center text-muted">{tx('page.payPromise.summary.empty')}</td></tr>}
              {h.groups.map((g) => (
                <Fragment key={g.providerId}>
                  <tr>
                    <td><Button size="sm" color="link" className="p-0" onClick={() => setOpen((prev) => ({ ...prev, [g.providerId]: !prev[g.providerId] }))}><i className={`bi ${open[g.providerId] ? 'bi-chevron-down' : 'bi-chevron-right'}`} /></Button></td>
                    <td>{g.providerName}</td><td className="text-end">{g.count}</td><td className="text-end fw-bold">{money(g.total)}</td><td />
                  </tr>
                  {open[g.providerId] && (
                    <tr><td /><td colSpan="4">
                      <Table size="sm" className="mb-2">
                        <thead><tr><th>{tx('page.payPromise.table.invoice')}</th><th>{tx('page.payPromise.table.due')}</th><th className="text-end">{tx('page.payPromise.table.balance')}</th><th className="text-end" style={{ width: 150 }}>{tx('page.payPromise.table.toPay')}</th><th>{tx('page.payPromise.table.request')}</th></tr></thead>
                        <tbody>
                          {g.lines.map((l) => {
                            const saved = savedLines(g.providerId).find((x) => x.cxpId === l.cxpId);
                            return (
                              <tr key={l.cxpId}>
                                <td>{l.documentCode}</td><td>{showDate(l.dueDate)}</td><td className="text-end">{money(l.balance)}</td>
                                <td className="text-end">
                                  {h.editable
                                    ? <div className="d-flex"><Input bsSize="sm" className="text-end" value={l.amount} onChange={(ev) => h.changeAmount(l.cxpId, ev.target.value)} /><Button size="sm" color="link" className="text-danger" onClick={() => h.removeSelected(l.cxpId)}><i className="bi bi-x-lg" /></Button></div>
                                    : money(l.amount)}
                                </td>
                                <td>{saved ? lineStatus(saved) : ''}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </Table>
                    </td></tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </Table>
        </CardBody></Card>

        {p?.id && (
          <Row>
            <Colxx xxs="12" md="7">
              <Card className="mb-3"><CardBody>
                <h6>{tx('page.payPromise.section.attachments')}</h6>
                <AttachmentsPanel documentType="PAY_PROMISE" documentId={p.id} canUpload={Boolean(h.screen.fnUpdate)} canDelete={Boolean(h.screen.fnDelete)} />
              </CardBody></Card>
            </Colxx>
            <Colxx xxs="12" md="5">
              <Card className="mb-3"><CardBody>
                <h6>{tx('page.payPromise.section.history')}</h6>
                <ul className="list-unstyled small mb-0">
                  {(p.events || []).map((ev) => <li key={ev.id}><strong>{tx(`page.payPromise.event.${ev.event}`)}</strong> {ev.detail} <span className="text-muted">· {ev.userName} · {showDate(ev.date)}</span></li>)}
                </ul>
              </CardBody></Card>
            </Colxx>
          </Row>
        )}
      </Colxx>

      {sg && (
        <Modal isOpen toggle={() => h.setSigning(null)}>
          <ModalHeader>{tx('page.payPromise.title.sign')}</ModalHeader>
          <ModalBody>
            <p className="small text-muted">{tx('page.payPromise.sign.help')}</p>
            <Row>
              <Colxx xxs="12" md="7"><InputField label="page.payPromise.field.signedBy" name="signedBy" value={sg.form.signedBy} maxLength={80} onChange={(ev) => h.changeSign('signedBy', ev.target.value)} feedbackText={sg.errors.signedBy && tx(sg.errors.signedBy)} /></Colxx>
              <Colxx xxs="12" md="5"><DateCalendar label="page.payPromise.field.signedDate" name="signedDate" value={sg.form.signedDate} onChange={(ev) => h.changeSign('signedDate', ev.target.value)} feedbackText={sg.errors.signedDate && tx(sg.errors.signedDate)} /></Colxx>
            </Row>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" outline onClick={() => h.setSigning(null)}>{tx('page.payPromise.button.cancel')}</Button>
            <Button color="success" onClick={h.saveSign}>{tx('page.payPromise.button.signConfirm')}</Button>
          </ModalFooter>
        </Modal>
      )}

      {vo && (
        <Modal isOpen toggle={() => h.setVoiding(null)}>
          <ModalHeader>{tx('page.payPromise.title.void')}</ModalHeader>
          <ModalBody>
            <InputField label="page.payPromise.field.reason" name="reason" value={vo.form.reason} maxLength={200} onChange={(ev) => h.changeVoid(ev.target.value)} feedbackText={vo.errors.reason && tx(vo.errors.reason)} />
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" outline onClick={() => h.setVoiding(null)}>{tx('page.payPromise.button.cancel')}</Button>
            <Button color="danger" onClick={h.saveVoid}>{tx('page.payPromise.button.voidConfirm')}</Button>
          </ModalFooter>
        </Modal>
      )}

      {ge && (
        <Modal isOpen toggle={h.closeGenerate} size="lg">
          <ModalHeader>{tx('page.payPromise.title.generate')}</ModalHeader>
          <ModalBody>
            {!ge.result && (
              <>
                <p className="small text-muted">{tx('page.payPromise.generate.help')}</p>
                <Row>
                  <Colxx xxs="12" md="4"><SearchSelect label="page.payPromise.field.scope" name="scope" inputValue={ge.form.scope} options={[{ value: 'ALL', label: tx('page.payPromise.scope.all') }, { value: 'PROVIDER', label: tx('page.payPromise.scope.provider') }]} onChange={(ev) => h.changeGenerate('scope', ev.target.value)} /></Colxx>
                  {ge.form.scope === 'PROVIDER' && <Colxx xxs="12" md="4"><SearchSelect label="page.payPromise.field.provider" name="providerId" inputValue={ge.form.providerId} options={ge.providers.map((x) => ({ value: x.providerId, label: x.providerName }))} onChange={(ev) => h.changeGenerate('providerId', ev.target.value)} feedbackText={ge.errors.providerId && tx(ge.errors.providerId)} /></Colxx>}
                  <Colxx xxs="12" md="4"><SearchSelect label="page.payPromise.field.type" name="typeId" inputValue={ge.form.typeId} options={[{ value: String(REQUEST_TYPES.CHECK), label: tx('page.payPromise.type.check') }, { value: String(REQUEST_TYPES.TRANSFER), label: tx('page.payPromise.type.transfer') }]} onChange={(ev) => h.changeGenerate('typeId', ev.target.value)} feedbackText={ge.errors.typeId && tx(ge.errors.typeId)} /></Colxx>
                </Row>
                {Number(ge.form.typeId) === REQUEST_TYPES.TRANSFER && (
                  <>
                    <h6 className="mt-2">{tx('page.payPromise.generate.accounts')}</h6>
                    {ge.errors.bankAccounts && <div className="text-danger small mb-1">{tx(ge.errors.bankAccounts)}</div>}
                    <Table size="sm">
                      <tbody>
                        {ge.providers.filter((x) => ge.form.scope === 'ALL' || x.providerId === Number(ge.form.providerId)).map((x) => (
                          <tr key={x.providerId}>
                            <td>{x.providerName}</td>
                            <td style={{ width: '55%' }}>
                              {!x.loaded && <span className="text-muted">{tx('page.payPromise.generate.loading')}</span>}
                              {x.loaded && x.accounts.length === 0 && <span className="text-danger">{tx('page.payPromise.generate.noAccount')}</span>}
                              {x.loaded && x.accounts.length === 1 && <span>{x.accounts[0].bankName} · {x.accounts[0].bankAccount}</span>}
                              {x.loaded && x.accounts.length > 1 && (
                                <Input type="select" bsSize="sm" value={ge.form.bankAccounts[x.providerId] || ''} onChange={(ev) => h.chooseAccount(x.providerId, ev.target.value)}>
                                  <option value="">{tx('page.payPromise.generate.chooseAccount')}</option>
                                  {x.accounts.map((acc) => <option key={acc.id} value={acc.id}>{acc.bankName} · {acc.bankAccount} · {acc.accountType}</option>)}
                                </Input>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </>
                )}
              </>
            )}
            {ge.result && (
              <>
                {ge.result.created.length > 0 && <div className="mb-3"><h6 className="text-success">{tx('page.payPromise.result.created')}</h6><ul>{ge.result.created.map((c) => <li key={c.requestId}>{tx('page.payPromise.result.line', { id: c.requestId, provider: c.providerName, invoices: c.invoices, total: money(c.total) })}</li>)}</ul></div>}
                {ge.result.failed.length > 0 && <div><h6 className="text-danger">{tx('page.payPromise.result.failed')}</h6><ul>{ge.result.failed.map((f) => <li key={f.providerId}><strong>{f.providerName}</strong>: {f.reason}</li>)}</ul></div>}
              </>
            )}
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" outline onClick={h.closeGenerate}>{tx(ge.result ? 'page.payPromise.button.close' : 'page.payPromise.button.cancel')}</Button>
            {!ge.result && <Button color="primary" onClick={h.runGenerate}>{tx('page.payPromise.button.generateConfirm')}</Button>}
          </ModalFooter>
        </Modal>
      )}

      <ModalView {...h.propsToModalViewPdf} />
      <Confirmation open={h.confirmRemove} setOpen={h.setConfirmRemove} textLegend={p ? `${tx('page.payPromise.title.number', { id: p.id })}` : ''} fnOnOk={h.remove} />
    </Row>
  );
};

export default Content;
