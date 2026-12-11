// Ayuda de Activos Fijos > Proceso > Asignación de Activos. Las reglas son las de assignRules.js y las del back (AssignDTO / AssignService, SPEC v2-142-sr).
export default {
  es: {
    title: 'Asignación de Activos',
    purpose: 'Registra a quién y en qué departamento se entrega un activo fijo. Una asignación nace como borrador, se aplica para que quede vigente y se cierra con Desasignar cuando el activo se devuelve.',
    steps: [
      'Pulse Nuevo y use Buscar junto a Activo para elegir el activo disponible.',
      'Indique la fecha, el valor al momento de asignarlo, Asignar a (responsable) y Departamento.',
      'Pulse Guardar. La asignación queda en borrador y aún se puede editar o eliminar.',
      'Pulse Aplicar para dejarla vigente (ya no se puede editar ni eliminar).',
      'Pulse Imprimir para el acta de asignación. Cuando el activo se devuelva, pulse Desasignar, indique la Fecha de Cierre y guarde.',
    ],
    fields: [
      { label: 'Fecha', required: 'yes', description: 'Fecha de la asignación.', note: 'No puede ser futura ni anterior a la fecha de ingreso del activo.' },
      { label: 'Activo', required: 'yes', description: 'Activo que se asigna; se elige con el botón Buscar.', note: 'Solo aparecen activos activos sin una asignación vigente.' },
      { label: 'Valor al Momento de Asignarlo', required: 'yes', description: 'Valor del activo cuando se entrega.', note: 'Mayor que 0, con máximo 2 decimales.' },
      { label: 'Asignar a', required: 'yes', description: 'Responsable que recibe el activo.', note: 'Debe ser un responsable activo.' },
      { label: 'Departamento', required: 'yes', description: 'Área a la que se asigna el activo.', note: 'Debe ser un área activa.' },
      { label: 'Agregados', required: 'no', description: 'Accesorios o componentes que se entregan con el activo.', note: 'Hasta 2000 caracteres.' },
      { label: 'Observaciones', required: 'no', description: 'Notas adicionales.', note: 'Hasta 2000 caracteres.' },
      { label: 'Fecha de Cierre', required: 'yes', description: 'En la ventana Desasignar: fecha en que se devuelve el activo.', note: 'No puede ser futura ni anterior a la fecha de la asignación.' },
      { label: 'Notas de Cierre', required: 'no', description: 'En la ventana Desasignar: comentario de la devolución.', note: 'Hasta 2000 caracteres.' },
    ],
    tips: [
      'Un activo solo puede tener una asignación vigente a la vez.',
      'Una asignación aplicada no se edita ni se elimina; solo se cierra con Desasignar.',
      'Se puede eliminar únicamente un borrador (se pide confirmación).',
    ],
  },
  en: {
    title: 'Asset Assignment',
    purpose: 'Records who a fixed asset is handed to and in which department. An assignment starts as a draft, is applied to become effective, and is closed with Unassign when the asset is returned.',
    steps: [
      'Press New and use Search next to Asset to pick an available asset.',
      'Enter the date, the value at the time of assignment, Assign to (responsible) and Department.',
      'Press Save. The assignment stays as a draft and can still be edited or deleted.',
      'Press Apply to make it effective (it can no longer be edited or deleted).',
      'Press Print for the assignment record. When the asset is returned, press Unassign, enter the Closing Date and save.',
    ],
    fields: [
      { label: 'Date', required: 'yes', description: 'Date of the assignment.', note: 'Cannot be in the future or earlier than the asset entry date.' },
      { label: 'Asset', required: 'yes', description: 'Asset being assigned; chosen with the Search button.', note: 'Only active assets without an effective assignment are listed.' },
      { label: 'Value at Time of Assignment', required: 'yes', description: 'Value of the asset when it is handed over.', note: 'Greater than 0, max 2 decimals.' },
      { label: 'Assign to', required: 'yes', description: 'Responsible receiving the asset.', note: 'Must be an active responsible.' },
      { label: 'Department', required: 'yes', description: 'Area the asset is assigned to.', note: 'Must be an active area.' },
      { label: 'Others Added', required: 'no', description: 'Accessories or components handed over with the asset.', note: 'Up to 2000 characters.' },
      { label: 'Notes', required: 'no', description: 'Additional notes.', note: 'Up to 2000 characters.' },
      { label: 'Closing Date', required: 'yes', description: 'In the Unassign window: date the asset is returned.', note: 'Cannot be in the future or earlier than the assignment date.' },
      { label: 'Closing Notes', required: 'no', description: 'In the Unassign window: comment on the return.', note: 'Up to 2000 characters.' },
    ],
    tips: [
      'An asset can only have one effective assignment at a time.',
      'An applied assignment cannot be edited or deleted; it is only closed with Unassign.',
      'Only a draft can be deleted (confirmation is requested).',
    ],
  },
};
