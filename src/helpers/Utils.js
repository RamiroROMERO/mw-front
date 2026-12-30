import { useIntl } from 'react-intl'
import {
  defaultDirection,
  defaultLocale,
  defaultColor,
  defaultColorVersion,
  localeOptions,
  themeColorStorageKey,
  themeColorVersionStorageKey,
  themeRadiusStorageKey,
} from '@Constants/defaultValues';
import DateHelper from '@Helpers/DateHelper';
// xlsx solo se usa para leer archivos importados por el usuario (ver getExcelData
// más abajo); se carga on-demand para no inflar el chunk inicial del bundle.

export const mapOrder = (array, order, key) => {
  array.sort(function (a, b) {
    const A = a[key];
    const B = b[key];
    if (order.indexOf(`${A}`) > order.indexOf(`${B}`)) {
      return 1;
    }
    return -1;
  });
  return array;
};

export const getDateWithFormat = () => {
  const today = new Date();
  let dd = today.getDate();
  let mm = today.getMonth() + 1; // January is 0!

  const yyyy = today.getFullYear();
  if (dd < 10) {
    dd = `0${dd}`;
  }
  if (mm < 10) {
    mm = `0${mm}`;
  }
  return `${dd}.${mm}.${yyyy}`;
};

export const getCurrentTime = () => {
  const now = new Date();
  return `${now.getHours()}:${now.getMinutes()}`;
};

export const getDirection = () => {
  let direction = defaultDirection;

  try {
    if (localStorage.getItem('direction')) {
      const localValue = localStorage.getItem('direction');
      if (localValue === 'rtl' || localValue === 'ltr') {
        direction = localValue;
      }
    }
  } catch (error) {
    console.log('>>>>: src/helpers/Utils.js : getDirection -> error', error);
    direction = defaultDirection;
  }
  return {
    direction,
    isRtl: direction === 'rtl',
  };
};
export const setDirection = (localValue) => {
  let direction = 'ltr';
  if (localValue === 'rtl' || localValue === 'ltr') {
    direction = localValue;
  }
  try {
    localStorage.setItem('direction', direction);
  } catch (error) {
    console.log('>>>>: src/helpers/Utils.js : setDirection -> error', error);
  }
};

export const getCurrentColor = () => {
  let currentColor = defaultColor;
  try {
    const storedVersion = localStorage.getItem(themeColorVersionStorageKey);
    if (storedVersion !== String(defaultColorVersion)) {
      // El defaultColor del código cambió desde la última visita: se
      // descarta la preferencia guardada y se registra la nueva versión.
      localStorage.removeItem(themeColorStorageKey);
      localStorage.setItem(themeColorVersionStorageKey, String(defaultColorVersion));
    } else if (localStorage.getItem(themeColorStorageKey)) {
      currentColor = localStorage.getItem(themeColorStorageKey);
    }
  } catch (error) {
    console.log('>>>>: src/helpers/Utils.js : getCurrentColor -> error', error);
    currentColor = defaultColor;
  }
  return currentColor;
};

export const setCurrentColor = (color) => {
  try {
    localStorage.setItem(themeColorStorageKey, color);
  } catch (error) {
    console.log('>>>>: src/helpers/Utils.js : setCurrentColor -> error', error);
  }
};

// Cambio de tema sin recargar la página (evita perder lo que el usuario
// esté completando en un formulario cuando cambia de tema). main.jsx
// carga el CSS del tema con `import(\`./themes/gogo.${color}.scss\`)`, que
// Vite inyecta como <style>/<link> nuevo en <head> sin sacar el anterior;
// antes de este cambio, TopnavDarkSwitch/ColorSwitcher resolvían el
// problema con window.location.reload(). Acá se cachea cada hoja de
// estilos de tema ya cargada (una por color, se importa una sola vez por
// carga de página — reimportar el mismo módulo ES no vuelve a inyectar
// nada) y se alterna cuál está activa con la propiedad `disabled`, que
// funciona tanto en <link> como en <style>.
const themeStyleTagCache = new Map();

const captureNewHeadChild = (headChildrenBefore) => {
  return [...document.head.children].find((el) => !headChildrenBefore.has(el));
};

// Debe llamarse una sola vez, justo después del import() inicial del tema
// en main.jsx, pasando el snapshot de document.head.children tomado ANTES
// de ese import — así el resto de applyTheme() sabe qué hoja de estilos ya
// está activa sin tener que adivinar su nombre de archivo (que en
// producción lleva un hash y no se puede matchear de forma confiable).
export const registerInitialTheme = (color, headChildrenBefore) => {
  const el = captureNewHeadChild(headChildrenBefore);
  if (el) themeStyleTagCache.set(color, el);
};

