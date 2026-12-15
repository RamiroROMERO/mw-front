import { useEffect, useState } from 'react';
import { request } from '@Helpers/core';
import { validInt } from '@Helpers/Utils';
import { useForm } from '@Hooks/useForms';
import createNotification from '@Containers/ui/Notifications';

const COMPANY_ID = 1;

export const useCompanyInf = ({ setLoading }) => {
  const [sendForm, setSendForm] = useState(false);
  const [openInternalOptionsModal, setOpenInternalOptionsModal] = useState(false);
  const [openMailOptionsModal, setOpenMailOptionsModal] = useState(false);
  const [listAccount, setListAccount] = useState([]);
  const [listProducts, setListProducts] = useState([]);

  const companyValid = {
    dni: [(val) => val.length > 12 && val.length <= 16, "msg.required.input.rtn"],
    name: [(val) => val.length > 5, "msg.required.input.name"],
    address1: [(val) => val.length > 5, "msg.required.input.address1"],
    phone: [(val) => val !== "", "msg.required.input.phone"],
    email: [(val) => val !== "", "msg.required.input.mail"]
  }

  const { formState, formValidation, isFormValid, onInputChange, onBulkForm } = useForm({
    id: 0,
    dni: '',
    name: '',
    name2: '',
    address1: '',
    address2: '',
    address3: '',
    phone: '',
    email: '',
    website: '',
    accountantName: '',
    managerName: '',
    paymentAccountCode: '',
    defaultProductCode: '',
    seatAccForSales: false,
    seatAccForSalesCost: false,
    seatAccForPurchase: false,
    seatAccForInventory: false,
    seatAccForBanks: false,
    seatAccForDebitNotes: false,
    seatAccForCreditNotes: false,
    hasStoreControl: false,
    hasStockControl: false,
    hasDateOutControl: false,
    hasProductOneManyControl: false,
    hasSellerControl: false,
    hasDualCurrency: false,
    declaresTaxes: false,
    salesIncludeTax: false,
    roundInPos: false,
    hasTipsInPos: false,
    auxContainerControl: false,
    farmsActivitiesControl: false,
    isDefault: false,
    logo_web: '',
    lastCloseDate: '',
    status: true
  }, companyValid);

  const { id } = formState;

  // Los controles de existencias y de lotes/vencimiento solo se habilitan con "Almacenes de Productos"; se deriva del formulario para que también funcione al cargar la empresa.
  const checkActive = !formState.hasStoreControl;

  // Al desactivar "Almacenes de Productos" se desmarcan los dos controles que dependen de él.
  const checkChange = (event) => {
    onInputChange(event);
    if (!event.target.checked) {
      onBulkForm({ hasStockControl: false, hasDateOutControl: false });
    }
  };

  // Hay una sola empresa por base: se carga siempre la de id 1.
  const fnGetData = () => {
    setLoading(true);
    request.GET(`admin/companies/${COMPANY_ID}`, (resp) => {
      onBulkForm(resp.data);
      setLoading(false);
    }, () => {
      setLoading(false);
    });
  }

  const fnSave = () => {
    setSendForm(true);
    if (!isFormValid) {
      return;
    }

    formState.lastCloseDate = formState.lastCloseDate === '' ? "1900-01-01" : formState.lastCloseDate

    setLoading(true);
    request.PUT(`admin/companies/${COMPANY_ID}`, formState, () => {
      setSendForm(false);
      fnGetData();
    }, () => {
      setLoading(false);
    });
  }

  const onViewInternalOptions = () => {
    if (validInt(id) === 0) {
      createNotification('warning', "msg.required.select.companyId", 'alert.warning.title');
      return;
    }
    setOpenInternalOptionsModal(true);
  };

  const onViewMailOptions = () => {
    if (validInt(id) === 0) {
      createNotification('warning', "msg.required.select.companyId", 'alert.warning.title');
      return;
    }
    setOpenMailOptionsModal(true);
  };

  useEffect(() => {
    fnGetData();

    request.GET('accounting/settings/accountants/getSL', (resp) => {
      const account = resp.data.map((item) => {
        return {
          label: `${item.cta} - ${item.nombre}`,
          value: item.cta
        }
      });
      setListAccount(account);
    }, () => { });

    request.GET('inventory/settings/products/getSL', (resp) => {
      const products = resp.data.map((item) => {
        return {
          label: `${item.code} ${item.name}`,
          value: item.code
        }
      });
      setListProducts(products);
    }, () => { });
  }, []);

  const propsToDetail = {
    formState,
    formValidation,
    isFormValid,
    sendForm,
    checkActive,
    checkChange,
    listAccount,
    listProducts,
    onViewInternalOptions,
    onViewMailOptions,
    onInputChange,
    fnSave
  };

  return (
    {
      companyId: id,
      propsToDetail,
      openInternalOptionsModal,
      openMailOptionsModal,
      setOpenInternalOptionsModal,
      setOpenMailOptionsModal
    }
  )
}
