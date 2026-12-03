import { useState, useEffect } from 'react'
import { useForm, usePdfPreview } from '@Hooks'
import { request } from '@Helpers/core';
import { buildAccountOption } from '@Helpers/accountOptions';
import { useDocumentCostCenters } from '@Components/costCenter/useDocumentCostCenters';
import notification from '@Containers/ui/Notifications';

export const useDebCredNotes = ({ setLoading }) => {
  const [listDocto, setListDocto] = useState([]);
  const [listBanks, setListBanks] = useState([]);
  const [listAccount, setListAccount] = useState([]);
  const [openModalView, setOpenModalView] = useState(false);
  const [openMsgDelete, setOpenMsgDelete] = useState(false);
  const [sendForm, setSendForm] = useState(false);

  const validNote = {
    date: [(val) => val !== '', "msg.required.select.date"],
    bankCode: [(val) => val !== '', "msg.required.select.bank"],
    documentCode: [(val) => val !== '', "msg.required.select.document"],
    idCtaCont: [(val) => val !== '', "msg.required.select.ctaCount"]
  }

  const {
    formState: formStateIndex, onResetForm: onResetFormIndex, setBulkForm: setBulkFormIndex,
    onInputChange: onInputChangeIndex, isFormValid: isFormValidIndex, formValidation: formValidationIndex
  } = useForm({
    id: 0,
    documentCode: '',
    documentId: 0,
    date: '',
    bankCode: '',
    bankAccountName: '',
    description: '',
    referenceCode: '',
    idCtaCont: '',
    value: 0,
    exchangeRate: 1,
    pdaNumber: 0,
    status: true
  }, validNote)

  const { id, bankCode } = formStateIndex;
  // SPEC ERP-CRM-14 (entrega B): centro de costo del documento cuando la cuenta elegida es de resultados.
  const accountTypeOf = (code) => listAccount.find((a) => a.value === code)?.accountType;
  const costCenters = useDocumentCostCenters(accountTypeOf);

  const fnNewNote = () => {
    setSendForm(false);
    onResetFormIndex();
    costCenters.reset();
  };

  const fnLoadNote = (noteId) => {
    setLoading(true);
    request.GET(`banks/process/debCred/${noteId}`, (resp) => {
      setBulkFormIndex(resp.data);
      costCenters.load(resp.data.costCenters);
      setSendForm(false);
      setLoading(false);
    }, () => setLoading(false));
  }

  const fnViewNote = (row) => {
    setOpenModalView(false);
    fnLoadNote(row.id);
  }

  const fnSearchNote = () => {
    setOpenModalView(true);
  }

  const fnSaveNote = () => {
    setSendForm(true);
    if (!isFormValidIndex) return;
    // Antes de guardar: si la cuenta es de resultados y falta algun centro de costo, se avisa cual (el back valida igual).
    if (costCenters.warnMissing(formStateIndex.idCtaCont)) return;

    const payload = { header: { ...formStateIndex, costCenters: costCenters.payloadFor(formStateIndex.idCtaCont) } };
    setLoading(true);
    if (id > 0) {
      request.PUT(`banks/process/debCred/${id}`, payload, () => {
        fnLoadNote(id);
        setLoading(false);
      }, () => setLoading(false));
    } else {
      request.POST('banks/process/debCred', payload, (resp) => {
        fnLoadNote(resp.data.header.id);
        setLoading(false);
      }, () => setLoading(false));
    }
  }

  const fnApplyToAccounting = () => {
    if (!(id > 0)) {
      notification('warning', 'page.variousDeposits.msg.saveFirst', 'alert.warning.title');
      return;
    }
    setLoading(true);
    request.POST(`banks/process/debCred/${id}/applyToAccounting`, {}, () => {
      fnLoadNote(id);
      notification('success', 'page.variousDeposits.msg.appliedOk', 'alert.success.title');
      setLoading(false);
    }, () => setLoading(false));
  }

  const fnAskDeleteNote = () => {
    if (!(id > 0)) return;
    setOpenMsgDelete(true);
  }

  const fnDeleteNoteOk = () => {
    setOpenMsgDelete(false);
    setLoading(true);
    request.DELETE(`banks/process/debCred/${id}`, () => {
      fnNewNote();
      setLoading(false);
    }, () => setLoading(false));
  }

  const propsToMsgDelete = { open: openMsgDelete, setOpen: setOpenMsgDelete, fnOnOk: fnDeleteNoteOk, title: "page.debCredNotes.msg.deleteConfirm" }

  // Imprime lo guardado en DB (SPEC v2-21).
  // El comprobante se ve en el visor antes de imprimirlo o descargarlo.
  const { previewPdf, propsToModalViewPdf } = usePdfPreview({ setLoading, title: 'modal.viewDocument.debCredNote' });
  const fnPrint = () => previewPdf({ path: 'banks/process/debCred', id, valueTitle: id });

  const propsToControlPanel = {
    fnNew: fnNewNote,
    fnSearch: fnSearchNote,
    fnSave: fnSaveNote,
    fnDelete: fnAskDeleteNote,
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

  useEffect(() => {
    if (!bankCode) return;
    const bank = listBanks.find((b) => b.value === bankCode);
    if (bank) setBulkFormIndex({ bankAccountName: bank.bankAccountName });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bankCode]);

  useEffect(() => {
    setLoading(true);
    request.GET('banks/process/debCred/documentTypes', (resp) => {
      setListDocto(resp.data.map((item) => ({ label: `${item.code} | ${item.name}`, value: item.code })));
      setLoading(false);
    }, () => setLoading(false));

    request.GET('banks/settings/banksAccounts/getSL', (resp) => {
      setListBanks(resp.data.map((item) => ({ label: `${item.code} - ${item.name}`, value: item.code, bankAccountName: item.name })));
    });

    request.GET('accounting/settings/accountants/getSL', (resp) => {
      setListAccount(resp.data.map((item) => (buildAccountOption(item))));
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
    formValidationIndex,
    sendForm,
    openModalView,
    setOpenModalView,
    fnViewNote,
    propsToMsgDelete
  }
}