export const applyTheme = async (color) => {
  if (themeStyleTagCache.has(color)) {
    themeStyleTagCache.forEach((el, key) => {
      el.disabled = key !== color;
    });
    return;
  }

  const headChildrenBefore = new Set(document.head.children);
  await import(`../assets/sass/themes/gogo.${color}.scss`);
  const added = captureNewHeadChild(headChildrenBefore);

  if (added) {
    themeStyleTagCache.set(color, added);
    themeStyleTagCache.forEach((el, key) => {
      el.disabled = key !== color;
    });
  } else {
    // No se pudo identificar la hoja de estilos recién inyectada — se cae
    // al reload como red de seguridad, para no dejar la app sin el CSS
    // del tema.
    window.location.reload();
  }
};

export const getCurrentRadius = () => {
  let currentRadius = 'rounded';
  try {
    if (localStorage.getItem(themeRadiusStorageKey)) {
      currentRadius = localStorage.getItem(themeRadiusStorageKey);
    }
  } catch (error) {
    console.log(
      '>>>>: src/helpers/Utils.js : getCurrentRadius -> error',
      error
    );
    currentRadius = 'rounded';
  }
  return currentRadius;
};
export const setCurrentRadius = (radius) => {
  try {
    localStorage.setItem(themeRadiusStorageKey, radius);
  } catch (error) {
    console.log(
      '>>>>: src/helpers/Utils.js : setCurrentRadius -> error',
      error
    );
  }
};

export const getCurrentLanguage = () => {
  let language = defaultLocale;
  try {
    language =
      localStorage.getItem('currentLanguage') &&
        localeOptions.filter(
          (x) => x.id === localStorage.getItem('currentLanguage')
        ).length > 0
        ? localStorage.getItem('currentLanguage')
        : defaultLocale;
  } catch (error) {
    console.log(
      '>>>>: src/helpers/Utils.js : getCurrentLanguage -> error',
      error
    );
    language = defaultLocale;
  }
  return language;
};
export const setCurrentLanguage = (locale) => {
  try {
    localStorage.setItem('currentLanguage', locale);
  } catch (error) {
    console.log(
      '>>>>: src/helpers/Utils.js : setCurrentLanguage -> error',
      error
    );
  }
};

export const getCurrentUser = () => {
  let user = null;
  try {
    user =
      localStorage.getItem('mw_current_user') != null
        ? JSON.parse(localStorage.getItem('mw_current_user'))
        : null;
  } catch (error) {
    console.log('>>>>: src/helpers/Utils.js  : getCurrentUser -> error', error);
    user = null;
  }
  return user;
};

