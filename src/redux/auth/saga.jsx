import { all, call, fork, put, takeEvery } from 'redux-saga/effects';
// import { auth } from '@Helpers/Firebase';
import { adminRoot } from '@Constants/defaultValues';
import { getCurrentUser, setCurrentUser } from '@Helpers/Utils';
import { ACTIVITY_KEY } from '@Helpers/sessionRules';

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
  // eslint-disable-next-line no-use-before-define
  yield takeEvery(LOGIN_USER, loginWithEmailPassword);
}

const loginWithEmailPasswordAsync = async (email, password, companyId, code) =>
  fetch(`${urlAPI}login`, {
    async: true,
    crossDomain: true,
    method: 'POST',
    headers: {
      "Content-Type": "application/json",
    },
    contentType: 'JSON',
    body: JSON.stringify({ email, password, companyId, code })
  }).then((response) => response.json())
    .then((response) => response)
    .catch((err) => err)

function* loginWithEmailPassword({ payload }) {
  const { companyId, email, password, code } = payload.user;
  const { history } = payload;
  try {
    const loginUser = yield call(loginWithEmailPasswordAsync, email, password, companyId, code);
    if (loginUser.data) {
      const dataUser = loginUser.data[0];
      const companyData = loginUser.dataCompany;
      const dataUserModules = loginUser.dataUserModules;
      const item = {
        uid: dataUser.id,
        token: loginUser.token,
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
  // eslint-disable-next-line no-use-before-define
  yield takeEvery(LOGOUT_USER, logout);
}

// Avisa al back para que el token deje de valer. Si falla (sin red o token ya vencido) se cierra igual aquí.
const revokeSession = () => {
  const token = getCurrentUser()?.token;
  if (!token) return;
  fetch(`${urlAPI}logout`, { method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, keepalive: true }).catch(() => { });
};

function* logout({ payload }) {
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
