import { useState } from 'react';
import { Button, ModalBody, ModalFooter, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import DateCalendar from '@Components/dateCalendar';
import ReactTable from '@Components/reactTable';
import { useTableConfig } from '@Hooks';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { IntlMessages, formatNumber } from '@Helpers/Utils';
import createNotification from '@Containers/ui/Notifications';
import { currentMonthRange, validateQuery } from '../../process/diaryBook/diaryBookRules';
import { useIntl } from 'react-intl';

const BASE = 'accounting/settings/costCenters/missing';
const LIMIT = 500;

// Control de partidas SIN centro de costo (SPEC ERP-CRM-14, entrega E): líneas de Ingresos, Costos y Gastos a las que les falta el centro de alguna dimensión activa.
// Informe de solo lectura: muestra hasta 500 líneas (el Excel lleva todas, con tope de 20,000). Un rango inválido se marca y NO llama al back.
const ModalMissingCenters = ({ data, setOpen }) => {
  const intl = useIntl();
  const { setLoading } = data;
  const [range, setRange] = useState(currentMonthRange());
  const [result, setResult] = useState(null);
  const onChange = (e) => setRange((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const validate = () => {
    const errors = validateQuery(range);
    if (Object.keys(errors).length > 0) {
      createNotification('warning', Object.values(errors)[0], 'alert.warning.title');
      return false;
    }
    return true;
  };
  const query = { startDate: range.dateStart, endDate: range.dateEnd };

  const fnSearch = () => {
    if (!validate()) return;
    setLoading(true);
    request.GET(buildUrl(BASE, { ...query, limit: LIMIT }), (resp) => {
      setResult(resp.data);
      setLoading(false);
    }, (err) => { notifyError(err, 'costCenter.missing.error'); setLoading(false); });
  };

  const fnExport = () => {
    if (!validate()) return;
    setLoading(true);
    request.GETPdf(`${BASE}/export`, query, 'PartidasSinCentroDeCosto.xlsx', () => setLoading(false), 'GET', () => { notifyError({}, 'costCenter.missing.error'); setLoading(false); });
  };

  const { tableInfo } = useTableConfig({
    title: IntlMessages('costCenter.missing.title'),
    columns: [
      { text: IntlMessages('costCenter.missing.col.pda'), dataField: 'numberPDA', headerStyle: { width: '10%' } },
      { text: IntlMessages('costCenter.missing.col.date'), dataField: 'date', headerStyle: { width: '12%' } },
      { text: IntlMessages('costCenter.missing.col.account'), dataField: 'accountNumber', headerStyle: { width: '16%' } },
      { text: IntlMessages('costCenter.missing.col.description'), dataField: 'description', headerStyle: { width: '34%' } },
      { text: IntlMessages('costCenter.missing.col.debit'), dataField: 'debit', headerStyle: { width: '14%' }, cell: ({ row }) => formatNumber(row.original.debit) },
      { text: IntlMessages('costCenter.missing.col.credit'), dataField: 'credit', headerStyle: { width: '14%' }, cell: ({ row }) => formatNumber(row.original.credit) }
    ],
    data: result ? result.rows : [],
    options: { enabledRowSelection: false }
  });

  return (
    <>
      <ModalBody>
        <Row>
          <Colxx xxs="12" md="4"><DateCalendar name="dateStart" label="select.dateStart" value={range.dateStart} onChange={onChange} /></Colxx>
          <Colxx xxs="12" md="4"><DateCalendar name="dateEnd" label="select.dateEnd" value={range.dateEnd} onChange={onChange} /></Colxx>
          <Colxx xxs="12" md="4" className="div-action-button-container align-items-end">
            <Button color="secondary" onClick={fnExport}><i className="bi bi-file-earmark-excel" /> {IntlMessages('button.exportXls')}</Button>
            <Button color="primary" onClick={fnSearch}><i className="bi bi-search" /> {IntlMessages('button.search')}</Button>
          </Colxx>
        </Row>
        {result && (
          <>
            <p className="mt-3 mb-2">
              {intl.formatMessage({ id: 'costCenter.missing.summary' })}: <b>{result.totals.count}</b> · {intl.formatMessage({ id: 'costCenter.missing.col.debit' })} <b>{formatNumber(result.totals.debit)}</b> · {intl.formatMessage({ id: 'costCenter.missing.col.credit' })} <b>{formatNumber(result.totals.credit)}</b>
              {result.totals.count > result.rows.length ? ` · ${intl.formatMessage({ id: 'costCenter.missing.showing' })} ${result.rows.length}` : ''}
            </p>
            <Row><Colxx xxs="12"><ReactTable {...tableInfo} /></Colxx></Row>
          </>
        )}
      </ModalBody>
      <ModalFooter>
        <Button color="danger" onClick={() => setOpen(false)}><i className="bi bi-box-arrow-right" /> {IntlMessages('button.exit')}</Button>
      </ModalFooter>
    </>
  );
};

export default ModalMissingCenters;
