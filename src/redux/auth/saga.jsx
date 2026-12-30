import { all, call, fork, put, takeEvery } from 'redux-saga/effects';
// import { auth } from '@Helpers/Firebase';
import { adminRoot } from '@Constants/defaultValues';
import { getCurrentUser, setCurrentUser } from '@Helpers/Utils';
import notification from '@Containers/ui/Notifications';
import { ACTIVITY_KEY } from '@Helpers/sessionRules';
import { withSession } from '@Helpers/sessionRequest';

import {
  LOGIN_USER,
  // REGISTER_USER,
  LOGOUT_USER,
  // FORGOT_PASSWORD,
  // RESET_PASSWORD,
} from '../constants';
import {
  loginUserSuccess,
  loginUserError,
  // registerUserSuccess,
  // registerUserError,
  // forgotPasswordSuccess,
  // forgotPasswordError,
  // resetPasswordSuccess,
  // resetPasswordError,
} from './actions';
import { Navigate } from 'react-router-dom';
// import { onUserDataEdit } from '@Redux/generalData/actions';
import envs from '@Helpers/envs';
const urlAPI = envs.URL_API;

export function* watchLoginUser() {
  yield takeEvery(LOGIN_USER, loginWithEmailPassword);
}

const loginWithEmailPasswordAsync = async (email, password, companyId, code) =>
  fetch(`${urlAPI}login`, withSession({
    async: true,
    crossDomain: true,
    method: 'POST',
    headers: {
      "Content-Type": "application/json",
    },
    contentType: 'JSON',
    body: JSON.stringify({ email, password, companyId, code })
  })).then((response) => response.json())
    .then((response) => response)
    .catch((err) => err)

function* loginWithEmailPassword({ payload }) {
  const { companyId, email, password, code } = payload.user;
  try {
    const loginUser = yield call(loginWithEmailPasswordAsync, email, password, companyId, code);
    if (loginUser.data) {
      const dataUser = loginUser.data[0];
      const companyData = loginUser.dataCompany;
      const dataUserModules = loginUser.dataUserModules;
      const item = {
        uid: dataUser.id,
        expiresAt: loginUser.expiresAt,
        title: loginUser.name,
        date: new Date().toJSON().slice(0, 19),
        role: 1,
        ...dataUser
      };
      const lastUrl = adminRoot;
      localStorage.setItem(ACTIVITY_KEY, String(Date.now()));
      setCurrentUser(item, companyData, dataUserModules);
      yield put(loginUserSuccess(item));
      <Navigate to={lastUrl} />
    } else {
      const { messages } = loginUser;
      if (messages && messages.length > 0) {
        const message = messages[0];
        // Los de la verificación en dos pasos van por su clave: la pantalla pide el código.
        yield put(loginUserError(message.message?.startsWith('totp.') ? message.message : message.description));
      }
      // const letNewError = {password:loginUser.messages[0].description};
      // 
    }
  } catch (error) {
    const { messages } = error;
    if (messages) {
      const message = messages[0];
      // messages.map(elem=>{
      yield put(loginUserError(message.description));
      // });
    }
  }
}

export function* watchLogoutUser() {
  yield takeEvery(LOGOUT_USER, logout);
}

// Avisa al back para que la sesión deje de valer y borre la cookie. Se cierra igual aquí; si el servidor no llegó a cerrarla, se avisa.
const revokeSession = () => {
  if (!getCurrentUser()) return;
  const warn = () => notification('warning', 'msg.logout.server.failed', 'alert.warning.title');
  // 401: la sesión ya no valía, no hay nada que cerrar.
  fetch(`${urlAPI}logout`, withSession({ method: 'POST', keepalive: true }))
    .then((response) => { if (!response.ok && response.status !== 401) warn(); })
    .catch(warn);
};

function logout({ payload }) {
  const { history } = payload;
  revokeSession();
  setCurrentUser();
  history('/login', { replace: true });
}

export default function* rootSaga() {
  yield all([
    fork(watchLoginUser),
    fork(watchLogoutUser),
    // fork(watchRegisterUser),
    // fork(watchForgotPassword),
    // fork(watchResetPassword),
  ]);
}
