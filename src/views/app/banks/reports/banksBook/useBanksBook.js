import { useEffect, useState } from 'react';
import { IntlMessages, formatNumber, getPrivilegeData } from '@Helpers/Utils';
import DateHelper from '@Helpers/DateHelper';
import { useForm, useExportExcel, useReportPdfPreview } from '@Hooks';
import { request } from '@Helpers/core';
import createNotification from '@Containers/ui/Notifications';
import {
  PRIVILEGE_SCREEN, PRIVILEGE_EDIT_POSTED, PRIVILEGE_DELETE, formDateNull, getEditStatus, getDeleteStatus, buildChanges,
  validateEditForm, EDIT_MESSAGES, DELETE_MESSAGES, ALL_DOCUMENTS, documentOptions, buildPrintBody
} from './bookRecordRules';

const readPrivilege = (code) => {
  try {
    return getPrivilegeData(code);
  } catch {
    return {};
  }
};

export const useBanksBook = ({ setLoading }) => {
  const { fnExport } = useExportExcel(setLoading);
  const [listBanks, setListBanks] = useState([]);
  const [openingBalance, setOpeningBalance] = useState(0);
  const [openingBalanceUsd, setOpeningBalanceUsd] = useState(0);
  const [closingBalance, setClosingBalance] = useState(0);
  const [closingBalanceUsd, setClosingBalanceUsd] = useState(0);
  const [dataTotals, setDataTotals] = useState({ valueDebit: 0, valueCredit: 0, valueDebitUsd: 0, valueCreditUsd: 0 });
  // Editar y eliminar movimientos (SPEC v2-29)
  const [openEdit, setOpenEdit] = useState(false);
  const [editRow, setEditRow] = useState(null);
  const [editForm, setEditForm] = useState({ description: '', reference: '', dateNull: '', valueDebit: 0, valueCredit: 0, exchangeRate: 0 });
  const [openMsgDelete, setOpenMsgDelete] = useState(false);
  const [deleteRow, setDeleteRow] = useState(null);
  const screen = readPrivilege(PRIVILEGE_SCREEN);
  const privileges = {
    update: Boolean(screen.fnUpdate), delete: Boolean(screen.fnDelete),
    editPosted: Boolean(readPrivilege(PRIVILEGE_EDIT_POSTED).active), deleteDocument: Boolean(readPrivilege(PRIVILEGE_DELETE).active)
  };

  const fnEditRecord = (row) => {
    const status = getEditStatus(row, privileges);
    if (status !== 'ok') {
      createNotification('warning', EDIT_MESSAGES[status], 'alert.warning.title');
      return;
    }
    setEditRow(row);
    setEditForm({
      description: row.description || '', reference: row.reference || '', dateNull: formDateNull(row),
      valueDebit: row.valueDebit, valueCredit: row.valueCredit, exchangeRate: row.exchangeRate
    });
    setOpenEdit(true);
  };

  const fnDeleteRecord = (row) => {
    const status = getDeleteStatus(row, privileges);
    if (status !== 'ok') {
      createNotification('warning', DELETE_MESSAGES[status], 'alert.warning.title');
      return;
    }
    setDeleteRow(row);
    setOpenMsgDelete(true);
  };

  const { formState, onInputChange } = useForm({
    dateStart: DateHelper.format(DateHelper.startOf(DateHelper.now(), 'month')),
    dateEnd: DateHelper.format(DateHelper.endOf(DateHelper.now(), 'month')),
    bankCode: ''
  });

  const { dateStart, dateEnd, bankCode } = formState;

  const [table, setTable] = useState({
    title: IntlMessages("page.banksBook.table.title"),
    columns: [
      { text: IntlMessages("table.column.date"), dataField: "date", type: 'date', headerStyle: { width: '9%' } },
      { text: IntlMessages("input.document"), dataField: "documentCode", headerStyle: { width: '8%' } },
      { text: IntlMessages("page.variousDeposits.input.documentNumber"), dataField: "documentId", headerStyle: { width: '7%' } },
      { text: IntlMessages("table.column.beneficiary"), dataField: "benefName", headerStyle: { width: '17%' } },
      { text: IntlMessages("page.variousDeposits.input.description"), dataField: "description", headerStyle: { width: '20%' } },
      { text: IntlMessages("table.column.reference"), dataField: "reference", headerStyle: { width: '9%' } },
      { text: IntlMessages("page.checks.input.valueDebe"), dataField: "valueDebit", type: 'number', headerStyle: { width: '10%' } },
      { text: IntlMessages("page.checks.input.valueHaber"), dataField: "valueCredit", type: 'number', headerStyle: { width: '10%' } },
      { text: IntlMessages("page.banksBook.table.debitUsd"), dataField: "valueDebitUsd", type: 'number', headerStyle: { width: '5%' } },
      { text: IntlMessages("page.banksBook.table.creditUsd"), dataField: "valueCreditUsd", type: 'number', headerStyle: { width: '5%' } }
    ],
    data: [],
    actions: [{
      color: 'warning', icon: 'pencil', toolTip: IntlMessages('button.edit'), onClick: (row) => fnEditRecord(row)
    }, {
      color: 'danger', icon: 'trash', toolTip: IntlMessages('button.delete'), onClick: (row) => fnDeleteRecord(row)
    }]
  });

  // Banco elegido y rango de fechas válido; si no, avisa y no llama al back.
  const validateFilter = () => {
    if (!bankCode) {
      createNotification('warning', 'msg.required.select.bank', 'alert.warning.title');
      return false;
    }
    if (dateStart > dateEnd) {
      createNotification('warning', 'page.diaryBook.msg.invalidDateRange', 'alert.warning.title');
      return false;
    }
    return true;
  }

  const fnSearchReport = () => {
    if (!validateFilter()) return;
    setLoading(true);
    request.POST('banks/process/bankBooks', { bankCode, startDate: dateStart, endDate: dateEnd }, (resp) => {
      const { lines, openingBalance: opening, openingBalanceUsd: openingUsd, closingBalance: closing, closingBalanceUsd: closingUsd, totals } = resp.data;
      setTable((prev) => ({ ...prev, data: lines }));
      setOpeningBalance(opening);
      setOpeningBalanceUsd(openingUsd);
      setClosingBalance(closing);
      setClosingBalanceUsd(closingUsd);
      setDataTotals(totals);
      setLoading(false);
    }, () => setLoading(false));
  }

  const onEditChange = ({ target: { name, value } }) => setEditForm((prev) => ({ ...prev, [name]: value }));

  const fnSaveEdit = () => {
    const invalid = validateEditForm(editRow, editForm);
    if (invalid) {
      createNotification('warning', invalid, 'alert.warning.title');
      return;
    }
    setLoading(true);
    request.PUT(`banks/process/bankBooks/${editRow.id}`, buildChanges(editRow, editForm), () => {
      setOpenEdit(false);
      setLoading(false);
      fnSearchReport();
    }, () => setLoading(false));
  };

  const fnDeleteOk = () => {
    setOpenMsgDelete(false);
    setLoading(true);
    request.DELETE(`banks/process/bankBooks/${deleteRow.id}`, () => {
      setLoading(false);
      fnSearchReport();
    }, () => setLoading(false));
  };

  // El libro se ve en el visor antes de imprimirlo o descargarlo (el back lo arma en memoria con lo guardado en DB).
  const { previewReport, propsToModalViewPdf } = useReportPdfPreview({ setBusy: setLoading, title: 'modal.viewDocument.banksBook', errorId: 'page.banksBook.msg.printError' });

  const fnPrint = () => {
    if (!validateFilter()) return;
    previewReport('banks/process/bankBooks/exportPDF', buildPrintBody({ bankCode, dateStart, dateEnd }), 'POST');
  }

  // Listado por tipo de documento: se elige el documento (o todos) en un modal.
  const [openPrintByDocument, setOpenPrintByDocument] = useState(false);
  const [documentCode, setDocumentCode] = useState(ALL_DOCUMENTS);

  const fnOpenPrintByDocument = () => {
    if (!validateFilter()) return;
    setDocumentCode(ALL_DOCUMENTS);
    setOpenPrintByDocument(true);
  }

  const fnPrintByDocument = () => {
    setOpenPrintByDocument(false);
    previewReport('banks/process/bankBooks/exportPDFByDocument', buildPrintBody({ bankCode, dateStart, dateEnd, documentCode }), 'POST');
  }

  const fnExportXlsx = () => {
    if (!bankCode) return;
    const bankName = listBanks.find((b) => b.value === bankCode)?.label || '';
    fnExport('banks/process/bankBooks/exportXLSX', { bankCode, startDate: dateStart, endDate: dateEnd, bankName }, 'LibroDeBancos.xlsx');
  }

  useEffect(() => {
    request.GET('banks/settings/banksAccounts/getSL', (resp) => {
      setListBanks(resp.data.map((item) => ({ label: `${item.code} - ${item.name}`, value: item.code })));
    }, () => { });
  }, []);

  const propsToHeaderReport = {
    dateStart,
    dateEnd,
    bankCode,
    listBanks,
    onInputChange,
    fnSearchReport,
    fnPrint,
    fnPrintByDocument: fnOpenPrintByDocument,
    fnExportXlsx
  }

  const propsToTotals = {
    openingBalance: formatNumber(openingBalance),
    openingBalanceUsd: formatNumber(openingBalanceUsd),
    valueDebit: formatNumber(dataTotals.valueDebit),
    valueCredit: formatNumber(dataTotals.valueCredit),
    valueDebitUsd: formatNumber(dataTotals.valueDebitUsd),
    valueCreditUsd: formatNumber(dataTotals.valueCreditUsd),
    closingBalance: formatNumber(closingBalance),
    closingBalanceUsd: formatNumber(closingBalanceUsd)
  }

  const propsToPrintByDocument = {
    documentCode,
    options: [{ value: ALL_DOCUMENTS, label: IntlMessages('page.banksBook.printByDocument.all') }, ...documentOptions(table.data)],
    onChange: (e) => setDocumentCode(e.target.value || ALL_DOCUMENTS),
    fnPrint: fnPrintByDocument
  };

  const propsToEdit = { editRow, editForm, onEditChange, fnSaveEdit };
  const propsToMsgDelete = { open: openMsgDelete, setOpen: setOpenMsgDelete, fnOnOk: fnDeleteOk, title: 'page.banksBook.msg.deleteConfirm' };

  return {
    table,
    propsToHeaderReport,
    propsToTotals,
    openEdit,
    setOpenEdit,
    propsToEdit,
    propsToMsgDelete,
    propsToModalViewPdf,
    openPrintByDocument,
    setOpenPrintByDocument,
    propsToPrintByDocument
  }
}
