import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Button, Card, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import notification from '@Containers/ui/Notifications';
import { request, endSession, notifyError } from '@Helpers/core';
import { isStrongLength } from '@Helpers/sessionRules';
import IntlMessages from '@Helpers/IntlMessages';
import useIdleLogout from '../../hooks/useIdleLogout';

const EMPTY = { currentPassword: '', newPassword: '', validNewPassword: '' };

// Cambio obligatorio de contraseña: hasta hacerlo, el back no deja usar nada más.
const ChangePassword = () => {
  useIdleLogout(); // fuera de AppLayout: sin esto la sesión quedaba abierta sin límite
  const user = JSON.parse(localStorage.getItem('mw_current_user'));
  const [form, setForm] = useState(EMPTY);
  const [sent, setSent] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.body.classList.add('background', 'no-footer');
    return () => document.body.classList.remove('background', 'no-footer');
  }, []);

  if (!user) return <Navigate to='/login' />;

  const onChange = ({ target }) => setForm((prev) => ({ ...prev, [target.name]: target.value }));

  const onSubmit = (event) => {
    event.preventDefault();
    setSent(true);
    if (!form.currentPassword || !isStrongLength(form.newPassword)) return;
    if (form.newPassword !== form.validNewPassword) {
      notification('warning', 'msg.required.input.validPasswords', 'alert.warning.title');
      return;
    }
    setSaving(true);
    request.PUT(`admin/users/changePassword/${user.id}`, { ...form }, () => {
      notification('success', 'msg.password.changed', 'alert.success.title');
      endSession();
    }, (err) => {
      // El aviso de éxito es propio (false apaga los automáticos), así que el de error se muestra aquí.
      setSaving(false);
      notifyError(err, 'msg.update.record.error');
    }, false);
  };

  const field = (name, label, error) => (
    <InputField
      value={form[name]}
      name={name}
      onChange={onChange}
      type="password"
      label={label}
      invalid={sent && !!error}
      feedbackText={sent && error ? error : null}
    />
  );

  return (
    <>
      <div className="fixed-background" />
      <main>
        <div className="container">
          <Row className="h-100">
            <Colxx xxs="12" md="8" lg="6" className="mx-auto my-auto">
              <Card className="p-4">
                <h2 className="mb-2 text-center"><IntlMessages id="page.changePassword.title" /></h2>
                <p className="text-center"><IntlMessages id="page.changePassword.hint" /></p>
                <form onSubmit={onSubmit}>
                  {field('currentPassword', 'page.users.profile.input.oldPassword', form.currentPassword ? null : 'msg.required.input.oldPassword')}
                  {field('newPassword', 'page.users.profile.input.newPassword', isStrongLength(form.newPassword) ? null : 'msg.password.minLength')}
                  {field('validNewPassword', 'page.users.profile.input.validNewPassword', form.validNewPassword ? null : 'msg.required.input.validNewPassword')}
                  <div className="d-flex justify-content-between">
                    <Button color="light" type="button" onClick={endSession}><IntlMessages id="page.changePassword.exit" /></Button>
                    <Button color="primary" type="submit" disabled={saving}><IntlMessages id="button.save" /></Button>
                  </div>
                </form>
              </Card>
            </Colxx>
          </Row>
        </div>
      </main>
    </>
  );
};

export default ChangePassword;
