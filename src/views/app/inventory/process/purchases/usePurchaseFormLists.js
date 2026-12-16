import { useEffect, useState } from 'react';
import { request } from '@Helpers/core';

// Extraído de usePurchases.js: carga las listas de referencia (documentos,
// tiendas, proveedores, formas de pago) que alimentan los selects del
// formulario de compra. Mismo fetch/mapeo de siempre, solo separado del
// resto de la lógica de guardado/búsqueda de esa pantalla.
export const usePurchaseFormLists = ({ setLoading }) => {
  const [listDocuments, setListDocuments] = useState([]);
  const [listStores, setListStores] = useState([]);
  const [listProviders, setListProviders] = useState([]);
  const [listPaymentTypes, setListPaymentTypes] = useState([]);
  const [listProjects, setListProjects] = useState([]);
  const [listAccounts, setListAccounts] = useState([]);

  useEffect(() => {
    setLoading(true);
    request.GET('admin/documents/getSL?status=1&useInv=1', (resp) => {
      const documents = resp.data.map((item) => {
        return {
          value: item.code,
          code: item.code,
          label: `${item.code} | ${item.name}`
        }
      });
      setListDocuments(documents);
      setLoading(false);
    }, () => {

      setLoading(false);
    });
    setLoading(true);
    request.GET('inventory/settings/stores/getSL?type=1', (resp) => {
      const stores = resp.data;
      setListStores(stores);
      setLoading(false);
    }, () => {

      setLoading(false);
    });
    setLoading(true);
    request.GET(`inventory/process/providers/getSL`, (resp) => {
      const providers = resp.data.map((item) => {
        return {
          label: item.name,
          value: item.id,
          address: item.address,
          creditDays: item.creditDays,
          cai: item.cai,
          providerType: item.providerType
        }
      });
      setListProviders(providers);
      setLoading(false);
    }, () => {

      setLoading(false);
    });
    setLoading(true);
    request.GET(`admin/paymentTypes/getForDocuments`, (resp) => {
      const paymentMethods = resp.data.map((item) => {
        return {
          label: item.name,
          value: item.id,
          usageType: item.usageType
        }
      })
      const filterPayments = paymentMethods.filter((item) => {
        return item.usageType === 2 || item.usageType === 3
      });
      setListPaymentTypes(filterPayments);
      setLoading(false);
    }, () => {

      setLoading(false);
    });
    // SPEC v2-177-sr parte C: proyectos abiertos y cuentas de movimiento para la compra directa.
    request.GET('accounting/process/projects/getSL', (resp) => {
      setListProjects(resp.data.map((item) => ({ value: item.id, label: item.name })));
    }, () => { });
    request.GET('accounting/settings/accountants/getSL?status=1', (resp) => {
      setListAccounts(resp.data.filter((item) => Number(item.opera) === 1).map((item) => ({ value: item.cta, label: `${item.cta} - ${item.nombre}` })));
    }, () => { });
  }, []);

  return { listDocuments, listStores, listProviders, listPaymentTypes, listProjects, listAccounts };
};
