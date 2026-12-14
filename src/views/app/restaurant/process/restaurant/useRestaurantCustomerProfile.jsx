import { useEffect, useRef, useState } from 'react';
import { request } from '@Helpers/core';
import { normalizeProfile, profilePath } from './restaurantCustomerRules';

// Perfil del cliente identificado del pedido: se pide al cambiar de cliente; una respuesta vieja nunca pisa a una más nueva y un error no avisa (la tarjeta simplemente no se muestra).
export const useRestaurantCustomerProfile = (customerId) => {
  const [profile, setProfile] = useState(null);
  const latest = useRef(0);

  useEffect(() => {
    latest.current += 1;
    const id = latest.current;
    setProfile(null);
    if (!(Number(customerId) > 0)) return undefined;
    request.GET(profilePath(customerId), (res) => { if (id === latest.current) setProfile(normalizeProfile(res?.data)); }, () => {});
    return () => { latest.current += 1; };
  }, [customerId]);

  return profile;
};

export default useRestaurantCustomerProfile;
