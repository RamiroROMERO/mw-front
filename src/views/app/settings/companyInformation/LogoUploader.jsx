import { useRef, useState } from 'react';
import { Button } from 'reactstrap';
import { useIntl } from 'react-intl';
import { request } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import { LOGO_ACCEPT, logoUrl, patchStoredCompany, validateLogoFile } from './logoRules';

// Logo de la empresa: vista previa, cambiar (PNG o JPG, máx. 2 MB) y quitar. Sube y quita de inmediato (no espera a "Guardar").
const LogoUploader = ({ companyId, logoWeb, onChanged }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState('');
  const url = logoUrl(logoWeb, version || logoWeb);

  const done = (name) => {
    patchStoredCompany(localStorage, name);
    setVersion(String(Date.now()));
    onChanged(name);
    setBusy(false);
  };

  const onPick = () => {
    if (!companyId) {
      createNotification('warning', 'msg.required.select.companyId', 'alert.warning.title');
      return;
    }
    inputRef.current?.click();
  };

  const onFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    const error = validateLogoFile(file);
    if (error) {
      createNotification('warning', error, 'alert.warning.title');
      return;
    }
    setBusy(true);
    request.uploadFile(`admin/companies/${companyId}/logo`, {}, file, (resp) => done(resp?.data?.logoWeb || ''), () => setBusy(false), true, 'PUT');
  };

  const onRemove = () => {
    setBusy(true);
    request.PUT(`admin/companies/${companyId}/logo/clear`, {}, (resp) => done(resp?.data?.logoWeb || ''), () => setBusy(false));
  };

  return (
    <div className="mb-3">
      <label className="form-label">{t("page.companyInformation.logo.label")}</label>
      <div className="d-flex align-items-center gap-3">
        <div className="border rounded d-flex align-items-center justify-content-center" style={{ width: 160, height: 80 }}>
          {url
            ? <img src={url} alt="Logo" style={{ maxWidth: '100%', maxHeight: '100%' }} />
            : <small className="text-muted">{t("page.companyInformation.logo.none")}</small>}
        </div>
        <div>
          <input ref={inputRef} type="file" accept={LOGO_ACCEPT} className="d-none" onChange={onFile} />
          <Button color="primary" size="sm" outline disabled={busy} onClick={onPick}>
            {t("page.companyInformation.logo.change")}
          </Button>{' '}
          {!!logoWeb && (
            <Button color="danger" size="sm" outline disabled={busy} onClick={onRemove}>
              {t("page.companyInformation.logo.remove")}
            </Button>
          )}
          <div><small className="text-muted">{t("page.companyInformation.logo.hint")}</small></div>
        </div>
      </div>
    </div>
  );
};

export default LogoUploader;
