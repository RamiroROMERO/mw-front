import React, { Suspense } from 'react';

const Content = React.lazy(() => import('./Content'));

// Pantalla de barra (KDS): ruta propia, sin menú ni migas, pensada para abrirse a pantalla completa en el monitor de la barra.
const RestaurantKitchen = (props) => (
  <Suspense fallback={<div className="loading" />}>
    <Content {...props} />
  </Suspense>
);

export default RestaurantKitchen;
