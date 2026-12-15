/* eslint-disable react/no-array-index-key */
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { NavLink } from 'react-router-dom';
import { Breadcrumb, BreadcrumbItem, Row } from 'reactstrap';
import IntlMessages from '@Helpers/IntlMessages';
import { adminRoot } from '@Constants/defaultValues';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import { logoUrl } from '@Views/app/settings/companyInformation/logoRules';

const getMenuTitle = (sub) => {
  if (`/${sub}` === adminRoot) return <IntlMessages id="menu.home" />;
  return <IntlMessages id={`menu.${sub}`} />;
};

const getUrl = (path, sub) => {
  return path.split(sub)[0] + sub;
};

const BreadcrumbContainer = () => {
  const { screenTitle, breadCrumbPath: path } = useSelector(state => state.generalData);
  const [companyLogo, setCompanyLogo] = useState("");

  // El logo que se sube en Información de la Empresa (`logo_web`) manda; si no hay, el `logo2` heredado de la carpeta pública del front.
  useEffect(() => {
    const readLogo = () => {
      let companyData = null;
      try { companyData = JSON.parse(localStorage.getItem('mw_current_company')); } catch { companyData = null; }
      if (companyData?.logo_web) {
        setCompanyLogo(logoUrl(companyData.logo_web, String(companyData.logo_web)));
      } else if (companyData?.logo2) {
        const nameLogo = companyData.logo2.split('/').pop();
        setCompanyLogo(nameLogo ? `/assets/logos/${nameLogo}` : "");
      } else {
        setCompanyLogo("");
      }
    };
    readLogo();
    window.addEventListener('mw-company-updated', readLogo);
    return () => window.removeEventListener('mw-company-updated', readLogo);
  }, []);

  return (
    <>
      <Row className='row justify-content-between'>
        <Colxx xs={12} sm={8} md={9}>
          {screenTitle && (
            <h2 style={{ display: 'inline-block' }}>
              <IntlMessages id={screenTitle} />
            </h2>
          )}
          <BreadcrumbItems path={path} />
        </Colxx>
        <Colxx sm={4} md={3} className="d-none d-sm-block text-end">
          {companyLogo !== "" && <img className='breadcrumb-logo' src={companyLogo} alt="Logo" />}
        </Colxx>
      </Row>
      <Separator className="mb-4" />
    </>
  );
};

const BreadcrumbItems = ({ path }) => {
  path = path.substr(1);
  let paths = path.split('/');
  if (paths[paths.length - 1].indexOf(':') > -1) {
    paths = paths.filter((x) => x.indexOf(':') === -1);
  }
  return (
    <>
      <Breadcrumb className="pt-0 breadcrumb-container d-none d-sm-block">
        {paths.map((sub, index) => {
          return (
            <BreadcrumbItem key={index} active={paths.length === index + 1}>
              {paths.length !== index + 1 ? (
                <NavLink to={`/${getUrl(path, sub, index)}`}>
                  {getMenuTitle(sub)}
                </NavLink>
              ) : (
                getMenuTitle(sub)
              )}
            </BreadcrumbItem>
          );
        })}
      </Breadcrumb>
    </>
  );
};

export default BreadcrumbContainer;
