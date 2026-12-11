// Ayuda de Hotel > Ajustes > Servicios. Reglas tomadas de las validaciones del front de la pantalla (el módulo Hotel no tiene revisión de back).
export default {
  "es": {
    "title": "Servicios",
    "purpose": "Catálogo de los servicios adicionales que se pueden cargar a una reservación (por ejemplo lavandería o transporte). Se agregan desde la pestaña Otros Servicios de la reservación.",
    "steps": [
      "Escriba el nombre del servicio en el formulario de la izquierda.",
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
        "label": "Precio Unitario",
        "required": "no",
        "description": "Precio del servicio."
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
    "title": "Services",
    "purpose": "Catalog of the extra services that can be charged to a booking (for example laundry or transport). They are added from the Other Services tab of the booking.",
    "steps": [
      "Enter the service name in the form on the left.",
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
        "label": "Price",
        "required": "no",
        "description": "Price of the service."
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
