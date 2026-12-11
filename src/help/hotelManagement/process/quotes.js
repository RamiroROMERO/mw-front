// Ayuda de Hotel > Proceso > Cotizaciones. Reglas tomadas de las validaciones del front de la pantalla (el módulo Hotel no tiene revisión de back).
export default {
  "es": {
    "title": "Cotizaciones",
    "purpose": "Lista de cotizaciones de hospedaje con fecha, cliente, subtotal, descuento, impuestos y total. Cada cotización se arma con una o varias habitaciones y se genera su PDF al guardarla.",
    "steps": [
      "Pulse el botón + (Nuevo) para abrir Agregar/Editar Cotizacion.",
      "Elija la Fecha y el Cliente (o escriba su Identidad, Nombre, Correo y Teléfono).",
      "En Detalle de Reservacion indique las fechas, la Habitación, noches, cantidad de habitaciones y precios, y pulse Agregar Item.",
      "Ajuste los Totales (descuento e impuestos) si corresponde.",
      "Pulse Guardar; se genera el PDF de la cotización. Use el icono de impresora de la fila para volver a verlo."
    ],
    "fields": [
      {
        "label": "Fecha",
        "required": "yes",
        "description": "Fecha de la cotización."
      },
      {
        "label": "Cliente",
        "required": "no",
        "description": "Cliente de Facturación; al elegirlo se llenan sus datos."
      },
      {
        "label": "Nombre",
        "required": "yes",
        "description": "Nombre del cliente de la cotización.",
        "note": "Normalmente se llena al elegir el Cliente; sin nombre no se guarda."
      },
      {
        "label": "Identidad",
        "required": "yes",
        "description": "Identidad o RTN del cliente.",
        "note": "El back exige un valor al crear la cotización; si falta, rechaza el guardado."
      },
      {
        "label": "Correo",
        "required": "no",
        "description": "Correo del cliente."
      },
      {
        "label": "Teléfono",
        "required": "yes",
        "description": "Teléfono del cliente.",
        "note": "El back exige un valor al crear la cotización (máximo 40 caracteres); si falta, rechaza el guardado."
      },
      {
        "label": "Fecha de Registro",
        "required": "yes",
        "description": "Fecha de entrada cotizada."
      },
      {
        "label": "Fecha de Salida",
        "required": "yes",
        "description": "Fecha de salida cotizada.",
        "note": "Con las dos fechas se calculan las noches."
      },
      {
        "label": "Habitación",
        "required": "yes",
        "description": "Habitación a cotizar en cada ítem."
      },
      {
        "label": "Total Noches",
        "required": "yes",
        "description": "Noches del ítem.",
        "note": "Mayor que 0."
      },
      {
        "label": "Cant. Hab.",
        "required": "yes",
        "description": "Cantidad de habitaciones del ítem.",
        "note": "Mayor que 0."
      },
      {
        "label": "Precio Lps.",
        "required": "no",
        "description": "Precio por noche en lempiras; calcula el Precio USD con la Tasa de Cambio."
      },
      {
        "label": "Tasa de Cambio",
        "required": "no",
        "description": "Tasa para convertir a dólares."
      },
      {
        "label": "Precio USD",
        "required": "no",
        "description": "Precio por noche en dólares."
      },
      {
        "label": "Subtotal Lps.",
        "required": "no",
        "description": "Precio x noches x habitaciones; se calcula."
      },
      {
        "label": "Subtotal USD",
        "required": "no",
        "description": "Lo mismo en dólares; se calcula."
      },
      {
        "label": "Notas",
        "required": "no",
        "description": "Observaciones del ítem."
      },
      {
        "label": "% Descuento",
        "required": "no",
        "description": "Porcentaje de descuento; calcula Descuento."
      },
      {
        "label": "% Impuesto",
        "required": "no",
        "description": "Porcentaje de impuesto; calcula Impuesto."
      },
      {
        "label": "Otro % Impuesto",
        "required": "no",
        "description": "Segundo impuesto; calcula Otro Impuesto."
      },
      {
        "label": "Total",
        "required": "no",
        "description": "Subtotal menos descuento más impuestos; se calcula."
      }
    ],
    "tips": [
      "Debe agregar al menos un ítem de habitación; si no, la pantalla avisa que falta el detalle.",
      "Los ítems agregados se pueden editar o eliminar desde la tabla del detalle."
    ]
  },
  "en": {
    "title": "Quotes",
    "purpose": "List of lodging quotes with date, customer, subtotal, discount, taxes and total. Each quote is built from one or more rooms and its PDF is generated when saved.",
    "steps": [
      "Press the + (New) button to open Add/Edit Quote.",
      "Choose the Date and the Customer (or type their Id, Name, Email and Phone).",
      "Under Booking Detail enter the dates, the Room, nights, number of rooms and prices, and press Add Item.",
      "Adjust the Totals (discount and taxes) if needed.",
      "Press Save; the quote PDF is generated. Use the printer icon on the row to see it again."
    ],
    "fields": [
      {
        "label": "Date",
        "required": "yes",
        "description": "Quote date."
      },
      {
        "label": "Customer",
        "required": "no",
        "description": "Billing customer; choosing it fills in their data."
      },
      {
        "label": "Name",
        "required": "yes",
        "description": "Customer name on the quote.",
        "note": "Normally filled in when you choose the Customer; it cannot be saved without a name."
      },
      {
        "label": "Id",
        "required": "yes",
        "description": "Customer identity or tax number.",
        "note": "The back end requires a value when creating the quote; if missing, it rejects the save."
      },
      {
        "label": "Email",
        "required": "no",
        "description": "Customer email."
      },
      {
        "label": "Phone",
        "required": "yes",
        "description": "Customer phone.",
        "note": "The back end requires a value when creating the quote (max 40 characters); if missing, it rejects the save."
      },
      {
        "label": "Check-in Date",
        "required": "yes",
        "description": "Quoted arrival date."
      },
      {
        "label": "Check-out Date",
        "required": "yes",
        "description": "Quoted departure date.",
        "note": "The nights are calculated from both dates."
      },
      {
        "label": "Room",
        "required": "yes",
        "description": "Room to quote on each item."
      },
      {
        "label": "Total Nights",
        "required": "yes",
        "description": "Nights for the item.",
        "note": "Greater than 0."
      },
      {
        "label": "Qty Rooms",
        "required": "yes",
        "description": "Number of rooms for the item.",
        "note": "Greater than 0."
      },
      {
        "label": "Price Lps.",
        "required": "no",
        "description": "Nightly price in lempiras; it calculates Price USD using the Exchange Rate."
      },
      {
        "label": "Exchange Rate",
        "required": "no",
        "description": "Rate used to convert to dollars."
      },
      {
        "label": "Price USD",
        "required": "no",
        "description": "Nightly price in dollars."
      },
      {
        "label": "Subtotal Lps.",
        "required": "no",
        "description": "Price x nights x rooms; calculated."
      },
      {
        "label": "Subtotal USD",
        "required": "no",
        "description": "Same in dollars; calculated."
      },
      {
        "label": "Notes",
        "required": "no",
        "description": "Item remarks."
      },
      {
        "label": "Discount %",
        "required": "no",
        "description": "Discount percentage; calculates Discount."
      },
      {
        "label": "Tax %",
        "required": "no",
        "description": "Tax percentage; calculates Tax."
      },
      {
        "label": "Other Tax %",
        "required": "no",
        "description": "Second tax; calculates Other Tax."
      },
      {
        "label": "Total",
        "required": "no",
        "description": "Subtotal minus discount plus taxes; calculated."
      }
    ],
    "tips": [
      "You must add at least one room item; otherwise the screen warns that the detail is missing.",
      "Added items can be edited or deleted from the detail table."
    ]
  }
};
