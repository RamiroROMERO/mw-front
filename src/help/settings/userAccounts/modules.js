// Ayuda de Ajustes > Cuentas de usuario > Módulos y privilegios (catálogo). Reglas de modules/Content.jsx y ModalPrivileges.jsx; escribir exige 20.01.010 (v2-164-sr).
export default {
  es: {
    title: 'Módulos y Privilegios',
    purpose: 'Es el catálogo de módulos del sistema y de los privilegios (pantallas y permisos especiales) de cada uno. Los privilegios de este catálogo son los que después se asignan a los usuarios y a los roles en Asignar Accesos.',
    steps: [
      'Escriba el Código y el Nombre del módulo y pulse Guardar.',
      'Para modificar un módulo, use el lápiz de su fila.',
      'Para ver o crear sus privilegios, pulse Privilegios en la fila del módulo.',
      'En la ventana de privilegios escriba el Código y el Nombre, elija el Tipo (Ajustes, Proceso o Reportes) y la Clasificación (General o Admin), y pulse Guardar.',
      'Pulse Salir para cerrar la ventana.',
    ],
    fields: [
      { label: 'Código', required: 'yes', description: 'Código del módulo (o del privilegio, en la ventana de privilegios).', note: 'Es el identificador con el que se asigna; no lo cambie si ya hay usuarios con ese acceso.' },
      { label: 'Nombre', required: 'yes', description: 'Nombre del módulo o privilegio, tal como se verá al asignarlo.' },
      { label: 'Activo', required: 'no', description: 'Si lo desmarca, el módulo o privilegio deja de ofrecerse.' },
      { label: 'Tipo', required: 'yes', description: 'Solo en privilegios: sección de la pantalla (Ajustes, Proceso o Reportes).' },
      { label: 'Clasificación', required: 'yes', description: 'Solo en privilegios: General (pantallas de uso normal) o Admin (permisos administrativos).', note: 'Determina en cuál pestaña aparece al asignarlo a un usuario.' },
    ],
    tips: [
      'Cambiar este catálogo exige el permiso de administración de módulos (20.01.010).',
      'Desactivar un privilegio no borra los accesos ya asignados a usuarios.',
      'Para dar acceso a un usuario use su perfil o los roles; esta pantalla solo define qué privilegios existen.',
    ],
  },
  en: {
    title: 'Modules and Privileges',
    purpose: 'It is the catalog of system modules and the privileges (screens and special permissions) of each. The privileges in this catalog are the ones later assigned to users and roles in Assign Accesses.',
    steps: [
      'Enter the Code and Name of the module and press Save.',
      'To edit a module, use the pencil on its row.',
      'To view or create its privileges, press Privileges on the module row.',
      'In the privileges window enter the Code and Name, choose the Type (Ajustes, Proceso or Reportes) and the Classification (General or Admin), and press Save.',
      'Press Exit to close the window.',
    ],
    fields: [
      { label: 'Code', required: 'yes', description: 'Module code (or privilege code, in the privileges window).', note: 'It is the identifier used when assigning; do not change it if users already have that access.' },
      { label: 'Name', required: 'yes', description: 'Name of the module or privilege, as it will show when assigning.' },
      { label: 'Active', required: 'no', description: 'If unchecked, the module or privilege is no longer offered.' },
      { label: 'Type', required: 'yes', description: 'Privileges only: screen section (Ajustes, Proceso or Reportes).' },
      { label: 'Classification', required: 'yes', description: 'Privileges only: General (normal-use screens) or Admin (administrative permissions).', note: 'Defines which tab it shows on when assigned to a user.' },
    ],
    tips: [
      'Changing this catalog requires the module administration permission (20.01.010).',
      'Deactivating a privilege does not delete the accesses already assigned to users.',
      'To give a user access use their profile or roles; this screen only defines which privileges exist.',
    ],
  },
};
