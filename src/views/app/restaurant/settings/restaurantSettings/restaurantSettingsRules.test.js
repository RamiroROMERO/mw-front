import { describe, it, expect } from 'vitest';
import * as rules from './restaurantSettingsRules';

describe('restaurantSettingsRules', () => {
  it('cada pestaña tiene su definición', () => {
    rules.TABS.forEach((tab) => expect(rules.ENTITY_UI[tab].fields.length).toBeGreaterThan(0));
  });

  it('zona: nombre requerido y máximo 40', () => {
    expect(rules.validateForm('zones', rules.initialForm('zones'))).toEqual({ name: 'page.restaurantSettings.error.required' });
    expect(rules.validateForm('zones', { ...rules.initialForm('zones'), name: 'x'.repeat(41) })).toEqual({ name: 'page.restaurantSettings.error.max' });
    expect(rules.validateForm('zones', { ...rules.initialForm('zones'), name: 'Salón' })).toEqual({});
  });

  it('mesa: zona requerida y asientos de 0 a 50', () => {
    const base = { ...rules.initialForm('tables'), name: 'M1' };
    expect(Object.keys(rules.validateForm('tables', base))).toEqual(['zoneId']);
    expect(rules.validateForm('tables', { ...base, zoneId: 1, seats: 51 })).toEqual({ seats: 'page.restaurantSettings.error.range' });
    expect(rules.validateForm('tables', { ...base, zoneId: 1, seats: 4 })).toEqual({});
  });

  it('botón del menú: categoría, producto, unidad y nombre requeridos; el tipo de precio va de 1 a 3', () => {
    expect(Object.keys(rules.validateForm('items', rules.initialForm('items'))).sort()).toEqual(['categoryId', 'name', 'productCode', 'unitId']);
    const ok = { ...rules.initialForm('items'), categoryId: 1, productCode: 'LAT', unitId: 9, name: 'Latte' };
    expect(rules.validateForm('items', ok)).toEqual({});
    expect(rules.validateForm('items', { ...ok, priceType: 4 })).toEqual({ priceType: 'page.restaurantSettings.error.range' });
  });

  it('color con formato #RRGGBB y precio adicional con 2 decimales', () => {
    expect(rules.validateForm('categories', { ...rules.initialForm('categories'), name: 'Café', color: 'rojo' })).toEqual({ color: 'page.restaurantSettings.error.color' });
    const option = { ...rules.initialForm('options'), groupId: 1, name: 'Avena' };
    expect(rules.validateForm('options', { ...option, extraPrice: '5.555' })).toEqual({ extraPrice: 'page.restaurantSettings.error.money' });
    expect(rules.validateForm('options', { ...option, extraPrice: '5.5' })).toEqual({});
  });

  it('grupo: el mínimo no puede pasar del máximo', () => {
    const group = { ...rules.initialForm('groups'), name: 'Extras' };
    expect(rules.validateForm('groups', { ...group, minSelect: 3, maxSelect: 2 })).toEqual({ minSelect: 'page.restaurantSettings.error.minMax' });
    expect(rules.validateForm('groups', { ...group, minSelect: 1, maxSelect: 2 })).toEqual({});
  });

  it('el cuerpo usa números, booleanos y texto recortado, con los valores por defecto', () => {
    expect(rules.buildPayload('stations', { ...rules.initialForm('stations'), name: ' Barra ', usesScreen: 1 })).toEqual({ name: 'Barra', usesScreen: true, copies: 1 });
    expect(rules.buildPayload('items', { ...rules.initialForm('items'), categoryId: '2', productCode: ' LAT ', unitId: '9', name: 'Latte' })).toMatchObject({ categoryId: 2, productCode: 'LAT', unitId: 9, priceType: 2, isFavorite: false });
  });

  it('mapToForm conserva los grupos del botón', () => {
    const form = rules.mapToForm('items', { id: 3, categoryId: 1, productCode: 'LAT', unitId: 9, name: 'Latte', groupIds: [5, 2] });
    expect(form).toMatchObject({ id: 3, name: 'Latte', groupIds: [5, 2] });
  });

  it('la lista muestra el nombre de lo referido', () => {
    const lists = { zones: [{ id: 1, name: 'Salón' }] };
    expect(rules.cellValue('tables', 'zoneId', { zoneId: 1 }, lists)).toBe('Salón');
    expect(rules.cellValue('tables', 'zoneId', { zoneId: 7 }, lists)).toBe('#7');
    expect(rules.cellValue('tables', 'name', { name: 'M1' }, lists)).toBe('M1');
  });

  it('unidades activas del producto con su precio según el tipo', () => {
    const units = rules.unitChoices([{ id: 9, status: 1, undOutName: 'TAZA', localMinPrice: 30, localMedPrice: 35, localMaxPrice: 40 }, { id: 8, status: 0, undOutName: 'X' }]);
    expect(units).toHaveLength(1);
    expect(rules.priceOf(units[0], 2)).toBe(35);
    expect(rules.priceOf(units[0], 9)).toBe(40);
    expect(rules.priceOf(undefined, 2)).toBe(0);
  });

  it('alterna ids de grupos', () => {
    expect(rules.toggleId([1], 2)).toEqual([1, 2]);
    expect(rules.toggleId([1, 2], 1)).toEqual([2]);
  });
});

