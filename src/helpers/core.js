import { Buffer } from 'buffer';
import notification from '@Containers/ui/Notifications';
import getErrorMessage from './errorMessage';
import { logoutUser } from '@Redux/actions';
import { getStore } from '@Redux/stores';

import envs from './envs';
const urlAPI = envs.URL_API;

import { urlPublic } from './app.json';

function isTokenExpired(token) {
  const payloadBase64 = token.split('.')[1];
  const decodedJson = Buffer.from(payloadBase64, 'base64').toString();
  const decoded = JSON.parse(decodedJson)
  const { exp } = decoded;
  const expired = (Date.now() >= exp * 1000)
  return expired
}

// La saga de auth (src/redux/auth/saga.js) espera un "history" invocable como
// react-router's navigate(path, options). Fuera del árbol de React no hay acceso
// a useNavigate(), así que se normaliza a window.location.hash (la app usa HashRouter).
const forceNavigateToLogin = (path = '/login') => {
  const clean = path.replace(/^\/?#?/, '');
  window.location.hash = clean.startsWith('/') ? clean : `/${clean}`;
};

const dispatchLogout = () => {
  const store = getStore();
  if (store) {
    store.dispatch(logoutUser(forceNavigateToLogin));
  } else {
    forceNavigateToLogin();
  }
};

// Cierra la sesión y lleva al login (también la usan la inactividad y el cambio de contraseña).
const endSession = () => dispatchLogout();

// El back rechazó la sesión (expirada, cerrada, usuario desactivado o clave cambiada) o exige cambiar la contraseña.
const handleAuthError = (status, body) => {
  if (!localStorage.getItem('mw_current_user')) return;
  if (status === 401) dispatchLogout();
  else if (status === 403 && body?.messages?.[0]?.message === 'password.change.required') forceNavigateToLogin('/changePassword');
  else if (status === 403 && body?.messages?.[0]?.message === 'totp.enroll.required') forceNavigateToLogin('/twoFactor');
};

const fnGetToken = () => {
  const dataUser = JSON.parse(localStorage.getItem('mw_current_user'));
  if (!dataUser) {
    dispatchLogout();
    return;
  }
  if (isTokenExpired(dataUser.token)) {
    localStorage.removeItem('mw_current_user');
    dispatchLogout();
    return;
  }
  return dataUser.token;
}

const moveScrollTop = () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

// Arma una query string codificada correctamente a partir de un objeto de
// params, reemplazando la concatenación manual (`path?a=${a}&b=${b}`) que
// no escapaba caracteres especiales — un texto de búsqueda con "&" o "="
// rompía o contaminaba la query string real en vez de viajar como valor.
const buildUrl = (path, params = {}) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    searchParams.append(key, value);
  });
  const query = searchParams.toString();
  return query ? `${path}?${query}` : path;
};

const DEFAULT_TIMEOUT_MS = 30000;

// fetch no soporta timeout nativo: sin esto, un backend que nunca responde
// deja el "loading" de la pantalla prendido para siempre.
const fetchWithTimeout = (url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(timeoutId));
};

// Antes de esto, una respuesta no-2xx con un body no-JSON (ej. una página
// HTML de error 500) hacía explotar response.json() con una excepción de
// parseo genérica. Ahora se revisa response.ok primero y, si el body no es
// JSON válido, se arma un objeto de error con la misma forma que ya esperan
// los callbacks fnError existentes (message legible + statusCode).
const parseResponse = async (response) => {
  let body;
  try {
    body = await response.json();
  } catch {
    body = undefined;
  }
  if (!response.ok) {
    handleAuthError(response.status, body);
    // statusCode permite a getErrorMessage distinguir un error de negocio (400) de una falla (500).
    if (body && typeof body === 'object' && body.statusCode === undefined) {
      body.statusCode = response.status;
    }
    throw body ?? {
      status: 'error',
      statusCode: response.status,
      messages: [{ description: response.statusText || 'Error de red' }],
    };
  }
  return body;
};

// Igual que parseResponse pero para endpoints que devuelven un blob (PDFs,
// imágenes, etc.) en vez de JSON. En error, intenta leer el body como texto
// (muchos backends devuelven JSON de error incluso en un endpoint de blob)
// antes de caer a un mensaje genérico basado en el status HTTP.
const parseBlobResponse = async (response) => {
  if (!response.ok) {
    let errorBody;
    try {
      const text = await response.text();
      errorBody = JSON.parse(text);
      // Igual que parseResponse: sin el código HTTP, getErrorMessage no muestra la description de un 400.
      if (errorBody && typeof errorBody === 'object') errorBody.statusCode = response.status;
    } catch {
      errorBody = {
        status: 'error',
        statusCode: response.status,
        messages: [{ description: response.statusText || 'Error de red' }],
      };
    }
    handleAuthError(response.status, errorBody);
    throw errorBody;
  }
  return response.blob();
};

