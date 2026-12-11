// Ayuda de Hotel > Ajustes > Canales de Reservación. Reglas tomadas de las validaciones del front de la pantalla (el módulo Hotel no tiene revisión de back).
export default {
  "es": {
    "title": "Canales de Reservación",
    "purpose": "Catálogo de los medios por los que llega una reservación (por ejemplo teléfono, correo o una agencia). Se elige en cada reservación.",
    "steps": [
      "Escriba el nombre en el formulario de la izquierda.",
      "Pulse Guardar. El registro aparece en la tabla de la derecha.",
      "Para cambiar uno, pulse el lápiz de su fila, modifique y guarde de nuevo.",
      "Para deshabilitar uno, pulse la equis roja de su fila y confirme.",
      "Pulse Nuevo para limpiar el formulario y empezar otro registro."
    ],
    "fields": [
      {
        "label": "Nombre",
        "required": "yes",
        "description": "Nombre con el que se mostrará en las pantallas de Hotel.",
        "note": "Mínimo 5 caracteres."
      },
      {
        "label": "Activo",
        "required": "no",
        "description": "Si se desmarca, el registro se conserva pero ya no se ofrece."
      }
    ],
    "tips": [
      "La tabla tiene búsqueda y paginación; use el cuadro de búsqueda para encontrar un registro.",
      "Deshabilitar no borra el registro: solo deja de estar activo."
    ]
  },
  "en": {
    "title": "Booking Channels",
    "purpose": "Catalog of the ways a booking arrives (for example phone, email or an agency). It is chosen on each booking.",
    "steps": [
      "Enter the name in the form on the left.",
      "Press Save. The record shows in the table on the right.",
      "To change one, press the pencil on its row, edit and save again.",
      "To disable one, press the red cross on its row and confirm.",
      "Press New to clear the form and start another record."
    ],
    "fields": [
      {
        "label": "Name",
        "required": "yes",
        "description": "Name shown in the Hotel screens.",
        "note": "At least 5 characters."
      },
      {
        "label": "Active",
        "required": "no",
        "description": "When unchecked the record is kept but no longer offered."
      }
    ],
    "tips": [
      "The table has search and paging; use the search box to find a record.",
      "Disabling does not delete the record: it just stops being active."
    ]
  }
};