export const setCurrentUser = (user, companyData, dataUserModules) => {
  try {
    if (user) {
      // La caja abierta en este navegador es de quien la abrió: otro usuario no la hereda (el mismo, al volver a entrar, sí).
      const owner = String(user.uid ?? user.id ?? '');
      const previous = localStorage.getItem('mw_cashbox_owner');
      if (previous !== null && previous !== owner) localStorage.removeItem('dataCashBox_current');
      localStorage.setItem('mw_cashbox_owner', owner);
      localStorage.removeItem("mw_current_user");
      localStorage.setItem('mw_current_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('mw_current_user');
    }
    if (companyData) {
      localStorage.removeItem("mw_current_company");
      localStorage.setItem("mw_current_company", JSON.stringify(companyData))
    } else {
      localStorage.removeItem("mw_current_company")
    }
    if (dataUserModules) {
      localStorage.removeItem("mw_current_userModules");
      localStorage.setItem("mw_current_userModules", JSON.stringify(dataUserModules))
    } else {
      localStorage.removeItem("mw_current_userModules")
    }
  } catch (error) {
    console.log('>>>>: src/helpers/Utils.js : setCurrentUser -> error', error);
  }
};

export const IntlMessages = (id) => {
  const intl = useIntl();
  return intl.formatMessage({ id })
};

export const IntlMessagesFn = (id) => {
  const intl = useIntl();
  return intl.formatMessage({ id })
};

export const rgbToHex = (r, g, b) => `#${[r, g, b].map(x => {
  const hex = x.toString(16)
  return hex.length === 1 ? `0${hex}` : hex
}).join('')}`

export const hexToRgb = (hex) => {
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  hex = hex.replace(shorthandRegex, (m, r, g, b) => {
    return r + r + g + g + b + b;
  });

  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

export const formatDate = (date) => {
  const newDate = new Date(`${date}T12:00:00Z`);
  let dd = newDate.getDate();
  let mm = newDate.getMonth() + 1; // January is 0!

  const yyyy = newDate.getFullYear();
  if (dd < 10) {
    dd = `0${dd}`;
  }
  if (mm < 10) {
    mm = `0${mm}`;
  }
  return `${dd}/${mm}/${yyyy}`;
};

export function formatNumber(number, simbol = '', decimals = 2) {
  if (!number || Number.isNaN(number)) {
    number = 0;
  }
  const separador = ","
  const sepDecimal = '.';
  number += '';
  const splitStr = number.split('.');
  const splitLeft = splitStr[0].replace(/\B(?=(\d{3})+(?!\d))/g, separador);
  let splitRight = "".padStart(decimals, '0');
  if (splitStr[1]) {
    const [, b] = Number.parseFloat(number).toFixed(decimals).split(".");
    splitRight = b;
  }
  return decimals > 0 ? simbol + splitLeft + sepDecimal + splitRight : simbol + splitLeft;
}

export const validInt = (number = 0) => {
  return Number.isNaN(number) ? 0 : Number.parseInt(number);
};

export const validFloat = (float = 0.00, decimals = 2) => {
  if (Number.isNaN(Number.parseFloat(float))) return Number.parseFloat('0.00')

  return Number.parseFloat(Number.parseFloat(float).toFixed(decimals));
};

// Normaliza un valor "booleano" que llega del backend a un boolean real de JS. Necesario
// porque un campo BOOLEAN del modelo (Sequelize) se serializa como true/false en el JSON,
// mientras que uno declarado INTEGER llega como 0/1 — validInt(valor) === 1 falla en el
// primer caso (parseInt(true)/parseInt(false) son ambos NaN, así que validInt(...) siempre
// da 0). Usar validBool en vez de validInt/validFloat para cualquier campo lógicamente booleano.
export const validBool = (value) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  if (typeof value === 'string') return value === '1' || value.toLowerCase() === 'true';
  return !!value;
};

export const getMonthLetter = (date) => {
  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const monthIndex = DateHelper.getMonth(date);
  return months[monthIndex] || '';
};

export const fnCalcDaysVacations = (startDate, endDate) => {
  const fechaInicio = new Date(startDate);
  const fechaFin = new Date(endDate);
  const year = fechaFin.getFullYear();

  const datesHollyDays = [
    { fechaValidar: new Date(`${year}-01-01`) },
    { fechaValidar: new Date(`${year}-05-01`) },
    { fechaValidar: new Date(`${year}-09-15`) },
    { fechaValidar: new Date(`${year}-12-25`) }
  ]

  const fechaInicioMs = fechaInicio.getTime();
  const fechaFinMs = fechaFin.getTime();

  let hollyday = 0;

  datesHollyDays.forEach(element => {
    const fechaValidarMs = element.fechaValidar.getTime();

    if (fechaValidarMs >= fechaInicioMs && fechaValidarMs <= fechaFinMs) {
      hollyday++;
    }
  });

  return hollyday;
}

export const getDaysDiffExcMonday = (dateFrom, dateTo, incMonday = 0) => {
  let from = DateHelper.parse(dateFrom);
  const to = DateHelper.parse(dateTo);
  let days = 0;

  while (!DateHelper.isAfter(from, to)) {
    if (incMonday === 1) {
      days++;
    } else {
      // Si no es domingo (dayjs .day(): domingo = 0, vs. moment .isoWeekday(): domingo = 7)
      if (DateHelper.getWeekday(from) !== 0) {
        days++;
      }
    }
    from = DateHelper.add(from, 1, 'day');
  }

  // buscar dias libres
  const hollydays = fnCalcDaysVacations(dateFrom, dateTo);

  days = days - hollydays;
  return days;
}

export const getCurrentDate = () => {
  const today = new Date();
  let dd = today.getDate();
  let mm = today.getMonth() + 1; // January is 0!

  const yyyy = today.getFullYear();
  if (dd < 10) {
    dd = `0${dd}`;
  }
  if (mm < 10) {
    mm = `0${mm}`;
  }
  return `${yyyy}-${mm}-${dd}`;
};

export const ExcelErrors = {
  ISEMPTY: 'isEmpty',
  DONTHASVALIDCOLUMN: 'dontHasValidColumn',
  ALLZEROVALUES: 'allZeroValues'
}

export const cleanedObjectKeys = (item) => {
  return Object.keys(item).reduce((acc, key) => {
    const cleanedKey = key
      .replace(/\s+/g, " ")       // Replace multiple spaces with a single space
      .trim()                     // Remove spaces at the beginning and end
      .replace(/[\r\n↵]+/g, "");  // Remove line breaks and special characters
    acc[cleanedKey] = item[key];
    return acc;
  }, {});
}

export const getExcelData = async (data, requiredColumns, priceCalculateColumns, startColumn, startRow, endColumn, endRow, removeEndRow) => {
  let formattedData = [];
  if (typeof data === "string") {
    const XLSX = await import("xlsx");
    const workbook = XLSX.read(data, { type: "binary" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const range = `${startColumn}${startRow}:${endColumn}${endRow}`;
    const jsonData = XLSX.utils.sheet_to_json(sheet, { range, raw: false });
    if (jsonData.length && removeEndRow) {
      jsonData.pop();
    }
    if (jsonData.length === 0) {
      return { error: ExcelErrors.ISEMPTY, data: [] };
    }
    const hasValidColumn = jsonData.every((row) =>
      requiredColumns.every((col) => row[col] !== undefined && row[col] !== null && row[col] !== "")
    );
    if (!hasValidColumn) {
      return { error: ExcelErrors.DONTHASVALIDCOLUMN, data: [] };
    }
    formattedData = jsonData.filter((item) => {
      return requiredColumns.some(col =>
        item[col] !== undefined && item[col] !== null && item[col] !== ""
      );
    })
    const hasValidPrice = formattedData.find((item) => {
      let calculatedValue = 1;
      priceCalculateColumns.forEach((col) => {
        calculatedValue = calculatedValue * item[col];
      });
      return calculatedValue > 0;
    });
    if (!hasValidPrice) {
      return { error: ExcelErrors.ALLZEROVALUES, data: [] };
    }
  }
  return { data: formattedData };
}

export const getPrivilegeData = (privilegeCode) => {
  const privileges = JSON.parse(localStorage.getItem('mw_current_userModules'));
  const dataPrivileges = Object.values(privileges);
  return dataPrivileges.find(elem => elem.code === privilegeCode) || { fnCreate: false, fnUpdate: false, fnDelete: false, id: 0, name: '', status: false };
}

export const getPrivilegeAdmin = () => {
  const privileges = JSON.parse(localStorage.getItem('mw_current_userModules'));
  let dataPrivileges = [];
  if (privileges) {
    dataPrivileges = Object.values(privileges);
  }
  // Sin filtrar por tipo: en los permisos v2 todos son de tipo 1 y cada pantalla busca por código
  return dataPrivileges;
}

export const fnGetRandomColor = (num) => {
	switch (num) {
		case 1: return '#FF637E';
		case 2: return '#FF2056';
		case 3: return '#FB64B6';
		case 4: return '#F6339A';
		case 5: return '#ED6AFF';
		case 6: return '#E12AFB';
		case 7: return '#C27AFF';
		case 8: return '#AD46FF';
		case 9: return '#A684FF';
    case 10: return '#8E51FF';
    case 11: return '#7C86FF';
    case 12: return '#615FFF';
    case 13: return '#51A2FF';
    case 14: return '#21BCFF';
    case 15: return '#34A6F4';
    case 16: return '#42D3F2';
    case 17: return '#3BB8DB';
    case 18: return '#38D5BE';
    case 19: return '#36BBA7';
    case 20: return '#31D492';
    case 21: return '#37BC7D';
    case 22: return '#05DF72';
    case 23: return '#31C950';
    case 24: return '#9AE630';
    case 25: return '#5EA529';
    case 26: return '#FDC745';
    case 27: return '#F0B13B';
    case 28: return '#FFB93B';
    case 29: return '#FE9A37';
    case 30: return '#FF8904';
    case 31: return '#FF692A';
    case 32: return '#FF6467';
    case 33: return '#FB2C36';
    case 34: return '#34A6F4';
    case 35: return '#2984D1';
    case 36: return '#2B7FFF';
    case 37: return '#155DFC';
    case 38: return '#4F39F6';
    case 39: return '#432DD7';
	}

	return '#ed7117';
}
