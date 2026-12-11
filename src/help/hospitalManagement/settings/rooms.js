// Ayuda de Hospital > Ajustes > Habitaciones. Reglas de hospitalCatalogRules.js y del back (RoomDTO, RoomService).
export default {
  es: {
    title: 'Habitaciones',
    purpose: 'Catálogo de las habitaciones del hospital con su precio unitario. Se asignan a los pacientes hospitalizados.',
    steps: [
      'Escriba el código, el nombre y, si desea, la descripción y el precio unitario.',
      'Pulse Guardar. La habitación aparece en la tabla de la derecha.',
      'Para cambiar una, pulse el lápiz de su fila, modifique y guarde de nuevo.',
      'Para dejar de usarla sin eliminarla, desmarque Activo.',
      'Pulse Nuevo para empezar otra habitación.',
    ],
    fields: [
      { label: 'Código', required: 'yes', description: 'Código corto de la habitación.', note: 'Hasta 10 caracteres. No puede repetirse.' },
      { label: 'Nombre', required: 'yes', description: 'Nombre de la habitación.', note: 'De 3 a 50 caracteres.' },
      { label: 'Descripción', required: 'no', description: 'Detalle libre de la habitación.' },
      { label: 'Precio Unitario', required: 'no', description: 'Precio de la habitación por día.', note: 'Si lo deja vacío vale 0. Debe ser 0 o más, con máximo 2 decimales.' },
      { label: 'Activo', required: 'no', description: 'Si está desmarcado la habitación sigue existiendo pero ya no se ofrece al hospitalizar.' },
    ],
    tips: [
      'El código de una habitación que ya tiene eventos no se puede cambiar.',
      'Una habitación que ya se usó en eventos no se puede eliminar; desactívela con Activo.',
    ],
  },
  en: {
    title: 'Rooms',
    purpose: 'Catalog of the hospital rooms with their unit price. They are assigned to hospitalized patients.',
    steps: [
      'Enter the code, the name and, if you wish, the description and unit price.',
      'Press Save. The room shows in the table on the right.',
      'To change one, press the pencil on its row, edit and save again.',
      'To stop using it without deleting it, uncheck Active.',
      'Press New to start another room.',
    ],
    fields: [
      { label: 'Code', required: 'yes', description: 'Short code of the room.', note: 'Up to 10 characters. It cannot be repeated.' },
      { label: 'Name', required: 'yes', description: 'Name of the room.', note: '3 to 50 characters.' },
      { label: 'Description', required: 'no', description: 'Free detail about the room.' },
      { label: 'Price', required: 'no', description: 'Price of the room per day.', note: 'If left empty it is 0. Must be 0 or more, with at most 2 decimals.' },
      { label: 'Active', required: 'no', description: 'When unchecked the room still exists but is no longer offered when hospitalizing.' },
    ],
    tips: [
      'The code of a room that already has events cannot be changed.',
      'A room already used in events cannot be deleted; deactivate it with Active.',
    ],
  },
};
