// Ayuda de Contabilidad > Proceso > Diferidos y Provisiones. Reglas de deferralRules.js y del módulo deferrals del back.
export default {
  es: {
    title: 'Diferidos y Provisiones',
    purpose: 'Administra los gastos pagados por adelantado (diferidos) y las provisiones mensuales, y contabiliza cada mes sus asientos de amortización o devengo.',
    steps: [
      'En la pestaña Diferidos pulse Nuevo, escriba el nombre, las cuentas de gasto y de activo, la fecha de inicio, los meses y el monto total.',
      'En la pestaña Provisiones pulse Nuevo y escriba el monto mensual, la cuenta de gasto, la de pasivo y el rango de vigencia.',
      'En Proceso mensual elija el Mes, revise los asientos del mes y pulse Contabilizar mes. Los asientos ya existentes no se repiten.',
      'Si un asiento ya contabilizado debe corregirse, pulse Deshacer en la lista de asientos contabilizados.',
    ],
    fields: [
      { label: 'Nombre', required: 'yes', description: 'Nombre del elemento.', note: '' },
      { label: 'Cuenta de gasto', required: 'yes', description: 'Cuenta que recibe el gasto de cada mes.', note: 'Debe ser distinta de la otra cuenta.' },
      { label: 'Cuenta de activo', required: 'yes', description: 'Cuenta del diferido de donde se amortiza.', note: 'Solo en diferidos.' },
      { label: 'Cuenta de pasivo', required: 'yes', description: 'Cuenta de la provisión que se devenga.', note: 'Solo en provisiones.' },
      { label: 'Meses', required: 'yes', description: 'Número de cuotas mensuales de 1 a 120.', note: 'La última cuota absorbe el residuo en centavos.' },
      { label: 'Monto mensual', required: 'yes', description: 'Monto fijo que se devenga cada mes.', note: 'Mayor que 0.' },
    ],
    tips: [
      'Los asientos respetan los períodos cerrados y las cuentas bloqueadas, sin excepción. Un elemento con error queda visible y los demás continúan.',
      'La provisión se devenga con fecha del último día del mes anterior y se revierte el día 1 del mes siguiente.',
      'Un elemento con asientos contabilizados solo permite cambiar nombre y descripción.',
      'Solo Lempiras.',
    ],
  },
  en: {
    title: 'Deferrals and Provisions',
    purpose: 'Manages prepaid expenses (deferrals) and monthly provisions, and posts each month their amortization or accrual entries.',
    steps: [
      'On the Deferred tab press New, enter the name, the expense and asset accounts, the start date, the months and the total amount.',
      'On the Provisions tab press New and enter the monthly amount, the expense account, the liability account and the validity range.',
      'On Monthly process choose the Month, review the entries of the month and press Post month. Entries that already exist are not repeated.',
      'If a posted entry must be corrected, press Undo in the list of posted entries.',
    ],
    fields: [
      { label: 'Name', required: 'yes', description: 'Name of the item.', note: '' },
      { label: 'Expense account', required: 'yes', description: 'Account that receives each month expense.', note: 'Must differ from the other account.' },
      { label: 'Asset account', required: 'yes', description: 'Deferred account the amount is amortized from.', note: 'Deferrals only.' },
      { label: 'Liability account', required: 'yes', description: 'Provision account that is accrued.', note: 'Provisions only.' },
      { label: 'Months', required: 'yes', description: 'Number of monthly installments from 1 to 120.', note: 'The last installment absorbs the remainder in cents.' },
      { label: 'Monthly amount', required: 'yes', description: 'Fixed amount accrued each month.', note: 'Greater than 0.' },
    ],
    tips: [
      'Entries respect closed periods and locked accounts, with no exception. A failing item stays visible and the others continue.',
      'The provision is accrued dated the last day of the previous month and reversed on day 1 of the next month.',
      'An item with posted entries only allows changing name and description.',
      'Lempiras only.',
    ],
  },
};
