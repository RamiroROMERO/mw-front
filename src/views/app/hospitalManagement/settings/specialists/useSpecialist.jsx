import { useEffect, useState } from 'react'
import { request } from '@Helpers/core';
import { validInt, validBool } from '@Helpers/Utils';

export const useSpecialist = ({ setLoading }) => {
  const [idRecord, setIdRecord] = useState(0);
  const [currentItem, setCurrentItem] = useState({});
  const [data, setData] = useState([]);
  const [listSpecialties, setListSpecialties] = useState([]);
  const [openMsgQuestion, setOpenMsgQuestion] = useState(false);

  const fnGetData = () => {
    setLoading(true);
    request.GET('hospital/settings/specialists', (resp) => {
      const data = resp.data.map((item) => {
        item.specialty = item.specialtyName || ''
        item.statusIcon = validBool(item.status) ? <i className="medium-icon bi bi-check2-square" /> : <i className="medium-icon bi bi-square" />
        return item;
      });
      setData(data);
      setLoading(false);
    }, () => {
      setLoading(false);
    });
  }

  const fnEditDocument = (item) => {
    setCurrentItem(item);
  }

  const fnDeleteDocument = (item) => {
    setIdRecord(item.id);
    setOpenMsgQuestion(true);
  }

  const fnOkDelete = () => {
    setOpenMsgQuestion(false);
    if (validInt(idRecord) === 0) {
      return;
    }
    setLoading(true);
    request.DELETE(`hospital/settings/specialists/${idRecord}`, () => {
      setLoading(false);
      setIdRecord(0);
      setCurrentItem({});
      fnGetData();
    }, () => {
      setLoading(false);
    });
  }


  useEffect(() => {
    fnGetData();

    setLoading(true);
    request.GET('hospital/settings/specialties', (resp) => {
      const data = resp.data.map((item) => {
        item.value = item.id
        item.label = item.name
        return item;
      });
      setListSpecialties(data);
      setLoading(false);
    }, () => {
      setLoading(false);
    });
  }, []);

  const propsToMsgDelete = {
    title: "alert.question.title",
    open: openMsgQuestion,
    setOpen: setOpenMsgQuestion,
    fnOnOk: fnOkDelete,
    fnOnNo: () => { setIdRecord(0) }
  };

  return (
    {
      data,
      fnEditDocument,
      fnDeleteDocument,
      currentItem,
      setCurrentItem,
      fnGetData,
      propsToMsgDelete,
      listSpecialties
    }
  )
}