// Lo que se abre en el navegador a partir de una respuesta (visor, <img>) solo puede ser PDF o imagen de mapa de bits:
// un blob HTML o SVG ejecutaría código con la sesión del usuario.
const PDF_TYPES = ['application/pdf'];
const VIEWABLE_TYPES = [...PDF_TYPES, 'image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/bmp'];

const createViewUrl = (blob, allowedTypes) => {
  const type = String(blob?.type || '').split(';')[0].trim().toLowerCase();
  if (!allowedTypes.includes(type)) {
    throw { status: 'error', messages: [{ description: `Tipo de archivo no permitido: ${type || 'desconocido'}` }] };
  }
  return URL.createObjectURL(blob);
};

// Notifica un error de la API: el mensaje real del back si hay (traducido o su description) y,
// si no, el genérico de la operación (msg.save.record.error, etc.).
const notifyError = (err, fallbackKey) => {
  const { id, text } = getErrorMessage(err, fallbackKey);
  notification('error', text !== undefined ? { text } : id, 'alert.error.title');
};

const request = {
  moveScrollTop: () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  },
  GET: (url, fnSuccess, fnError, fnFinaly = undefined) => {
    const baseUrl = url.split('?')[0];
    const token = urlPublic.includes(baseUrl) ? '' : fnGetToken();
    fetchWithTimeout(`${urlAPI}${url}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
    })
      .then(parseResponse)
      .then((response) => {
        if (response.status === 'success' || response.status === 200) {
          if (typeof fnSuccess === 'function') fnSuccess(response);
        } else {
          if (typeof fnError === 'function') fnError(response);
          console.error(response);
        }
        return response;
      })
      .catch((err) => {
        if (err && typeof fnError === 'function') fnError(err);
        console.error(err);
        return err;
      })
      .finally(() => {
        if (typeof fnFinaly === 'function') fnFinaly();
      });
  },
  POST: (url, data, success, error, showMessage = true, fnFinaly = undefined) => {
    const baseUrl = url.split("?")[0];
    const token = urlPublic.includes(baseUrl) ? '' : fnGetToken();
    if (data) {
      Object.keys(data).map(item => {
        if (data[item] instanceof Date) {
          data[item] = new Date(`${data[item].toJSON().substring(0, 10)}T${data[item].toLocaleTimeString()}.000Z`)
        }
      })
    }
    fetchWithTimeout(`${urlAPI}${url}`, {
      async: true,
      crossDomain: true,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      contentType: 'JSON',
      body: JSON.stringify(data),
    })
      .then(parseResponse)
      .then((response) => {
        if (response.status === 'success' || response.status === 200) {
          if (typeof success === 'function') success(response);
          if (showMessage) notification('success', 'msg.save.record', 'alert.success.title');
        } else {
          if (typeof error === 'function') error(response);
          if (showMessage) notifyError(response, 'msg.save.record.error');
          console.error(response);
        }
        return response;
      })
      .catch((err) => {
        if (typeof error === 'function') error(err);
        if (showMessage) notifyError(err, 'msg.save.record.error');
        console.error(err);
        return err;
      })
      .finally(() => {
        if (typeof fnFinaly === 'function') fnFinaly();
      });
  },
  PUT: (url, data, fnSuccess, fnError, showMessage = true, fnFinaly = undefined) => {
    const baseUrl = url.split("?")[0];
    const token = urlPublic.includes(baseUrl) ? '' : fnGetToken();
    if (data) {
      Object.keys(data).map(item => {
        if (data[item] instanceof Date) {
          data[item] = new Date(`${data[item].toJSON().substring(0, 10)}T${data[item].toLocaleTimeString()}.000Z`)
        }
      })
    }
    fetchWithTimeout(`${urlAPI}${url}`, {
      async: true,
      crossDomain: true,
      method: 'PUT',
      headers: {
        "Content-Type": "application/json",
        'Authorization': `Bearer ${token}`
      },
      contentType: 'JSON',
      body: JSON.stringify(data)
    }).then(parseResponse)
      .then((response) => {
        if (response.status === "success" || response.status === 200) {
          if (typeof fnSuccess === 'function') fnSuccess(response);
          if (showMessage) notification('success', 'msg.update.record', 'alert.success.title');
        } else {
          if (typeof fnError === 'function') fnError(response);
          if (showMessage) notifyError(response, 'msg.update.record.error');
          console.error(response)
        }
        return response;
      })
      .catch((err) => {
        if (typeof fnError === 'function') fnError(err);
        if (showMessage) notifyError(err, 'msg.update.record.error');
        console.error(err);
        return err;
      })
      .finally(() => {
        if (typeof fnFinaly === 'function') fnFinaly();
      });
  },
  DELETE: (url, fnSuccess, fnError, showMessage = true, fnFinaly = undefined) => {
    const token = fnGetToken();
    fetchWithTimeout(`${urlAPI}${url}`, {
      method: 'DELETE',
      headers: {
        "Content-Type": "application/json",
        'Authorization': `Bearer ${token}`
      }
    })
      .then(parseResponse)
      .then((response) => {
        if (response.status === "success" || response.status === 200) {
          if (typeof fnSuccess === 'function') fnSuccess(response);
          if (showMessage) notification('success', 'msg.delete.record', 'alert.success.title');
        } else {
          if (typeof fnError === 'function') fnError(response);
          if (showMessage) notifyError(response, 'msg.delete.record.error');
          console.error(response);
        }
        return response;
      })
      .catch(err => {
        if (typeof fnError === 'function') fnError(err);
        if (showMessage) notifyError(err, 'msg.delete.record.error');
        console.error(err);
        return err;
      })
      .finally(() => {
        if (typeof fnFinaly === 'function') fnFinaly();
      });
  },
  getJSON: async (url, params, onSuccess) => {

    const qtyParams = Object.keys(params).length;
    const strParams = Object.keys(params).reduce((acc, curr, idx) => {
      acc += curr + '=' + params[curr] + (idx < (qtyParams - 1) ? "&" : "");
      return acc;
    }, "");
    url = `${urlAPI}${url}` + (strParams.length > 0 ? `?${strParams}` : '');
    const token = fnGetToken();
    let data = await fetchWithTimeout(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
    })
      .then(parseResponse)
      .then((response) => {
        if (response.status === 'success' || response.status === 200) {
          if (typeof onSuccess === 'function') onSuccess(response);
        } else {
          console.error(response);
        }
        return response;
      })
      .catch((err) => {
        console.error(err);
        return err;
      });
    return data;
  },
  // `method` 'GET' envía `data` como query string y sin body: sirve para reportes de solo lectura, que así
  // no exigen el permiso de crear del middleware (con 'POST', por defecto, sí).
  GETPdf: (url, data, fileName, fnError, method = 'POST', fnSuccess) => {
    const token = fnGetToken();
    const isGet = method === 'GET';
    const query = isGet && data ? `?${new URLSearchParams(data).toString()}` : '';
    fetchWithTimeout(`${urlAPI}${url}${query}`, {
      async: true,
      crossDomain: true,
      method: isGet ? 'GET' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      contentType: 'JSON',
      body: isGet ? undefined : JSON.stringify(data),
    })
      .then(parseBlobResponse)
      .then((blob) => {
        // El enlace va dentro del documento (algunos navegadores ignoran `download` en uno suelto y guardan el blob con
        // un nombre al azar y sin extensión) y la URL se libera después de que el navegador la tomó.
        const objectUrl = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = objectUrl;
        a.download = fileName;
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => window.URL.revokeObjectURL(objectUrl), 10000);
        if (typeof fnSuccess === 'function') fnSuccess(blob);
        return blob;
      })
      .catch((err) => {
        if (typeof fnError === 'function') {
          fnError(err);
        } else {
          console.error(err);
        }
        return err;
      });
  },
  // `method` 'GET' envía `data` como query string y sin body (impresiones de solo lectura que no exigen el permiso de crear).
  GETPdfUrl: (url, data, fnSuccess, fnError, method = 'POST') => {
    const token = fnGetToken();
    const isGet = method === 'GET';
    const query = isGet && data ? `?${new URLSearchParams(data).toString()}` : '';
    fetchWithTimeout(`${urlAPI}${url}${query}`, {
      async: true,
      crossDomain: true,
      method: isGet ? 'GET' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      contentType: 'JSON',
      body: isGet ? undefined : JSON.stringify(data),
    })
      .then(parseBlobResponse)
      .then((response) => {
        const url = createViewUrl(response, PDF_TYPES);
        if (typeof fnSuccess === 'function') {
          fnSuccess(url);
        } else {
        }
        return url;
      })
      .catch((err) => {
        if (typeof fnError === 'function') fnError(err);
        console.error(err);
        return err;
      });
  },
  fnExportToXLSX: (url, data = {}, fileName) => {
    return new Promise(function (resolve, reject) {
      const token = fnGetToken();
      if (!url) {
        return;
      }
      let dataRequest = JSON.stringify(data);
      let xhr = new XMLHttpRequest();
      xhr.open('POST', `${urlAPI}${url}`, true);
      xhr.setRequestHeader("Content-Type", "application/json");
      xhr.setRequestHeader("Authorization", `Bearer ${token}`);
      xhr.responseType = 'blob';
      xhr.onload = function (e) {
        if (this.status === 200) {
          var blob = this.response;
          if (window.navigator.msSaveOrOpenBlob) {
            window.navigator.msSaveBlob(blob, fileName);
          } else {
            var downloadLink = window.document.createElement('a');
            var contentTypeHeader = xhr.getResponseHeader("Content-Type");
            downloadLink.href = window.URL.createObjectURL(new Blob([blob], {
              type: contentTypeHeader
            }));
            downloadLink.download = fileName;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
          }
          resolve(xhr.response);
        }
      };
      xhr.onerror = function () {
        reject({
          status: this.status,
          statusText: xhr.statusText
        });
      };
      xhr.send(dataRequest);
    });
  },
  getFile: async (url) => {
    // Ninguno de los ~7 callers de getFile() envuelve el await en try/catch
    // (no recibe fnError, se usa fire-and-forget) — antes de agregar
    // parseBlobResponse esto nunca podía rechazar. Se atrapa acá para no
    // dejar un unhandled promise rejection ante un 401/404/500.
    const baseUrl = url.split('?')[0];
    const token = urlPublic.includes(baseUrl) ? '' : fnGetToken();
    try {
      const dataFile = await fetchWithTimeout(`${urlAPI}${url}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
      });
      const fileBlob = await parseBlobResponse(dataFile);
      return createViewUrl(fileBlob, VIEWABLE_TYPES);
    } catch (err) {
      console.error(err);
      return undefined;
    }
  },
  // Sube UN archivo con campos de texto (multipart), p. ej. un adjunto de un documento. Sin Content-Type: el navegador arma el límite del multipart. Un rechazo del back
  // muestra su mensaje real (mismo criterio que POST); `showMessage` en false deja el aviso a quien llama.
  uploadFile: (url, fields = {}, file, fnSuccess, fnError, showMessage = true, method = 'POST') => {
    if (!file) return;
    const formData = new FormData();
    Object.entries(fields).forEach(([key, value]) => formData.append(key, String(value)));
    formData.append('file', file);
    const token = fnGetToken();
    fetchWithTimeout(`${urlAPI}${url}`, {
      method,
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    }, 120000)
      .then(parseResponse)
      .then((response) => {
        if (response.status === 'success' || response.status === 200) {
          if (typeof fnSuccess === 'function') fnSuccess(response);
        } else {
          if (typeof fnError === 'function') fnError(response);
          if (showMessage) notifyError(response, 'msg.upload.record.error');
          console.error(response);
        }
        return response;
      })
      .catch((err) => {
        if (typeof fnError === 'function') fnError(err);
        if (showMessage) notifyError(err, 'msg.upload.record.error');
        console.error(err);
        return err;
      });
  },
  uploadFiles: (url, files = [], fnSuccess, fnError) => {
    if (files.length <= 0) {
      return;
    }

    const formData = new FormData();
    files.forEach(item => {
      formData.append('files', item.file);
    });
    const token = fnGetToken();
    // Los uploads pueden tardar más que un request JSON típico en redes lentas.
    fetchWithTimeout(`${urlAPI}${url}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    }, 120000)
      .then(parseResponse)
      .then((response) => {
        if (response.status === "success" || response.status === 200) {
          if (typeof fnSuccess === 'function') fnSuccess(response);
          notification('success', 'msg.upload.record', 'alert.success.title');
        } else {
          if (typeof fnError === 'function') fnError(response);
          console.error(response)
          notification('error', 'msg.upload.record.error', 'alert.error.title');
        }
        return response;
      })
      .catch((err) => {
        if (typeof fnError === 'function') fnError(err);
        notification('error', 'msg.upload.record.error', 'alert.error.title');
        console.error(err);
        return err;
      });
  },

};

export { request, moveScrollTop, buildUrl, notifyError, endSession };
