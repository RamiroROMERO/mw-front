import React from 'react';
import { isRestaurantEnabled, readCompany } from '@Helpers/restaurantGate';

const PageNotFound = React.lazy(() => import('@Views/pageNotFound'));

// Envuelve una pantalla del restaurante: sin la bandera de la empresa (Opciones internas) la ruta no existe.
const RestaurantGate = ({ children }) => (isRestaurantEnabled(readCompany()) ? children : <PageNotFound />);

export default RestaurantGate;
