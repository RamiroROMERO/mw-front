import { useState, useEffect } from 'react'
import { useForm, usePdfPreview } from '@Hooks'
import { request, buildUrl } from '@Helpers/core';
import { buildAccountOption } from '@Helpers/accountOptions';
import { useDocumentCostCenters } from '@Components/costCenter/useDocumentCostCenters';
import notification from '@Containers/ui/Notifications';
import { isPostedDeposit, resolveSaveAction, validateAdvanceValue } from './variousDepositRules';

export const useVariousDeposits = ({ setLoading, canEditPosted = false }) => {
  const [listDocto, setListDocto] = useState([]);
  const [listBanks, setListBanks] = useState([]);
  const [listAccount, setListAccount] = useState([]);
  const [listCustomer, setListCustomer] = useState([]);
  const [openModalViewDeposits, setOpenModalViewDeposits] = useState(false);
  const [openModalAdvance, setOpenModalAdvance] = useState(false);
  const [pendingAdvances, setPendingAdvances] = useState([]);
  const [openMsgDelete, setOpenMsgDelete] = useState(false);
  const [openMsgEditPosted, setOpenMsgEditPosted] = useState(false);
  const [sendForm, setSendForm] = useState(false);

  const validDeposit = {
    date: [(val) => val !== '', "msg.required.select.date"],
    bankCode: [(val) => val !== '', "msg.required.select.bank"],
    documentCode: [(val) => val !== '', "msg.required.select.document"],
    idCtaCont: [(val) => val !== '', "msg.required.select.ctaCount"],
    description: [(val) => (val || '').trim().length >= 5, "page.variousDeposits.msg.descriptionInvalid"],
    referenceCode: [(val) => (val || '').trim().length >= 3, "page.variousDeposits.msg.referenceInvalid"]
  }

  const {
    formState: formStateIndex, onResetForm: onResetFormIndex, setBulkForm: setBulkFormIndex,
    onInputChange: onInputChangeIndex, isFormValid: isFormValidIndex, formValidation: formValidationIndex
  } = useForm({
    id: 0,
    documentId: '',
    documentCode: '',
    date: '',
    bankCode: '',
    bankAccountName: '',
    description: '',
    referenceCode: '',
    idCtaCont: '',
    value: 0,
    exchangeRate: 1,
    customerId: '',
    customerName: '',
    advanceId: 0,
    advanceProviderName: '',
    advanceValue: 0,
    advanceBalance: 0,
    pdaNumber: 0,
    status: true
  }, validDeposit)

  const { id, bankCode, customerId } = formStateIndex;
  // SPEC ERP-CRM-14 (entrega B): centro de costo del documento cuando la cuenta elegida es de resultados.
  const accountTypeOf = (code) => listAccount.find((a) => a.value === code)?.accountType;
  const costCenters = useDocumentCostCenters(accountTypeOf);

  const fnNewDeposit = () => {
    setSendForm(false);
    onResetFormIndex();
    costCenters.reset();
  };

  const fnLoadDeposit = (depositId) => {
    setLoading(true);
    request.GET(`banks/process/deposits/${depositId}`, (resp) => {
      setBulkFormIndex({ ...resp.data, advanceBalance: 0 });
      costCenters.load(resp.data.costCenters);
      setSendForm(false);
      setLoading(false);
    }, () => setLoading(false));
  }

  const fnViewDeposit = (row) => {
    setOpenModalViewDeposits(false);
    fnLoadDeposit(row.id);
  }

  const fnSearchDeposit = () => {
    setOpenModalViewDeposits(true);
  }

  const isPosted = isPostedDeposit(formStateIndex);

  // Guarda en el back. Editar un depósito YA contabilizado regenera su asiento y el libro de bancos y exige el privilegio
  // 99.20.006 (SPEC v2-24): sin él el back responde 403 y `request.PUT` muestra su mensaje traducido.
  const fnPersistDeposit = () => {
    const payload = { header: { ...formStateIndex, costCenters: costCenters.payloadFor(formStateIndex.idCtaCont) } };
    setLoading(true);
    if (id > 0) {
      const wasPosted = isPosted;
      request.PUT(`banks/process/deposits/${id}`, payload, (resp) => {
        setBulkFormIndex({ ...resp.data.header, advanceBalance: 0 });
        if (wasPosted) notification('success', 'page.variousDeposits.msg.editedPostedOk', 'alert.success.title');
        setLoading(false);
      }, () => setLoading(false));
    } else {
      request.POST('banks/process/deposits', payload, (resp) => {
        setBulkFormIndex({ ...resp.data.header, advanceBalance: 0 });
        setLoading(false);
      }, () => setLoading(false));
    }
  }

  const fnSaveDeposit = () => {
    setSendForm(true);
    if (!isFormValidIndex) return;
    if (validateAdvanceValue(formStateIndex)) return;
    // Antes de guardar: si la cuenta es de resultados y falta algun centro de costo, se avisa cual (el back valida igual).
    if (costCenters.warnMissing(formStateIndex.idCtaCont)) return;

    // Un depósito contabilizado regenera la partida al guardarse y exige el privilegio 99.20.006: con permiso se pide
    // confirmación; sin él se avisa sin llamar al back (que respondería 403 `user.forbidden.editPosted`).
    const action = resolveSaveAction(formStateIndex, canEditPosted);
    if (action === 'forbidden') {
      notification('warning', 'error.user.forbidden.editPosted', 'alert.warning.title');
      return;
    }
    if (action === 'confirm') {
      setOpenMsgEditPosted(true);
      return;
    }
    fnPersistDeposit();
  }

  const fnEditPostedOk = () => {
    setOpenMsgEditPosted(false);
    fnPersistDeposit();
  }

  const fnApplyToAccounting = () => {
    if (!(id > 0)) {
      notification('warning', 'page.variousDeposits.msg.saveFirst', 'alert.warning.title');
      return;
    }
    setLoading(true);
    request.POST(`banks/process/deposits/${id}/applyToAccounting`, {}, () => {
      fnLoadDeposit(id);
      notification('success', 'page.variousDeposits.msg.appliedOk', 'alert.success.title');
      setLoading(false);
    }, () => setLoading(false));
  }

  const fnSelectAdvance = () => {
    setLoading(true);
    request.GET('banks/process/deposits/pendingAdvances', (resp) => {
      setPendingAdvances(resp.data);
      setOpenModalAdvance(true);
      setLoading(false);
    }, () => setLoading(false));
  }

  const fnApplyAdvance = (advance) => {
    setBulkFormIndex({
      advanceId: advance.id, advanceProviderName: advance.providerName, advanceValue: advance.balance, advanceBalance: advance.balance
    });
    setOpenModalAdvance(false);
  }

  const fnRemoveAdvance = () => {
    setBulkFormIndex({ advanceId: 0, advanceProviderName: '', advanceValue: 0, advanceBalance: 0 });
  }

  const fnAskDeleteDeposit = () => {
    if (!(id > 0)) return;
    setOpenMsgDelete(true);
  }

  const fnDeleteDepositOk = () => {
    setOpenMsgDelete(false);
    setLoading(true);
    request.DELETE(`banks/process/deposits/${id}`, () => {
      fnNewDeposit();
      setLoading(false);
    }, () => setLoading(false));
  }

  const propsToMsgEditPosted = { open: openMsgEditPosted, setOpen: setOpenMsgEditPosted, fnOnOk: fnEditPostedOk, title: "page.variousDeposits.msg.editPostedConfirm" }

  const propsToMsgDelete = { open: openMsgDelete, setOpen: setOpenMsgDelete, fnOnOk: fnDeleteDepositOk, title: "page.variousDeposits.msg.deleteConfirm" }

  // Imprime lo guardado en DB (SPEC v2-21).
  // El comprobante se ve en el visor antes de imprimirlo o descargarlo.
  const { previewPdf, propsToModalViewPdf } = usePdfPreview({ setLoading, title: 'modal.viewDocument.variousDeposit' });
  const fnPrint = () => previewPdf({ path: 'banks/process/deposits', id, valueTitle: id });

  const propsToControlPanel = {
    fnNew: fnNewDeposit,
    fnSearch: fnSearchDeposit,
    fnSave: fnSaveDeposit,
    fnDelete: fnAskDeleteDeposit,
    buttonsHome: [
      {
        title: 'button.print',
        icon: 'bi bi-printer',
        onClick: fnPrint
      },
      {
        title: "page.variousDeposits.button.applyAccounting",
        icon: "bi bi-journal-check",
        onClick: fnApplyToAccounting
      }
    ],
    buttonsOptions: [],
    buttonsAdmin: []
  }

  // Auto-completa el nombre/número de cuenta contable del banco al elegirlo (bcoSetBankAccounts).
  useEffect(() => {
    if (!bankCode) return;
    const bank = listBanks.find((b) => b.value === bankCode);
    if (bank) setBulkFormIndex({ bankAccountName: bank.bankAccountName });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bankCode]);

  // SearchSelect solo entrega {name, value} en su onChange — el nombre del cliente se
  // guarda como texto propio en bco_deposit.cust_name (igual que Cheques con providerName).
  useEffect(() => {
    if (!customerId) return;
    const customer = listCustomer.find((c) => c.value === customerId);
    if (customer) setBulkFormIndex({ customerName: customer.name });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerId]);

  useEffect(() => {
    setLoading(true);
    request.GET('banks/process/deposits/documentTypes', (resp) => {
      const docto = resp.data.map((item) => ({ label: `${item.code} | ${item.name}`, value: item.code, documentId: item.id }));
      setListDocto(docto);
      setLoading(false);
    }, () => setLoading(false));

    request.GET('banks/settings/banksAccounts/getSL', (resp) => {
      const banks = resp.data.map((item) => ({
        label: `${item.code} - ${item.name}`, value: item.code, bankAccountName: item.name
      }))
      setListBanks(banks);
    });

    request.GET('accounting/settings/accountants/getSL', (resp) => {
      const accounts = resp.data.map((item) => buildAccountOption(item));
      setListAccount(accounts);
    });

    request.GET(buildUrl('billing/settings/customers/getSL', {}), (resp) => {
      const customers = resp.data.map((item) => ({ value: item.id, label: item.name, name: item.name }));
      setListCustomer(customers);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return {
    propsToControlPanel,
    propsToModalViewPdf,
    formStateIndex,
    onInputChangeIndex,
    listDocto,
    listBanks,
    listAccount,
    costCenters,
    listCustomer,
    formValidationIndex,
    sendForm,
    openModalViewDeposits,
    setOpenModalViewDeposits,
    fnViewDeposit,
    openModalAdvance,
    setOpenModalAdvance,
    pendingAdvances,
    fnSelectAdvance,
    fnApplyAdvance,
    fnRemoveAdvance,
    isPosted,
    propsToMsgEditPosted,
    propsToMsgDelete
  }
}
