// Ayuda de Ajustes > Cuentas de usuario > Usuarios. Reglas de UserDTO / UserService (v2-163-sr) y de users/Content.jsx.
export default {
  es: {
    title: 'Usuarios',
    purpose: 'Lista y mantiene las cuentas de las personas que usan el sistema. Aquí se crean los usuarios con su acceso y contraseña inicial; sus permisos, rol y opciones de caja o ventas se configuran en el perfil del usuario.',
    steps: [
      'Solo un administrador del sistema puede crear usuarios; los demás con la pantalla Usuarios solo editan.',
      'Escriba el Nombre, el Nombre de Usuario (acceso), el Correo, la Contraseña y elija el Tipo de usuario.',
      'Pulse Guardar. El usuario aparece en la tabla.',
      'Para modificar uno, use el lápiz de su fila; deje la Contraseña vacía si no quiere cambiarla.',
      'Para restablecer la contraseña de otro (solo administradores), use la llave de su fila y confirme: el sistema genera una temporal y la muestra una sola vez para copiarla y enviarla. El usuario deberá cambiarla al entrar.',
      'Si otro usuario perdió su teléfono, use el ícono de teléfono de su fila (solo administradores) para restablecer su verificación en dos pasos.',
      'Para configurar sus permisos, rol, cajero o vendedor, abra su perfil desde la tabla.',
      'Para desactivar un usuario, use el ícono de eliminar de su fila. Pulse Nuevo para empezar otro.',
    ],
    fields: [
      { label: 'Nombre', required: 'yes', description: 'Nombre completo del usuario.', note: 'De 3 a 40 caracteres.' },
      { label: 'Nombre de Usuario', required: 'yes', description: 'Acceso con el que inicia sesión.', note: 'De 3 a 40 caracteres, sin espacios. No puede repetirse.' },
      { label: 'Correo', required: 'yes', description: 'Correo electrónico del usuario.', note: 'Debe ser válido; hasta 45 caracteres. No puede repetirse.' },
      { label: 'Contraseña', required: 'conditional', description: 'Contraseña inicial del usuario.', note: 'Obligatoria al crear; mínimo 12 caracteres, sin el nombre de usuario ni palabras comunes. Al editar, déjela vacía para conservar la actual.' },
      { label: 'Tipo de usuario', required: 'yes', description: 'Tipo al que pertenece el usuario.', note: 'Debe existir y estar activo.' },
      { label: 'Activo', required: 'no', description: 'Si lo desmarca, el usuario no puede entrar al sistema y pierde todos sus accesos y su rol.', note: 'No puede desactivarse a sí mismo y debe quedar al menos un administrador del sistema activo.' },
    ],
    tips: [
      'La contraseña se guarda cifrada y nunca se muestra; el usuario la cambia desde su perfil y un administrador puede restablecerla.',
      'Eliminar solo desactiva al usuario; sus registros anteriores se conservan.',
      'Al desactivarlo se le quitan todos los accesos y el rol; si lo activa de nuevo, hay que asignárselos otra vez.',
      'Solo un administrador del sistema puede dar o quitar esa condición, y solo un administrador puede modificar o desactivar a otro.',
    ],
  },
  en: {
    title: 'Users',
    purpose: 'Lists and maintains the accounts of the people who use the system. Users are created here with their login and initial password; their permissions, role and cashier or sales options are set in the user profile.',
    steps: [
      'Only a system administrator can create users; others with the Users screen can only edit.',
      'Enter the Name, User Name (login), Email, Password and choose the User Type.',
      'Press Save. The user appears in the table.',
      'To edit one, use the pencil on its row; leave Password empty if you do not want to change it.',
      'To reset someone else\'s password (administrators only), use the key on their row and confirm: the system generates a temporary one and shows it once so you can copy and send it. The user must change it at next sign in.',
      'If another user lost their phone, use the phone icon on their row (administrators only) to reset their two-step verification.',
      'To set their permissions, role, cashier or seller options, open their profile from the table.',
      'To deactivate a user, use the delete icon on its row. Press New to start another.',
    ],
    fields: [
      { label: 'Name', required: 'yes', description: 'Full name of the user.', note: '3 to 40 characters.' },
      { label: 'User Name', required: 'yes', description: 'Login the user signs in with.', note: '3 to 40 characters, no spaces. It cannot be repeated.' },
      { label: 'Email', required: 'yes', description: 'Email address of the user.', note: 'Must be valid; up to 45 characters. It cannot be repeated.' },
      { label: 'Password', required: 'conditional', description: 'Initial password of the user.', note: 'Required when creating; at least 12 characters, without the user name or common words. When editing, leave it empty to keep the current one.' },
      { label: 'User Type', required: 'yes', description: 'Type the user belongs to.', note: 'Must exist and be active.' },
      { label: 'Active', required: 'no', description: 'If unchecked, the user cannot sign in and loses all accesses and the role.', note: 'You cannot deactivate yourself and at least one active system administrator must remain.' },
    ],
    tips: [
      'The password is stored encrypted and never shown; the user changes it from their profile and an administrator can reset it.',
      'Delete only deactivates the user; their earlier records are kept.',
      'Only a system administrator can grant or remove that condition, and only an administrator can edit or deactivate another one.',
      'Deactivating a user removes all accesses and the role; if you activate the user again, they must be assigned again.',
    ],
  },
};
