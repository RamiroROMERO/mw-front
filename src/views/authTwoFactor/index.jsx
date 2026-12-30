import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button, Card, Row } from 'reactstrap';
import QRCode from 'qrcode';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import notification from '@Containers/ui/Notifications';
import { request, endSession, notifyError } from '@Helpers/core';
import { adminRoot } from '@Constants/defaultValues';
import IntlMessages from '@Helpers/IntlMessages';
import useIdleLogout from '../../hooks/useIdleLogout';

const HOME = adminRoot || '/'; // `adminRoot` es '': navigate('') no se mueve de la pantalla

// Verificación en dos pasos del propio usuario. Para los administradores es obligatoria: hasta activarla el back no deja usar nada más.
const TwoFactor = () => {
  useIdleLogout(); // fuera de AppLayout: sin esto la sesión quedaba abierta sin límite
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('mw_current_user'));
  const [status, setStatus] = useState(null);
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [enrollment, setEnrollment] = useState(null); // { secret, image }
  const [recoveryCodes, setRecoveryCodes] = useState(null); // solo mientras se muestran
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.body.classList.add('background', 'no-footer');
    if (user) request.GET('admin/twoFactor/status', (resp) => setStatus(resp.data), (err) => notifyError(err, 'msg.update.record.error'));
    return () => document.body.classList.remove('background', 'no-footer');
  }, []);

  if (!user) return <Navigate to='/login' />;

  const send = (path, body, done) => {
    setSaving(true);
    request.POST(`admin/twoFactor/${path}`, body, (resp) => {
      setSaving(false);
      setCode('');
      done(resp.data);
    }, (err) => {
      setSaving(false);
      notifyError(err, 'msg.update.record.error');
    }, false);
  };

  const onStart = (event) => {
    event.preventDefault();
    if (!password) return;
    send('setup', { password }, async ({ secret, url }) => {
      setPassword('');
      setEnrollment({ secret, image: await QRCode.toDataURL(url, { margin: 1, width: 220 }) });
    });
  };

  const onEnable = (event) => {
    event.preventDefault();
    if (!code.trim()) return;
    send('enable', { code }, (data) => {
      localStorage.setItem('mw_current_user', JSON.stringify({ ...user, mustEnrollTwoFactor: false }));
      setRecoveryCodes(data.recoveryCodes);
    });
  };

  const onDisable = (event) => {
    event.preventDefault();
    if (!code.trim()) return;
    send('disable', { code }, () => {
      notification('success', 'msg.twoFactor.disabled', 'alert.success.title');
      navigate(HOME);
    });
  };

  const onCopy = () => {
    navigator.clipboard.writeText(recoveryCodes.join('\n'))
      .then(() => notification('success', 'msg.twoFactor.copied', 'alert.success.title'));
  };

  const codeField = <InputField value={code} name="code" onChange={({ target }) => setCode(target.value)} label="page.twoFactor.input.code" autoComplete="one-time-code" />;
  const mustEnroll = !!user.mustEnrollTwoFactor;
  const back = <Button color="light" type="button" onClick={mustEnroll ? endSession : () => navigate(HOME)}><IntlMessages id={mustEnroll ? 'page.changePassword.exit' : 'button.back'} /></Button>;

  let body = null;
  if (recoveryCodes) {
    body = (
      <>
        <p className="text-center"><IntlMessages id="page.twoFactor.recovery.hint" /></p>
        <pre className="text-center h5">{recoveryCodes.join('\n')}</pre>
        <div className="d-flex justify-content-between">
          <Button color="light" type="button" onClick={onCopy}><IntlMessages id="page.twoFactor.button.copy" /></Button>
          <Button color="primary" type="button" onClick={() => navigate(HOME)}><IntlMessages id="page.twoFactor.button.continue" /></Button>
        </div>
      </>
    );
  } else if (status?.enabled) {
    body = (
      <form onSubmit={onDisable}>
        <p className="text-center"><IntlMessages id={status.required ? 'page.twoFactor.enabled.required' : 'page.twoFactor.enabled.optional'} /></p>
        {!status.required && codeField}
        <div className="d-flex justify-content-between">
          {back}
          {!status.required && <Button color="danger" type="submit" disabled={saving}><IntlMessages id="page.twoFactor.button.disable" /></Button>}
        </div>
      </form>
    );
  } else if (enrollment) {
    body = (
      <form onSubmit={onEnable}>
        <p className="text-center"><IntlMessages id="page.twoFactor.scan.hint" /></p>
        <div className="text-center mb-2"><img src={enrollment.image} alt="QR" width="220" height="220" /></div>
        <p className="text-center"><IntlMessages id="page.twoFactor.scan.manual" /><br /><code>{enrollment.secret.match(/.{1,4}/g).join(' ')}</code></p>
        {codeField}
        <div className="d-flex justify-content-between">
          {back}
          <Button color="primary" type="submit" disabled={saving}><IntlMessages id="page.twoFactor.button.enable" /></Button>
        </div>
      </form>
    );
  } else if (status) {
    body = (
      <form onSubmit={onStart}>
        <p className="text-center"><IntlMessages id={status.required ? 'page.twoFactor.start.required' : 'page.twoFactor.start.optional'} /></p>
        <InputField value={password} name="password" type="password" onChange={({ target }) => setPassword(target.value)} label="user.password" />
        <div className="d-flex justify-content-between">
          {back}
          <Button color="primary" type="submit" disabled={saving}><IntlMessages id="page.twoFactor.button.start" /></Button>
        </div>
      </form>
    );
  }

  return (
    <>
      <div className="fixed-background" />
      <main>
        <div className="container">
          <Row className="h-100">
            <Colxx xxs="12" md="8" lg="6" className="mx-auto my-auto">
              <Card className="p-4">
                <h2 className="mb-2 text-center"><IntlMessages id="page.twoFactor.title" /></h2>
                {body}
              </Card>
            </Colxx>
          </Row>
        </div>
      </main>
    </>
  );
};

export default TwoFactor;
