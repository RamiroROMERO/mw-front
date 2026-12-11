// Ayuda de Contabilidad > Ajustes > Cuentas Bloqueadas. Reglas de lockedAccountRules.js y de AccountLockService del back.
export default {
  es: {
    title: 'Cuentas Bloqueadas',
    purpose: 'Permite bloquear cuentas contables para que nadie pueda usarlas en las líneas de una partida (cheques, transferencias, partidas de diario y demás documentos de Bancos). Solo quien tenga el permiso de cuentas bloqueadas puede saltarse el bloqueo.',
    steps: [
      'Pulse Bloquear cuenta.',
      'Elija la Cuenta, escriba el Motivo y, si lo desea, un rango de fechas (Desde y Hasta).',
      'Pulse Guardar. La cuenta aparece en la tabla con estado Bloqueada.',
      'Para cambiar motivo o fechas pulse Editar en su fila.',
      'Para dejar de bloquearla pulse Levantar bloqueo y confirme; el bloqueo queda como Levantada en el historial.',
      'Use el filtro Mostrar para ver bloqueadas, levantadas o todas.',
    ],
    fields: [
      { label: 'Cuenta', required: 'yes', description: 'Cuenta contable que se va a bloquear.', note: 'Debe existir; no se puede repetir un bloqueo vigente de la misma cuenta. Al editar no se puede cambiar.' },
      { label: 'Motivo', required: 'yes', description: 'Razón del bloqueo.', note: 'Mínimo 3 y máximo 250 caracteres.' },
      { label: 'Desde (opcional)', required: 'no', description: 'Fecha desde la que rige el bloqueo.', note: 'Si deja las fechas vacías la cuenta queda bloqueada siempre.' },
      { label: 'Hasta (opcional)', required: 'no', description: 'Fecha hasta la que rige el bloqueo.', note: 'No puede ser anterior a la fecha Desde.' },
    ],
    tips: [
      'El bloqueo es exacto por cuenta: no alcanza a sus cuentas hijas.',
      'Levantar un bloqueo no lo borra: queda registrado como Levantada.',
      'Al editar un documento ya guardado solo se revisan las líneas que cambian.',
      'Para bloquear o levantar necesita el permiso de la pantalla.',
    ],
  },
  en: {
    title: 'Locked Accounts',
    purpose: 'Lets you lock ledger accounts so nobody can use them in the lines of an entry (checks, transfers, daily entries and other Banks documents). Only someone with the locked accounts permission can bypass the lock.',
    steps: [
      'Press Lock account.',
      'Choose the Account, write the Reason and, if you wish, a date range (From and To).',
      'Press Save. The account appears in the table with status Locked.',
      'To change the reason or dates press Edit on its row.',
      'To stop locking it press Lift lock and confirm; the lock stays as Lifted in the history.',
      'Use the Show filter to see locked, lifted or all.',
    ],
    fields: [
      { label: 'Account', required: 'yes', description: 'Ledger account to be locked.', note: 'It must exist; an active lock for the same account cannot be repeated. It cannot be changed when editing.' },
      { label: 'Reason', required: 'yes', description: 'Reason for the lock.', note: 'Minimum 3 and maximum 250 characters.' },
      { label: 'From (optional)', required: 'no', description: 'Date from which the lock applies.', note: 'If you leave the dates empty the account is always locked.' },
      { label: 'To (optional)', required: 'no', description: 'Date until which the lock applies.', note: 'It cannot be earlier than the From date.' },
    ],
    tips: [
      'The lock is exact per account: it does not reach its child accounts.',
      'Lifting a lock does not delete it: it stays recorded as Lifted.',
      'When editing an already saved document only the changed lines are checked.',
      'You need the screen permission to lock or lift.',
    ],
  },
};