describe('ingredientes de las opciones (entrega 4)', () => {
  const base = { optionId: 3, productCode: 'LECHE', qty: 0.25, mode: 1, replacesProductCode: '' };
  it('es una pestaña más y arranca sumando (modo 1)', () => {
    expect(rules.TABS).toContain('ingredients');
    expect(rules.initialForm('ingredients')).toMatchObject({ mode: 1, qty: '' });
  });
  it('valida la opción, el ingrediente y la cantidad de hasta 5 decimales', () => {
    expect(rules.validateForm('ingredients', base)).toEqual({});
    expect(rules.validateForm('ingredients', { ...base, optionId: 0, productCode: '' })).toMatchObject({ optionId: expect.any(String), productCode: expect.any(String) });
    for (const qty of ['', 0, -1, '1.234567', 100000, 'x']) expect(rules.validateForm('ingredients', { ...base, qty })).toHaveProperty('qty');
    for (const qty of [0.00001, '0.03125', 1.005, 99999]) expect(rules.validateForm('ingredients', { ...base, qty })).toEqual({});
  });
  it('reemplazar exige el ingrediente que se reemplaza y distinto del nuevo', () => {
    expect(rules.validateForm('ingredients', { ...base, mode: 2 })).toHaveProperty('replacesProductCode');
    expect(rules.validateForm('ingredients', { ...base, mode: 2, replacesProductCode: 'LECHE' })).toHaveProperty('replacesProductCode');
    expect(rules.validateForm('ingredients', { ...base, mode: 2, replacesProductCode: 'LECHE-ENTERA' })).toEqual({});
    expect(rules.validateForm('ingredients', { ...base, mode: 3 })).toHaveProperty('mode');
  });
  it('el cuerpo manda números y el código recortado', () => {
    expect(rules.buildPayload('ingredients', { ...base, productCode: ' LECHE ', qty: '0.25', mode: '2', replacesProductCode: ' X ' })).toEqual({ optionId: 3, productCode: 'LECHE', qty: 0.25, mode: 2, replacesProductCode: 'X' });
  });
});

describe('orden desde la tabla (el campo Orden ya no se digita)', () => {
  it('ningún formulario pide el orden y la zona es de un solo campo', () => {
    for (const tab of rules.TABS) expect(rules.ENTITY_UI[tab].fields.some((f) => f.key === 'sortOrder')).toBe(false);
    expect(rules.ENTITY_UI.zones.fields.map((f) => f.key)).toEqual(['name']);
  });

  it('mueve una fila una posición y devuelve los ids de toda la lista', () => {
    const zones = [{ id: 1 }, { id: 2 }, { id: 3 }];
    expect(rules.moveRow('zones', zones, 2, -1)).toEqual([2, 1, 3]);
    expect(rules.moveRow('zones', zones, 2, 1)).toEqual([1, 3, 2]);
    expect(rules.moveRow('zones', zones, 1, -1)).toBeNull();
    expect(rules.moveRow('zones', zones, 3, 1)).toBeNull();
    expect(rules.moveRow('zones', zones, 99, 1)).toBeNull();
  });

  it('las mesas, botones y opciones solo se mueven dentro de su zona, categoría o grupo', () => {
    const tables = [{ id: 1, zoneId: 1 }, { id: 2, zoneId: 1 }, { id: 3, zoneId: 2 }, { id: 4, zoneId: 2 }, { id: 5, zoneId: 1 }];
    expect(rules.moveRow('tables', tables, 2, 1)).toEqual([1, 5, 3, 4, 2]); // salta las de la otra zona
    expect(rules.moveRow('tables', tables, 3, -1)).toBeNull(); // es la primera de su zona
    expect(rules.canMove('tables', tables, 4, 1)).toBe(false);
    expect(rules.canMove('tables', tables, 3, 1)).toBe(true);
    const items = [{ id: 1, categoryId: 7 }, { id: 2, categoryId: 8 }];
    expect(rules.moveRow('items', items, 1, 1)).toBeNull();
    const options = [{ id: 1, groupId: 1 }, { id: 2, groupId: 1 }];
    expect(rules.moveRow('options', options, 2, -1)).toEqual([2, 1]);
  });

  it('los ingredientes no se ordenan', () => {
    expect(rules.ORDERABLE).not.toContain('ingredients');
    expect(rules.moveRow('ingredients', [{ id: 1 }, { id: 2 }], 1, 1)).toBeNull();
  });
});

