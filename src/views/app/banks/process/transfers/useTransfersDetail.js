import { useState, useEffect } from 'react'
import { useForm } from '@Hooks';
import { request } from '@Helpers/core';
import { buildAccountOption } from '@Helpers/accountOptions';
import { validFloat } from '@Helpers/Utils';
import notification from '@Containers/ui/Notifications';
import { useIntl } from 'react-intl';
import { useCostCenterSettings } from '@Components/costCenter/useCostCenterSettings';
import { centerProblem } from '@Components/costCenter/costCenterRules';

const emptyLine = {
  idCtaCont: '',
  accountName: '',
  valueDebit: 0,
  valueCredit: 0,
  description: '',
  referenceCode: '',
  customerId: '',
  providerId: '',
  costCenters: []
}

export const useTransfersDetail = ({ setLoading, lines, setLines, editingLineIndex, setEditingLineIndex }) => {
  const intl = useIntl();
  const costCenters = useCostCenterSettings(); // SPEC ERP-CRM-14 (entrega B): centro de costo de cada línea de resultados
  const [listAccount, setListLedgerAccount] = useState([]);
  const [sendFormDetail, setSendFormDetail] = useState(false);
  const [accountFormat, setAccountFormat] = useState(''); // formato de cuentas del catálogo (cont_ctas_set) para mostrar los códigos como en el legacy

  const validTransferDetail = {
    idCtaCont: [(val) => val !== '', "msg.required.select.ctaCount"]
  }

  const { onInputChange: onInputChangeDetail, setBulkForm: setBulkFormDetail, formState: formStateDetail, onResetForm: onResetFormDetail, isFormValid: isFormValidDetail, formValidation: formValidationDetail } = useForm(emptyLine, validTransferDetail)

  const fnAddItem = () => {
    setSendFormDetail(true);
    if (!isFormValidDetail) return;
    if (!(validFloat(formStateDetail.valueDebit) > 0) && !(validFloat(formStateDetail.valueCredit) > 0)) {
      notification('warning', 'msg.transfers.line.valueRequired', 'alert.warning.title');
      return;
    }

    const accountOption = listAccount.find((a) => a.value === formStateDetail.idCtaCont);
    // Antes de agregar la línea: si la cuenta es de resultados y falta algún centro de costo, se avisa cuál.
    const issue = centerProblem({ control: costCenters.control, structure: costCenters.dimensions, accountType: accountOption?.accountType, centers: formStateDetail.costCenters });
    if (issue) {
      notification('warning', { text: intl.formatMessage({ id: issue.id }, issue.values) }, 'alert.warning.title');
      return;
    }
    const newLine = { ...formStateDetail, accountName: accountOption?.label || formStateDetail.accountName };

    if (editingLineIndex !== null) {
      setLines((prev) => prev.map((line, i) => (i === editingLineIndex ? newLine : line)));
      setEditingLineIndex(null);
    } else {
      setLines((prev) => [...prev, newLine]);
    }

    onResetFormDetail();
    setSendFormDetail(false);
  }

  const fnEditLine = (index) => {
    setEditingLineIndex(index);
    setBulkFormDetail({ ...lines[index], costCenters: lines[index].costCenters || [] });
    setSendFormDetail(false);
  }

  const fnRemoveLine = (index) => {
    setLines((prev) => prev.filter((_, i) => i !== index));
    if (editingLineIndex === index) {
      setEditingLineIndex(null);
      onResetFormDetail();
    }
  }

  useEffect(() => {
    setLoading(true);
    request.GET('accounting/settings/accountants/getSL', (resp) => {
      const listAccounts = resp.data.map((item) => buildAccountOption(item))
      setListLedgerAccount(listAccounts);
      setLoading(false);
    }, () => setLoading(false));
    request.GET('accounting/settings/accountants/format', (resp) => setAccountFormat(resp.data?.format || ''), () => { });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    {
      onInputChangeDetail,
      onResetFormDetail,
      formStateDetail,
      listAccount,
      costCenters,
      setLineCenters: (centers) => setBulkFormDetail({ costCenters: centers }),
      accountFormat,
      isFormValidDetail,
      sendFormDetail,
      setSendFormDetail,
      formValidationDetail,
      fnAddItem,
      fnEditLine,
      fnRemoveLine
    }
  )
}
