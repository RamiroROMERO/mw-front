import { Badge, Button, Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import Modal from '@Components/modal';
import DateCalendar from '@Components/dateCalendar';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { SimpleSelect } from '@Components/simpleSelect';
import { formatNumber } from '@Helpers/Utils';
import { companyDateCode, formatCompanyDate } from '@Helpers/companyDate';
import { REPORT_TYPES, isDateColumn, isOverrun, isPhaseColumn, phaseBadgeColor } from './projectReportRules';
import { useProjectReports } from './useProjectReports';

// Reportes de Proyectos: Estado del Proyecto (presupuesto, comprometido, ejecutado y disponible por rubro), Movimientos y Listado. Un disponible negativo es sobregiro: solo se resalta.
const ProjectReports = ({ setLoading }) => {
  const { formState, onInputChange, onTypeChange, errors, def, projects, report, fnSearch, fnPdf, fnExcel, propsToModalViewPdf, t } = useProjectReports({ setLoading });
  const { typeId, projectId, dateStart, dateEnd } = formState;

  const cell = (col, row) => {
    const value = row[col.field];
    if (isDateColumn(col)) return formatCompanyDate(value, companyDateCode());
    if (isPhaseColumn(col) && phaseBadgeColor(value)) return <Badge color={phaseBadgeColor(value)} pill>{value}</Badge>;
    if (!col.number) return value;
    return <span className={col.signed && isOverrun(value) ? 'text-danger fw-bold' : ''}>{formatNumber(Number(value) || 0, '')}</span>;
  };

  return (
    <>
      <Row>
        <Colxx xxs="12" className="mb-3">
          <Card>
            <CardBody>
              <Row>
                <Colxx xxs="12" md="3">
                  <SimpleSelect name="typeId" label="page.projectReports.input.type" value={typeId} onChange={onTypeChange}
                    options={REPORT_TYPES.map((r) => ({ id: r.id, name: t(r.label) }))} />
                </Colxx>
                {def.needsProject && (
                  <Colxx xxs="12" md="4">
                    <SearchSelect label="page.projectReports.input.project" name="projectId" inputValue={Number(projectId) || 0} options={projects} onChange={onInputChange}
                      invalid={!!errors.projectId} feedbackText={errors.projectId} />
                  </Colxx>
                )}
                {def.cutoff && (
                  <Colxx xxs="12" xs="6" md="2">
                    <DateCalendar name="dateEnd" label="page.projectReports.input.cutoff" value={dateEnd} onChange={onInputChange} feedbackText={errors.dateEnd} />
                  </Colxx>
                )}
                {def.dates && (
                  <>
                    <Colxx xxs="12" xs="6" md="2">
                      <DateCalendar name="dateStart" label="page.projectReports.input.dateStart" value={dateStart} onChange={onInputChange} feedbackText={errors.dateStart} />
                    </Colxx>
                    <Colxx xxs="12" xs="6" md="2">
                      <DateCalendar name="dateEnd" label="page.projectReports.input.dateEnd" value={dateEnd} onChange={onInputChange} feedbackText={errors.dateEnd} />
                    </Colxx>
                  </>
                )}
              </Row>
              <Row>
                <Colxx xxs="12" className="div-action-button-container">
                  <Button color="primary" onClick={fnSearch}><i className="bi bi-search" /> {t('button.search')}</Button>
                  <Button color="secondary" onClick={fnExcel}><i className="bi bi-file-earmark-excel" /> {t('button.exportXls')}</Button>
                  <Button color="secondary" onClick={fnPdf}><i className="iconsminds-printer" /> {t('button.print')}</Button>
                </Colxx>
              </Row>
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              {report.rows.length === 0 ? <div className="alert alert-info mb-0">{t('page.projectReports.msg.noData')}</div> : (
                <div className="table-responsive">
                  <table className="table table-bordered table-sm">
                    <thead>
                      <tr>{def.columns.map((c) => <th key={c.field} className={c.number ? 'text-end' : ''}>{t(c.label)}</th>)}</tr>
                    </thead>
                    <tbody>
                      {report.rows.map((row, i) => (
                        <tr key={i}>{def.columns.map((c) => <td key={c.field} className={c.number ? 'text-end' : ''}>{cell(c, row)}</td>)}</tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="fw-bold">
                        {def.columns.map((c, i) => (
                          <td key={c.field} className={c.number ? 'text-end' : ''}>
                            {i === 0 ? t('page.projectReports.col.totalRow') : c.number && report.totals[c.field] !== undefined ? cell(c, report.totals) : ''}
                          </td>
                        ))}
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalViewPdf} />
    </>
  );
};

export default ProjectReports;
