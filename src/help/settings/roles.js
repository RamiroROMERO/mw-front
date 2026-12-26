// Ayuda de Ajustes > Roles. Reglas de roleRules.js, RoleService y roleErrors del back (ERP-CRM-13).
export default {
  es: {
    title: 'Roles',
    purpose: 'Un rol es un conjunto de pantallas con sus permisos de crear, editar y eliminar, que se puede asignar a varios usuarios de una sola vez. Al cambiar un rol, los accesos de los usuarios que lo tienen se actualizan.',
    steps: [
      'Pulse Nuevo rol (o Editar en la fila de un rol existente).',
      'Escriba el Nombre y, si quiere, la Descripción.',
      'En Pantallas del rol, abra cada módulo y marque las pantallas a las que tendrá Acceso, con Crear, Editar y Eliminar según corresponda; use Todo, Todo con permisos o Nada para marcar un módulo completo.',
      'Pulse Guardar. Si el rol ya tenía usuarios, se avisa cuántos accesos se actualizaron.',
      'Para quitar un rol, pulse Eliminar en su fila y confirme.',
    ],
    fields: [
      { label: 'Nombre', required: 'yes', description: 'Nombre del rol.', note: 'Hasta 50 caracteres. No puede repetirse.' },
      { label: 'Descripción', required: 'no', description: 'Explica para qué sirve el rol.', note: 'Hasta 200 caracteres.' },
      { label: 'Activo', required: 'no', description: 'Si está desmarcado el rol deja de ofrecerse.' },
      { label: 'Acceso', required: 'no', description: 'Casilla por pantalla: da acceso a ella.', note: 'Los permisos Crear, Editar y Eliminar solo se marcan en pantallas con acceso.' },
      { label: 'Crear', required: 'no', description: 'Permite crear registros en esa pantalla.' },
      { label: 'Editar', required: 'no', description: 'Permite modificar registros en esa pantalla.' },
      { label: 'Eliminar', required: 'no', description: 'Permite eliminar registros en esa pantalla.' },
    ],
    tips: [
      'Un usuario tiene un solo rol; los accesos sueltos que se le den aparte tienen prioridad sobre el rol.',
      'Un rol que tienen usuarios no se puede eliminar: cámbieles el rol primero.',
      'Siempre debe quedar al menos un usuario activo con el acceso para asignar accesos.',
      'Asignar un rol a un usuario se hace en Asignar Accesos.',
      'Solo un administrador del sistema puede cambiar su propio rol o uno que incluya Asignar Accesos, Usuarios o Roles.',
    ],
  },
  en: {
    title: 'Roles',
    purpose: 'A role is a set of screens with their create, edit and delete permissions that can be assigned to many users at once. When a role changes, the accesses of the users who have it are updated.',
    steps: [
      'Press New role (or Edit on an existing role row).',
      'Enter the Name and, if you wish, the Description.',
      'In Role screens, open each module and check the screens it will have Access to, with Create, Edit and Delete as appropriate; use All, All with permissions or None to mark a whole module.',
      'Press Save. If the role already had users, you are told how many accesses were updated.',
      'To remove a role, press Delete on its row and confirm.',
    ],
    fields: [
      { label: 'Name', required: 'yes', description: 'Name of the role.', note: 'Up to 50 characters. It cannot be repeated.' },
      { label: 'Description', required: 'no', description: 'Explains what the role is for.', note: 'Up to 200 characters.' },
      { label: 'Active', required: 'no', description: 'If unchecked the role is no longer offered.' },
      { label: 'Access', required: 'no', description: 'Checkbox per screen: gives access to it.', note: 'Create, Edit and Delete permissions can only be set on screens with access.' },
      { label: 'Create', required: 'no', description: 'Allows creating records on that screen.' },
      { label: 'Edit', required: 'no', description: 'Allows modifying records on that screen.' },
      { label: 'Delete', required: 'no', description: 'Allows deleting records on that screen.' },
    ],
    tips: [
      'A user has a single role; individual accesses given separately take priority over the role.',
      'A role that has users cannot be deleted: change their role first.',
      'There must always be at least one active user with the access to assign accesses.',
      'Assigning a role to a user is done in Assign Accesses.',
      'Only a system administrator can change their own role or one that includes Assign Accesses, Users or Roles.',
    ],
  },
};
