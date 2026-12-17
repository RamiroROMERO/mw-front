import { useState, useEffect } from 'react';
import { request } from '@Helpers/core';

export const validatePolicy = (percent) => {
  const text = String(percent).trim();
  const n = Number(text);
  if (text === '' || !Number.isFinite(n) || n < 0 || n > 100 || !/^\d+(\.\d{1,2})?$/.test(text)) return 'discountPolicy.error.percent';
  return null;
};

// Política de descuentos (SPEC v2-208-sr): límite global (vendedor 0) y excepciones por vendedor.
const useDiscountPolicy = ({ setLoading }) => {
  const [rows, setRows] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [sellerId, setSellerId] = useState(0);
  const [percent, setPercent] = useState('');
  const [sendForm, setSendForm] = useState(false);
  const [toRemove, setToRemove] = useState(null);
  const [openConfirm, setOpenConfirm] = useState(false);

  const fnGet = () => {
    setLoading(true);
    request.GET('billing/settings/discountPolicy', (resp) => { setRows(resp.data || []); setLoading(false); }, () => setLoading(false));
  };

  useEffect(() => {
    fnGet();
    request.GET('admin/users/getSellers', (resp) => {
      setSellers((resp.data || []).map((r) => ({ value: Number(r.id), label: r.sellerCode ? `${r.sellerCode} - ${r.name}` : r.name })));
    }, () => {});
  }, []);

  const fnSave = () => {
    setSendForm(true);
    if (validatePolicy(percent)) return;
    setLoading(true);
    request.PUT('billing/settings/discountPolicy', { sellerId: Number(sellerId) || 0, maxPercent: Number(percent) }, () => {
      setSendForm(false); setPercent(''); setSellerId(0); fnGet();
    }, () => setLoading(false));
  };

  const fnEdit = (row) => { setSellerId(Number(row.sellerId)); setPercent(String(row.maxPercent)); setSendForm(false); };

  const fnAskRemove = (row) => { setToRemove(row); setOpenConfirm(true); };

  const fnRemove = () => {
    if (!toRemove) return;
    setOpenConfirm(false);
    setLoading(true);
    request.DELETE(`billing/settings/discountPolicy/${toRemove.sellerId}`, () => { setToRemove(null); fnGet(); }, () => setLoading(false));
  };

  const propsToMsgDelete = { open: openConfirm, setOpen: setOpenConfirm, fnOnOk: fnRemove, title: 'alert.question.title' };

  return { rows, sellers, sellerId, setSellerId, percent, setPercent, sendForm, fnSave, fnEdit, fnAskRemove, propsToMsgDelete };
};

export default useDiscountPolicy;
