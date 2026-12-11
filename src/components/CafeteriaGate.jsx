import React from 'react';
import { isCafeteriaEnabled, readCompany } from '@Helpers/cafeteriaGate';

const PageNotFound = React.lazy(() => import('@Views/pageNotFound'));

// Envuelve una pantalla de la cafetería: sin la bandera de la empresa (Opciones internas) la ruta no existe.
const CafeteriaGate = ({ children }) => (isCafeteriaEnabled(readCompany()) ? children : <PageNotFound />);

export default CafeteriaGate;