describe('modales de zonas y mesas', () => {
  it('son pequeñas y las mesas ponen nombre y asientos en la misma fila (la zona queda arriba)', () => {
    expect(rules.SMALL_MODALS).toEqual(['zones', 'tables', 'stations']);
    expect(rules.ENTITY_UI.stations.fields.map((f) => f.key)).toEqual(['name', 'copies', 'usesScreen']); // el check de la barra va al final
    expect(rules.FIELD_ROWS.tables).toEqual(['name', 'seats']);
    expect(rules.FIELD_ROWS.stations).toEqual(['name', 'copies']);
    // Las copias son un select cerrado de 1 a 5 (no un número libre) y fuera de la lista se rechazan.
    const copies = rules.ENTITY_UI.stations.fields.find((f) => f.key === 'copies');
    expect(copies.options).toEqual([1, 2, 3, 4, 5]);
    expect(rules.validateForm('stations', { name: 'Barra', copies: 50, usesScreen: false })).toHaveProperty('copies');
    expect(rules.validateForm('stations', { name: 'Barra', copies: 3, usesScreen: false })).toEqual({});
    const keys = rules.ENTITY_UI.tables.fields.map((f) => f.key);
    rules.FIELD_ROWS.tables.forEach((k) => expect(keys).toContain(k));
    expect(keys[0]).toBe('zoneId');
  });
});

describe('icono de la categoría', () => {
  it('es opcional y solo acepta los de la lista', () => {
    const ok = { name: 'Bebidas', color: '', icon: '', stationId: 0 };
    expect(rules.validateForm('categories', ok)).toEqual({});
    expect(rules.validateForm('categories', { ...ok, icon: 'cup-hot' })).toEqual({});
    expect(rules.validateForm('categories', { ...ok, icon: 'otro-icono' })).toHaveProperty('icon');
    expect(rules.CATEGORY_ICONS).toContain('cup-hot');
  });
  it('viaja en el payload y se carga al editar', () => {
    expect(rules.buildPayload('categories', { name: 'Bebidas', color: '', icon: 'cup-hot', stationId: 0 }).icon).toBe('cup-hot');
    expect(rules.mapToForm('categories', { id: 3, name: 'Bebidas', icon: 'cake2' }).icon).toBe('cake2');
    expect(rules.initialForm('categories').icon).toBe('');
  });
});

describe('restaurantSettingsRules promociones', () => {
  const valid = () => ({ ...rules.initialForm('promotions'), name: 'Happy hour', percent: '20', timeStart: '16:00', timeEnd: '18:00' });

  it('la pestaña existe, nace con los siete días marcados y las referencias vacías', () => {
    expect(rules.TABS).toContain('promotions');
    const form = rules.initialForm('promotions');
    expect(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].every((day) => form[day] === true)).toBe(true);
    expect(form.percent).toBe('');
    expect(rules.validateForm('promotions', valid())).toEqual({});
  });

  it('porcentaje de 0.01 a 100 con 2 decimales', () => {
    for (const bad of ['', '0', '100.5', '10.123', '-5', 'x']) expect(rules.validateForm('promotions', { ...valid(), percent: bad })).toHaveProperty('percent');
    expect(rules.validateForm('promotions', { ...valid(), percent: '100' })).toEqual({});
  });

  it('exige un día, la franja completa y ordenada, y fechas reales y ordenadas', () => {
    const none = { monday: false, tuesday: false, wednesday: false, thursday: false, friday: false, saturday: false, sunday: false };
    expect(rules.validateForm('promotions', { ...valid(), ...none })).toHaveProperty('monday');
    expect(rules.validateForm('promotions', { ...valid(), timeEnd: '' })).toHaveProperty('timeEnd');
    expect(rules.validateForm('promotions', { ...valid(), timeStart: '', timeEnd: '18:00' })).toHaveProperty('timeStart');
    expect(rules.validateForm('promotions', { ...valid(), timeStart: '18:00', timeEnd: '16:00' })).toHaveProperty('timeEnd');
    expect(rules.validateForm('promotions', { ...valid(), timeStart: '25:00', timeEnd: '26:00' })).toHaveProperty('timeStart');
    expect(rules.validateForm('promotions', { ...valid(), timeStart: '', timeEnd: '' })).toEqual({});
    expect(rules.validateForm('promotions', { ...valid(), dateStart: '2026-02-30' })).toHaveProperty('dateStart');
    expect(rules.validateForm('promotions', { ...valid(), dateStart: '2026-12-10', dateEnd: '2026-12-01' })).toHaveProperty('dateEnd');
    expect(rules.validateForm('promotions', { ...valid(), dateStart: '2026-12-01', dateEnd: '2026-12-31' })).toEqual({});
  });

  it('una categoría o un botón, no los dos, y el payload lleva números y textos recortados', () => {
    expect(rules.validateForm('promotions', { ...valid(), categoryId: 2, itemId: 5 })).toHaveProperty('itemId');
    const payload = rules.buildPayload('promotions', { ...valid(), name: ' Happy hour ', categoryId: '3', itemId: '' });
    expect(payload).toMatchObject({ name: 'Happy hour', percent: 20, categoryId: 3, itemId: 0, monday: true, timeStart: '16:00', dateStart: '' });
  });
});
