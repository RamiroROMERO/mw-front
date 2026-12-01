// La columna "Actions" de la tabla solo se crea cuando hay al menos una acción POR FILA. Las acciones libres (`isFreeAction`, como Exportar e Imprimir) van en el
// encabezado de la tabla y no necesitan columna: antes bastaba una acción libre para dejar una columna vacía ocupando espacio.
export const hasRowActions = (actions = []) => (Array.isArray(actions) ? actions : []).some((action) => action && !action.isFreeAction);
