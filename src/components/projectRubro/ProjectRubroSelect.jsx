import { useEffect, useState } from 'react';
import { request } from '@Helpers/core';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { RUBROS_SL_PATH, rubroOptions } from './projectRubroRules';

// Selector de Rubro (SPEC v2-177-sr parte D): solo se muestra cuando el documento tiene proyecto. El catálogo se pide una vez al aparecer.
const ProjectRubroSelect = ({ workOrderId, rubroId, onChange, isDisabled = false, label = 'page.accProjects.select.rubro' }) => {
  const [options, setOptions] = useState([]);
  const hasProject = Number(workOrderId) > 0;

  useEffect(() => {
    if (!hasProject || options.length > 0) return;
    request.GET(RUBROS_SL_PATH, (resp) => setOptions(rubroOptions(resp.data)), () => { });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasProject]);

  if (!hasProject) return null;
  return <SearchSelect label={label} name="rubroId" inputValue={Number(rubroId) || 0} options={options} onChange={onChange} isDisabled={isDisabled} />;
};

export default ProjectRubroSelect;
