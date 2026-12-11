// Ayuda de Hotel > Ajustes > Habitaciones. Reglas tomadas de las validaciones del front de la pantalla (el módulo Hotel no tiene revisión de back).
export default {
  "es": {
    "title": "Habitaciones",
    "purpose": "Lista de las habitaciones del hotel con su tipo, nivel, tarifa, capacidad y estado. Desde aquí se crean y editan las habitaciones con sus servicios y fotos.",
    "steps": [
      "Pulse el botón + (Nuevo) de la tabla para abrir Agregar/Editar Habitaciones.",
      "Complete los datos en Detalle de la Habitacion; marque los Servicios que incluye.",
      "Si desea, agregue fotos en la Galeria.",
      "Pulse Guardar. La habitación aparece en la tabla.",
      "Para editar, pulse el lápiz de su fila; para ver sus fotos, pulse el ojo."
    ],
    "fields": [
      {
        "label": "Nombre",
        "required": "no",
        "description": "Nombre o número con el que se identifica la habitación."
      },
      {
        "label": "Tipo",
        "required": "yes",
        "description": "Tipo de habitación, tomado del catálogo Tipos de Habitaciones."
      },
      {
        "label": "Nivel",
        "required": "no",
        "description": "Nivel o piso de la habitación."
      },
      {
        "label": "Plan de Comidas",
        "required": "no",
        "description": "Plan de alimentación que incluye la habitación."
      },
      {
        "label": "Numero de Camas",
        "required": "no",
        "description": "Cantidad de camas de la habitación."
      },
      {
        "label": "Tarifa Estandar",
        "required": "yes",
        "description": "Tarifa por noche que se propone en las reservaciones.",
        "note": "Debe ser mayor que 0."
      },
      {
        "label": "Tarifa Corporativa",
        "required": "no",
        "description": "Tarifa por noche para clientes corporativos."
      },
      {
        "label": "Notas",
        "required": "no",
        "description": "Observaciones de la habitación."
      },
      {
        "label": "Capacidad",
        "required": "no",
        "description": "Cantidad máxima de personas.",
        "note": "En una reservación, los adultos no pueden superar esta capacidad."
      },
      {
        "label": "Estado",
        "required": "yes",
        "description": "Estado de la habitación, tomado del catálogo Estados de Habitaciones."
      },
      {
        "label": "Servicios",
        "required": "no",
        "description": "Casillas con los servicios que incluye la habitación."
      },
      {
        "label": "Galeria",
        "required": "no",
        "description": "Fotos de la habitación; puede agregar varias y eliminar las ya guardadas."
      }
    ],
    "tips": [
      "Cree primero los tipos, niveles, planes y estados en sus catálogos para poder elegirlos aquí.",
      "Sin Tipo, Tarifa Estandar y Estado la habitación no se guarda."
    ]
  },
  "en": {
    "title": "Rooms",
    "purpose": "List of the hotel rooms with type, level, rate, capacity and status. Rooms are created and edited here with their services and photos.",
    "steps": [
      "Press the + (New) button on the table to open Add/Edit Rooms.",
      "Fill in the data under Room details; check the Services it includes.",
      "If you wish, add photos in the Galeria.",
      "Press Save. The room shows in the table.",
      "To edit, press the pencil on its row; to see its photos, press the eye."
    ],
    "fields": [
      {
        "label": "Name",
        "required": "no",
        "description": "Name or number that identifies the room."
      },
      {
        "label": "Type",
        "required": "yes",
        "description": "Room type, taken from the Room Types catalog."
      },
      {
        "label": "Level",
        "required": "no",
        "description": "Level or floor of the room."
      },
      {
        "label": "Meal Plan",
        "required": "no",
        "description": "Meal plan included with the room."
      },
      {
        "label": "Bed Number",
        "required": "no",
        "description": "Number of beds in the room."
      },
      {
        "label": "Standard Rate",
        "required": "yes",
        "description": "Nightly rate proposed on bookings.",
        "note": "Must be greater than 0."
      },
      {
        "label": "Corporate Rate",
        "required": "no",
        "description": "Nightly rate for corporate customers."
      },
      {
        "label": "Notes",
        "required": "no",
        "description": "Room remarks."
      },
      {
        "label": "Capacity",
        "required": "no",
        "description": "Maximum number of people.",
        "note": "On a booking, adults cannot exceed this capacity."
      },
      {
        "label": "Status",
        "required": "yes",
        "description": "Room status, taken from the Room Status catalog."
      },
      {
        "label": "Services",
        "required": "no",
        "description": "Checkboxes with the services the room includes."
      },
      {
        "label": "Galeria",
        "required": "no",
        "description": "Photos of the room; you can add several and remove the ones already saved."
      }
    ],
    "tips": [
      "Create the types, levels, meal plans and statuses in their catalogs first so you can choose them here.",
      "Without Type, Standard Rate and Status the room is not saved."
    ]
  }
};
