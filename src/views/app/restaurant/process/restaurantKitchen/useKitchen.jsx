import { useCallback, useEffect, useRef, useState } from 'react';
import { request, buildUrl, notifyError } from '@Helpers/core';
import { KITCHEN_PATH, POLL_MS, nextState } from './restaurantKitchenRules';

// Pantalla de barra: sondeo corto de las líneas enviadas por estación (EventSource no puede enviar el token) y cambio de estado con un toque. Una respuesta vieja nunca pisa a una nueva.
export const useKitchen = () => {
  const [stations, setStations] = useState([]);
  const [stationId, setStationId] = useState(0);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState(false);
  const counter = useRef(0);

  const load = useCallback((id) => {
    counter.current += 1;
    const mine = counter.current;
    request.GET(buildUrl(`${KITCHEN_PATH}/board`, { stationId: id }), (res) => { if (mine === counter.current) { setOrders(Array.isArray(res?.data) ? res.data : []); setError(false); } }, () => { if (mine === counter.current) setError(true); });
  }, []);

  useEffect(() => { request.GET(`${KITCHEN_PATH}/stations`, (res) => setStations(Array.isArray(res?.data) ? res.data : []), () => {}); }, []);
  useEffect(() => {
    load(stationId);
    const timer = setInterval(() => load(stationId), POLL_MS);
    return () => clearInterval(timer);
  }, [stationId, load]);

  const setState = (line, state) => request.PUT(`${KITCHEN_PATH}/lines/${line.id}`, { state }, () => load(stationId), (err) => notifyError(err, 'page.restaurant.msg.error'), false);
  const advance = (line) => setState(line, nextState(line));
  const dispatchOrder = (order) => order.lines.filter((l) => l.prepState !== 'DONE').forEach((line) => setState(line, 'DONE'));

  return { stations, stationId, setStationId, orders, error, advance, dispatchOrder };
};

export default useKitchen;
