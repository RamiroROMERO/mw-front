import { useEffect, useState } from 'react'
import { formatDate } from '@Helpers/Utils';
import { request } from '@Helpers/core';
import DateHelper from '@Helpers/DateHelper';
import { daysStay } from '../events/eventRules';

export const useHospitalizations = ({ setLoading }) => {
  const [currentItem, setCurrentItem] = useState({});
  const [openModalDetail, setOpenModalDetail] = useState(false);
  const [openModalRoom, setOpenModalRoom] = useState(false);
  const [openMsgDischarge, setOpenMsgDischarge] = useState(false);
  const [listAreas, setListAreas] = useState([]);
  const [listStores, setListStores] = useState([]);
  const [listRooms, setListRooms] = useState([]);

  const fnDetailDocument = (item) => {
    setCurrentItem(item);
    setOpenModalDetail(true);
  }

  const fnChangeRoom = (item) => {
    setCurrentItem(item);
    setOpenModalRoom(true);
  }

  const fnDischarge = (item) => {
    setCurrentItem(item);
    setOpenMsgDischarge(true);
  }

  const fnOkDischarge = () => {
    setLoading(true);
    request.POST(`hospital/process/hospitalizations/${currentItem.id}/discharge`, { dateOut: DateHelper.format(DateHelper.now()) }, () => {
      setLoading(false);
      setOpenMsgDischarge(false);
      fnGetData();
    }, () => {
      setLoading(false);
    });
  }

  const [data, setData] = useState([]);

  const fnGetData = () => {
    setLoading(true);
    request.GET('hospital/process/hospitalizations', (resp) => {
      const data = resp.data.map((item) => {
        item.patient = item.hospExpedient?.name || '';
        item.room = item.hospRoom?.name || '';
        item.doctor = item.responsibleSpecialist?.name || item.attendingSpecialist?.name || '';
        item.dateEvent = formatDate(item.dateIn || item.date);
        item.daysStay = daysStay(item, DateHelper.format(DateHelper.now()));
        return item;
      });
      setData(data);
      setLoading(false);
    }, () => {
      setLoading(false);
    });
  }

  useEffect(() => {
    fnGetData();

    setLoading(true);
    request.GET('hospital/settings/areas/getSL', (resp) => {
      const data = resp.data.map((item) => {
        item.value = item.id
        item.label = item.name
        return item;
      });
      setListAreas(data);
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    setLoading(true);
    request.GET('inventory/settings/stores/getSL?type=1', (resp) => {
      const data = resp.data.map((item) => {
        item.value = item.id
        item.label = item.name
        return item;
      });
      setListStores(data);
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    setLoading(true);
    request.GET('hospital/settings/rooms/getSL', (resp) => {
      const data = resp.data.map((item) => {
        item.value = item.id
        item.label = item.name
        return item;
      });
      setListRooms(data);
      setLoading(false);
    }, () => {
      setLoading(false);
    });
  }, []);

  const propsToControlPanel = {
    disableTab: [false, true, true]
  }

  const dataModalDetail = {
    setLoading,
    currentItem,
    listAreas,
    listStores
  }

  const dataModalRoom = {
    setLoading,
    currentItem,
    listRooms,
    fnGetData
  }

  const propsToMsgDischarge = {
    title: "page.hospitalizations.alert.question.discharge.title",
    open: openMsgDischarge,
    setOpen: setOpenMsgDischarge,
    fnOnOk: fnOkDischarge,
    fnOnNo: () => { setCurrentItem({}) }
  };

  return (
    {
      propsToControlPanel,
      data,
      fnDetailDocument,
      fnChangeRoom,
      fnDischarge,
      openModalDetail,
      setOpenModalDetail,
      dataModalDetail,
      openModalRoom,
      setOpenModalRoom,
      dataModalRoom,
      propsToMsgDischarge
    }
  )
}
