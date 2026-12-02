// Mismo criterio en Traslados, Requisiciones y Reintegros: `applyTo` se guarda como el texto real
// ('Inventario'/'Costo'/'Gasto') tanto en el estado del formulario como en el back, sin capa de traducción numérica
// (SimpleSelect sí soporta valores string, a diferencia de RadioGroup/RadioButton que compara con validInt).
export const ACCOUNT_BY_APPLY_TO = {
  Inventario: 'invCtaCode',
  Costo: 'costCtaCode',
  Gasto: 'expenseCtaCode'
};

// Completa las cuentas que el formulario necesita al cargar un documento de la familia (traslados, requisiciones, reintegros y ajustes).
// Un reintegro a proveedor no tiene centro de destino: su contra-cuenta es la cuenta por pagar del proveedor.
export const withAccountCodes = (header) => {
  const accountField = ACCOUNT_BY_APPLY_TO[header.applyTo] || 'invCtaCode';
  return {
    ...header,
    originCtaCode: header.invStore ? header.invStore.invCtaCode : '',
    assignCtaCode: header.invAssign ? header.invAssign[accountField] : (header.providerData ? header.providerData.payableCtaCode : '')
  };
};
