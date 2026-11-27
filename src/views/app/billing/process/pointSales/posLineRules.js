// Línea de la venta del POS (modal "Agregar Producto", como las Cotizaciones): se busca el producto, se elige y en el modal se digita cantidad, precio y descuento. Puro, sin
// DB ni React. Los importes son informativos: el back recalcula líneas, impuestos y totales al cobrar y es quien valida el precio (permiso de editar precio del cajero),
// el impuesto (el del producto o exento), el descuento del catálogo y el lote.
import { validFloat, validInt } from '@Helpers/Utils';
import { fromSearchRow } from './posCaptureRules';

const num = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

/** Valores de una línea (fórmula del POS, a 2 decimales): subtotal = cant x precio; descuento = subtotal x %; ISV = (subtotal - descuento) x %; total. */
export const calculatePosLine = ({ qty, price, discountPercent, taxPercent }) => {
  const subtotal = validFloat(num(qty) * num(price));
  const discountValue = validFloat((num(discountPercent) * subtotal) / 100);
  const taxValue = validFloat((num(taxPercent) * (subtotal - discountValue)) / 100);
  return { subtotal, discountValue, taxValue, total: validFloat(subtotal - discountValue + taxValue) };
};

/** Precio inicial: el del tipo de precio del área (1 mínimo, 2 medio, 3 máximo); con otro tipo, el sugerido del producto y, si no lo hay, el medio. */
export const defaultPrice = ({ min, med, max, suggestedPrice }, typePrice) => {
  const type = validInt(typePrice);
  if (type === 1) return validFloat(min);
  if (type === 3) return validFloat(max);
  if (type === 2) return validFloat(med);
  return num(suggestedPrice) > 0 ? validFloat(suggestedPrice) : validFloat(med);
};

/** Línea nueva desde una fila del buscador (una fila por unidad de venta): cantidad 1, el precio del tipo de precio y los tres precios disponibles. */
export const lineFromProductRow = (searchRow, typePrice) => {
  const item = fromSearchRow(searchRow);
  const line = {
    productCode: item.productCode,
    description: item.productName,
    unitProd: item.undoutName,
    unitedOut: item.undoutName,
    productTax: validFloat(item.taxPercent),
    taxPercent: validFloat(item.taxPercent),
    qty: 1,
    price: defaultPrice(item, typePrice),
    priceLocalMin: validFloat(item.min),
    priceLocalMid: validFloat(item.med),
    priceLocalMax: validFloat(item.max),
    discountPercent: 0,
    discountId: 0,
    discountValue: 0,
    unitedCoste: item.costValue,
    // Factor de la unidad de venta (Caja = 5 unidades): el kardex rebaja qty x qtyDist.
    qtyDist: validFloat(item.valChange) > 0 ? validFloat(item.valChange) : 1,
    haveComiss: item.paymentComiss,
    productType: validInt(item.typeId),
    stock: item.stock,
    lotCode: '',
    expirationDate: ''
  };
  return { ...line, ...calculatePosLine(line) };
};

/** Los precios del producto que se pueden elegir (mínimo, medio y máximo), sin repetir y mayores a 0. */
export const priceChoices = (line) => [...new Set([line.priceLocalMin, line.priceLocalMid, line.priceLocalMax].map(num).filter((value) => value > 0))];

/** Descuento digitado como valor: se convierte a porcentaje del subtotal (0 si no hay subtotal). */
export const discountPercentFromValue = (value, subtotal) => (num(subtotal) > 0 ? validFloat((num(value) * 100) / num(subtotal)) : 0);

/** Primer error de la línea (id de traducción) o null: cantidad y precio mayores a 0 y descuento entre 0 y 100. */
export const validatePosLine = (line) => {
  if (!line.productCode) return 'page.quotes.error.line.product';
  if (!(num(line.qty) > 0) || validFloat(line.qty) !== num(line.qty)) return 'page.quotes.error.line.qty';
  if (!(num(line.price) > 0)) return 'page.quotes.error.line.price';
  if (num(line.discountPercent) < 0 || num(line.discountPercent) > 100) return 'page.quotes.error.line.discount';
  return null;
};

/** ¿La cantidad pedida (por el factor de la unidad) supera la existencia? Solo con control de existencias y para productos (los servicios no tienen). */
export const exceedsStock = ({ controlStock, line }) => {
  if (!controlStock || validInt(line.productType) === 2 || line.stock === undefined || line.stock === null || line.stock === '') return null;
  const needed = num(line.qty) * (num(line.qtyDist) || 1);
  return needed > num(line.stock) ? Math.max(0, num(line.stock)) : null;
};

const sum = (list, key) => list.map((item) => validFloat(item[key])).reduce((prev, curr) => prev + curr, 0);

/** Línea del detalle de la venta (lo que la tabla muestra y el cobro envía) con el contexto de la venta: área, almacén, tipo de precio y vendedor. */
export const buildDetail = (line, { id, areaId, storeId, typePrice, sellerCode = '' }) => ({
  id,
  productCode: line.productCode,
  description: line.description,
  qty: validFloat(line.qty),
  price: validFloat(line.price),
  subtotal: validFloat(line.subtotal),
  discountPercent: validFloat(line.discountPercent),
  discountId: validInt(line.discountId),
  discountValue: validFloat(line.discountValue),
  subtotTaxValue: validFloat(line.taxValue > 0 ? line.subtotal : 0),
  subTotExeValue: validFloat(line.taxValue === 0 ? line.subtotal : 0),
  taxPercent: validFloat(line.taxPercent),
  taxValue: validFloat(line.taxValue),
  total: validFloat(line.total),
  areaId: validInt(areaId),
  storeId: validInt(storeId),
  unitedCoste: validFloat(line.unitedCoste),
  typePrice: validInt(typePrice),
  sellerCode,
  qtyDist: validFloat(line.qtyDist),
  unitedOut: line.unitedOut,
  haveComiss: validInt(line.haveComiss),
  productType: validInt(line.productType),
  lotCode: line.lotCode || '',
  expirationDate: line.expirationDate || ''
});

/** Totales de la venta al sumar una línea (los mismos del formulario anterior): con documento exonerado el ISV pasa a exonerado y no suma al total. */
export const totalsWithLine = (details, detail, documentExo) => {
  const taxedValue = detail.taxValue > 0 ? detail.subtotal : 0;
  const exemptValue = detail.taxValue === 0 ? detail.subtotal : 0;
  const sumTaxed = sum(details, 'subtotTaxValue');
  const sumTaxes = sum(details, 'taxValue');
  const exonerated = documentExo === true || documentExo === 1;
  return {
    subTotalValue: validFloat(detail.subtotal) + sum(details, 'subtotal'),
    discountValue: validFloat(detail.discountValue) + sum(details, 'discountValue'),
    subTotExeValue: validFloat(exemptValue) + sum(details, 'subTotExeValue'),
    subTotExoValue: exonerated ? validFloat(taxedValue) + sumTaxed : 0,
    subtotTaxValue: exonerated ? 0 : validFloat(taxedValue) + sumTaxed,
    taxValue: exonerated ? 0 : validFloat(detail.taxValue) + sumTaxes,
    total: exonerated ? (validFloat(detail.total) + sum(details, 'total')) - (sumTaxes + validFloat(detail.taxValue)) : validFloat(detail.total) + sum(details, 'total')
  };
};
