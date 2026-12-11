// Ayuda de Hotel > Proceso > Reservaciones. Reglas tomadas de las validaciones del front de la pantalla (el módulo Hotel no tiene revisión de back).
export default {
  "es": {
    "title": "Reservaciones",
    "purpose": "Lista de las reservaciones del hotel con fechas, cliente, habitación, noches, personas, canal y estado. Desde aquí se crean reservaciones y se administran sus servicios, pagos y estados.",
    "steps": [
      "Pulse el botón + (Nuevo) para abrir Reservacion.",
      "En Datos Generales elija Fecha, Cliente, Habitación, las fechas de registro y salida, Adultos y los demás datos; el total de noches y el costo se calculan solos.",
      "Pulse Guardar. Al guardar, la habitación pasa a ocupada.",
      "Para una reservación existente, pulse el icono de lista de su fila y use las pestañas Otros Servicios y Resumen de Pagos (botón + para agregar un servicio o un pago).",
      "Cambie el estado con Actualizar Estado y el estado del pago con Actualizar Pago."
    ],
    "fields": [
      {
        "label": "Fecha",
        "required": "yes",
        "description": "Fecha de la reservación."
      },
      {
        "label": "Cliente",
        "required": "yes",
        "description": "Cliente de Facturación que reserva.",
        "note": "Al elegirlo se muestran su Correo y Teléfono."
      },
      {
        "label": "Habitación",
        "required": "yes",
        "description": "Habitación reservada; trae su tipo, camas, tarifa, capacidad y servicios."
      },
      {
        "label": "Fecha de Registro",
        "required": "yes",
        "description": "Fecha de entrada (check-in)."
      },
      {
        "label": "Fecha de Salida",
        "required": "yes",
        "description": "Fecha de salida (check-out)."
      },
      {
        "label": "Total Noches",
        "required": "yes",
        "description": "Noches de la estadía; se calcula con las dos fechas.",
        "note": "Debe ser mayor que 0."
      },
      {
        "label": "Tarifa",
        "required": "yes",
        "description": "Tarifa por noche; se propone la de la habitación.",
        "note": "Debe ser mayor que 0. Cambiarla recalcula el costo."
      },
      {
        "label": "Adultos",
        "required": "yes",
        "description": "Cantidad de adultos.",
        "note": "Mayor que 0 y sin pasar la capacidad de la habitación."
      },
      {
        "label": "Niños",
        "required": "no",
        "description": "Cantidad de niños."
      },
      {
        "label": "Notas",
        "required": "no",
        "description": "Observaciones de la reservación."
      },
      {
        "label": "Canal de Reservacion",
        "required": "no",
        "description": "Medio por el que llegó la reservación."
      },
      {
        "label": "Estado",
        "required": "yes",
        "description": "Estado de la reservación y estado del pago, de sus catálogos (Estados de Reservacion y Estados de Pagos).",
        "note": "El mismo rótulo se usa en las dos secciones; ambos son obligatorios."
      },
      {
        "label": "Total Costo",
        "required": "no",
        "description": "Costo de las noches más los servicios; solo se muestra."
      },
      {
        "label": "Total Pagado",
        "required": "no",
        "description": "Suma de los pagos registrados; solo se muestra."
      },
      {
        "label": "Pago Pendiente",
        "required": "no",
        "description": "Diferencia por pagar; solo se muestra."
      }
    ],
    "tips": [
      "Otros Servicios y Resumen de Pagos solo aparecen después de guardar la reservación.",
      "Al marcar la reservación como cancelada, con check-out o no se presentó, la habitación vuelve a disponible.",
      "Al pasar a registro de entrada (check-in) se programa la reservación en el calendario."
    ]
  },
  "en": {
    "title": "Reservations",
    "purpose": "List of the hotel bookings with dates, customer, room, nights, people, channel and status. Bookings are created here and their services, payments and statuses are managed.",
    "steps": [
      "Press the + (New) button to open Reservation.",
      "Under General Data choose Date, Customer, Room, the check-in and check-out dates, Adults and the other data; total nights and cost are calculated for you.",
      "Press Save. On saving, the room becomes occupied.",
      "For an existing booking, press the list icon on its row and use the Other Services and Payment Summary tabs (+ button to add a service or a payment).",
      "Change the status with Update Status and the payment status with Update Payment."
    ],
    "fields": [
      {
        "label": "Date",
        "required": "yes",
        "description": "Booking date."
      },
      {
        "label": "Customer",
        "required": "yes",
        "description": "Billing customer making the booking.",
        "note": "Choosing it shows their Email and Phone."
      },
      {
        "label": "Room",
        "required": "yes",
        "description": "Room booked; brings its type, beds, rate, capacity and services."
      },
      {
        "label": "Check-in Date",
        "required": "yes",
        "description": "Arrival date."
      },
      {
        "label": "Check-out Date",
        "required": "yes",
        "description": "Departure date."
      },
      {
        "label": "Total Nights",
        "required": "yes",
        "description": "Nights of the stay; calculated from the two dates.",
        "note": "Must be greater than 0."
      },
      {
        "label": "Rate",
        "required": "yes",
        "description": "Nightly rate; the room rate is proposed.",
        "note": "Must be greater than 0. Changing it recalculates the cost."
      },
      {
        "label": "Adults",
        "required": "yes",
        "description": "Number of adults.",
        "note": "Greater than 0 and not above the room capacity."
      },
      {
        "label": "Child",
        "required": "no",
        "description": "Number of children."
      },
      {
        "label": "Notes",
        "required": "no",
        "description": "Booking remarks."
      },
      {
        "label": "Booking Channel",
        "required": "no",
        "description": "Way the booking arrived."
      },
      {
        "label": "Status",
        "required": "yes",
        "description": "Booking status and payment status, from their catalogs (Booking Status and Payment Status).",
        "note": "The same label is used in both sections; both are required."
      },
      {
        "label": "Total Cost",
        "required": "no",
        "description": "Cost of the nights plus services; display only."
      },
      {
        "label": "Total Paid",
        "required": "no",
        "description": "Sum of registered payments; display only."
      },
      {
        "label": "Pending Payment",
        "required": "no",
        "description": "Amount still to pay; display only."
      }
    ],
    "tips": [
      "Other Services and Payment Summary only appear after the booking is saved.",
      "When the booking is marked cancelled, checked out or no-show, the room becomes available again.",
      "Moving to check-in schedules the booking on the calendar."
    ]
  }
};
