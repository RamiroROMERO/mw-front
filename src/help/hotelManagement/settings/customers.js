// Ayuda de Hotel > Ajustes > Clientes. Reglas tomadas de las validaciones del front de la pantalla (el módulo Hotel no tiene revisión de back).
export default {
  "es": {
    "title": "Clientes",
    "purpose": "Clientes del hotel con sus datos generales, de crédito, dirección y contactos. Estos clientes se eligen luego en las reservaciones.",
    "steps": [
      "Pulse el botón + (Nuevo) de la tabla para abrir Agregar/Editar Cliente.",
      "Complete los Datos Generales (Rtn, Nombre y Teléfono son obligatorios).",
      "Si el cliente tiene crédito, marque Tiene Credito e indique los días.",
      "Complete Dirección y la Informacion de Contacto si la tiene.",
      "Pulse Guardar. Para editar use el lápiz de la fila; para deshabilitar, la equis."
    ],
    "fields": [
      {
        "label": "Rtn",
        "required": "yes",
        "description": "Número de identificación tributaria o de identidad del cliente.",
        "note": "Mínimo 5 caracteres."
      },
      {
        "label": "Nombre",
        "required": "yes",
        "description": "Nombre del cliente.",
        "note": "Mínimo 5 caracteres."
      },
      {
        "label": "Razon Social",
        "required": "no",
        "description": "Nombre legal si es una empresa."
      },
      {
        "label": "Género",
        "required": "no",
        "description": "Género del cliente."
      },
      {
        "label": "Empresa",
        "required": "no",
        "description": "Empresa a la que pertenece el cliente."
      },
      {
        "label": "Teléfono",
        "required": "yes",
        "description": "Teléfono principal.",
        "note": "Mínimo 5 caracteres."
      },
      {
        "label": "Teléfono 2",
        "required": "no",
        "description": "Teléfono alterno."
      },
      {
        "label": "Correo",
        "required": "no",
        "description": "Correo electrónico."
      },
      {
        "label": "Tipo",
        "required": "no",
        "description": "Empresa o Persona Natural.",
        "note": "Por defecto Persona Natural."
      },
      {
        "label": "Notas",
        "required": "no",
        "description": "Observaciones del cliente."
      },
      {
        "label": "Tiene Credito",
        "required": "no",
        "description": "Indica si se le otorga crédito."
      },
      {
        "label": "Dias Credito",
        "required": "conditional",
        "description": "Días de crédito que se le dan.",
        "note": "Tiene sentido solo cuando Tiene Credito está marcado."
      },
      {
        "label": "Activo",
        "required": "no",
        "description": "Si se desmarca, el cliente deja de estar activo."
      },
      {
        "label": "Tipo Impuesto",
        "required": "no",
        "description": "Tipo de impuesto que aplica al cliente."
      },
      {
        "label": "Pais",
        "required": "no",
        "description": "País del cliente."
      },
      {
        "label": "Ciudad",
        "required": "no",
        "description": "Dos líneas libres para la ciudad."
      },
      {
        "label": "Dirección exacta",
        "required": "no",
        "description": "Dirección completa."
      },
      {
        "label": "Codigo Postal",
        "required": "no",
        "description": "Código postal."
      },
      {
        "label": "Informacion de Contacto",
        "required": "no",
        "description": "Nombre, Teléfono y Correo de hasta dos personas de contacto."
      }
    ],
    "tips": [
      "Los clientes deshabilitados siguen en el historial pero ya no se usan."
    ]
  },
  "en": {
    "title": "Customers",
    "purpose": "Hotel customers with their general data, credit, address and contacts. These customers are then chosen on bookings.",
    "steps": [
      "Press the + (New) button on the table to open Add/Edit Customer.",
      "Fill in the General Data (Rtn, Name and Phone are required).",
      "If the customer has credit, check Have Credit and enter the days.",
      "Fill in Address and Contact Information if available.",
      "Press Save. To edit use the row pencil; to disable, the cross."
    ],
    "fields": [
      {
        "label": "Rtn",
        "required": "yes",
        "description": "Tax or identity number of the customer.",
        "note": "At least 5 characters."
      },
      {
        "label": "Name",
        "required": "yes",
        "description": "Customer name.",
        "note": "At least 5 characters."
      },
      {
        "label": "Company Name",
        "required": "no",
        "description": "Legal name if it is a company."
      },
      {
        "label": "Gender",
        "required": "no",
        "description": "Gender of the customer."
      },
      {
        "label": "Company",
        "required": "no",
        "description": "Company the customer belongs to."
      },
      {
        "label": "Phone",
        "required": "yes",
        "description": "Main phone.",
        "note": "At least 5 characters."
      },
      {
        "label": "Phone 2",
        "required": "no",
        "description": "Alternate phone."
      },
      {
        "label": "Email",
        "required": "no",
        "description": "Email address."
      },
      {
        "label": "Type",
        "required": "no",
        "description": "Company or Natural Person.",
        "note": "Natural Person by default."
      },
      {
        "label": "Notes",
        "required": "no",
        "description": "Customer remarks."
      },
      {
        "label": "Have Credit",
        "required": "no",
        "description": "Indicates whether credit is granted."
      },
      {
        "label": "Credit Days",
        "required": "conditional",
        "description": "Credit days granted.",
        "note": "Only meaningful when Have Credit is checked."
      },
      {
        "label": "Active",
        "required": "no",
        "description": "When unchecked the customer is no longer active."
      },
      {
        "label": "Tax Type",
        "required": "no",
        "description": "Tax type that applies to the customer."
      },
      {
        "label": "Country",
        "required": "no",
        "description": "Customer country."
      },
      {
        "label": "City",
        "required": "no",
        "description": "Two free lines for the city."
      },
      {
        "label": "Exact address",
        "required": "no",
        "description": "Full address."
      },
      {
        "label": "Zip Code",
        "required": "no",
        "description": "Postal code."
      },
      {
        "label": "Contact Information",
        "required": "no",
        "description": "Name, Phone and Email of up to two contact people."
      }
    ],
    "tips": [
      "Disabled customers stay in the history but are no longer used."
    ]
  }
};
