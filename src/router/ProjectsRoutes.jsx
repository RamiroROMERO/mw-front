import React from "react";
import { Route, Routes } from "react-router-dom"
const Projects = React.lazy(() => import('@Views/app/projects/process/projects'));
const Estimates = React.lazy(() => import('@Views/app/projects/process/projectEstimates'));
const ProjectWip = React.lazy(() => import('@Views/app/projects/process/projectWip'));
const Rubros = React.lazy(() => import('@Views/app/projects/settings/rubros'));
const ProjectReports = React.lazy(() => import('@Views/app/projects/reports/projectReports'));
const PageNotFound = React.lazy(() => import("@Views/pageNotFound"));

// Menú Proyectos (SPEC v2-177-sr): solo existe si la empresa lo habilita (mw_setting.projects_menu).
const ProjectsRoutes = (props) => {
  const { setLoading } = props
  return <Routes>
    <Route
      path="/process/projects"
      element={<Projects setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      path="/process/projectEstimates"
      element={<Estimates setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      path="/process/projectWip"
      element={<ProjectWip setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      path="/settings/projectRubros"
      element={<Rubros setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      path="/reports/projectReports"
      element={<ProjectReports setLoading={setLoading} {...props} match={{ isExact: true, params: {} }} />} />
    <Route
      path={`/*`} element={<PageNotFound />} />
  </Routes >
}

export default ProjectsRoutes;
