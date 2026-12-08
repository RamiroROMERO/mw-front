import { Badge, Table } from 'reactstrap';
import { useIntl } from 'react-intl';
import { formatNumber } from '@Helpers/Utils';
import { rubroRowState, rubroTotals } from './wipRules';

const money = (value) => formatNumber(value, '', 2);

// Desglose informativo por rubro de cada proyecto (SPEC v2-188-sr). No cambia la partida: el avance del proyecto sigue siendo su costo total contra su presupuesto total.
// IntlMessages es un hook: un solo useIntl arriba, porque hay filas condicionales.
const RubroBreakdown = ({ projects }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });

  return (
    <>
      {projects.map((project) => {
        const totals = rubroTotals(project.rubros);
        return (
          <div key={project.projectId} className="mb-4">
            <h6 className="mb-2">{project.name}</h6>
            <Table size="sm" responsive className="mb-0">
              <thead>
                <tr>
                  <th>{t('page.projectWip.rubro.column.rubro')}</th>
                  <th className="text-end">{t('page.projectWip.rubro.column.budget')}</th>
                  <th className="text-end">{t('page.projectWip.rubro.column.cost')}</th>
                  <th className="text-end">{t('page.projectWip.rubro.column.percent')}</th>
                  <th className="text-end">{t('page.projectWip.rubro.column.available')}</th>
                </tr>
              </thead>
              <tbody>
                {project.rubros.map((rubro) => {
                  const state = rubroRowState(rubro);
                  return (
                    <tr key={`${project.projectId}-${rubro.rubroId}`} className={state === 'noRubro' || state === 'noBudget' ? 'fst-italic' : ''}>
                      <td>
                        {state === 'noRubro' ? t('page.projectWip.rubro.noRubro') : rubro.name}
                        {state === 'noBudget' && <Badge color="warning" pill className="ms-2">{t('page.projectWip.rubro.noBudget')}</Badge>}
                      </td>
                      <td className="text-end">{money(rubro.budget)}</td>
                      <td className="text-end">{money(rubro.cost)}</td>
                      <td className={`text-end ${state === 'over' ? 'text-danger fw-bold' : ''}`}>{state === 'ok' || state === 'over' ? `${formatNumber(rubro.percent, '', 2)} %` : '-'}</td>
                      <td className={`text-end ${Number(rubro.available) < 0 ? 'text-danger' : ''}`}>{money(rubro.available)}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="fw-bold">
                  <td>{t('page.projectWip.rubro.total')}</td>
                  <td className="text-end">{money(totals.budget)}</td>
                  <td className="text-end">{money(totals.cost)}</td>
                  <td />
                  <td className={`text-end ${totals.available < 0 ? 'text-danger' : ''}`}>{money(totals.available)}</td>
                </tr>
              </tfoot>
            </Table>
          </div>
        );
      })}
    </>
  );
};

export default RubroBreakdown;
