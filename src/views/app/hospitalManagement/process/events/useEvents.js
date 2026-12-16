import { useEffect, useRef, useState } from 'react'
import { IntlMessages, formatDate } from '@Helpers/Utils';
import { request, buildUrl } from '@Helpers/core';
import { describeRange } from '@Components/modalSearch/searchRules';

const PAGE_SIZE = 50;

export const useEvents = ({ setLoading }) => {
  // Lista de eventos activos paginada y con búsqueda en el servidor (en una clínica pueden ser miles).
  const [data, setData] = useState([]);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({ totalRecords: 0, limit: PAGE_SIZE, offset: 0 });
  const view = useRef({ page: 1, search: '' });
  view.current = { page: currentPage, search };
  const latest = useRef(0);
  const [currentItem, setCurrentItem] = useState({});
  const [openModalEvents, setOpenModalEvents] = useState(false);
  const [openModalDetail, setOpenModalDetail] = useState(false);
  const [openModalHosp, setOpenModalHosp] = useState(false);
  const [openMsgCloseEvent, setOpenMsgCloseEvent] = useState(false);
  const [listAreas, setListAreas] = useState([]);
  const [listDoctors, setListDoctors] = useState([]);
  const [listPatients, setListPatients] = useState([]);
  const [listStores, setListStores] = useState([]);
  const [listReasons, setListReasons] = useState([]);
  const [listRooms, setListRooms] = useState([]);

  const fnNewEvent = () => {
    setCurrentItem({});
    setOpenModalEvents(true);
  }

  const fnEditDocument = (item) => {
    setCurrentItem(item);
    setOpenModalEvents(true);
  }

  const fnDetailDocument = (item) => {
    setCurrentItem(item);
    setOpenModalDetail(true);
  }

  const fnGoToHospitalization = (item) => {
    setCurrentItem(item);
    setOpenModalHosp(true);
  }

  const fnCloseDocument = (item) => {
    setCurrentItem(item);
    setOpenMsgCloseEvent(true);
  }

  const fnOkCloseEvent = () => {

    setLoading(true);
    request.POST(`hospital/process/events/${currentItem.id}/close`, {}, () => {
      setLoading(false);
      setOpenMsgCloseEvent(false);
      fnGetData();
    }, () => {
      setLoading(false);
    });
  }

  const [table] = useState({
    title: IntlMessages("page.events.table.title"),
    columns: [
      { text: IntlMessages("table.column.no"), dataField: "id", headerStyle: { 'width': '10%' } },
      { text: IntlMessages("table.column.date"), dataField: "dateEvent", headerStyle: { 'width': '10%' } },
      { text: IntlMessages("table.column.patient"), dataField: "patient", headerStyle: { 'width': '35%' } },
      { text: IntlMessages("table.column.hall"), dataField: "hall", headerStyle: { 'width': '20%' } },
      { text: IntlMessages("table.column.doctor"), dataField: "doctor", headerStyle: { 'width': '25%' } }
    ],
    data: [],
    options: {
      columnActions: 'options'
    },
    actions: [
      {
        color: 'warning',
        icon: 'pencil',
        onClick: fnEditDocument,
        toolTip: IntlMessages("button.edit")
      },
      {
        color: 'info',
        icon: 'list',
        onClick: fnDetailDocument,
        toolTip: IntlMessages("button.detail")
      },
      {
        color: 'success',
        icon: 'arrow-right',
        onClick: fnGoToHospitalization,
        toolTip: IntlMessages("button.goToHosp")
      },
      {
        color: 'secondary',
        icon: 'clipboard-x',
        onClick: fnCloseDocument,
        toolTip: IntlMessages("button.closeEvent")
      }
    ]
  });

  const fnGetData = () => {
    setLoading(true);
    latest.current += 1;
    const requestId = latest.current;
    const { page, search: text } = view.current;
    const params = { typeId: 1, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE, ...(text ? { search: text } : {}) };
    request.GET(buildUrl('hospital/process/events/getTable', params), (resp) => {
      if (requestId !== latest.current) return;
      const rows = resp.data.map((item) => {
        item.patient = item.hospExpedient?.name || '';
        item.hall = item.hospArea?.name || '';
        item.doctor = item.attendingSpecialist?.name || '';
        item.dateEvent = formatDate(item.date);
        return item;
      });
      setData(rows);
      setPagination(resp.pagination || { totalRecords: rows.length, limit: PAGE_SIZE, offset: 0 });
      setLoading(false);
    }, () => {
      if (requestId === latest.current) setLoading(false);
    });
  }

  useEffect(() => {
    fnGetData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, search]);

  useEffect(() => {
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
    request.GET('hospital/settings/specialists/getSL', (resp) => {
      const data = resp.data.map((item) => {
        item.value = item.id
        item.label = item.name
        return item;
      });
      setListDoctors(data);
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    setLoading(true);
    request.GET('hospital/process/expedients/getSL', (resp) => {
      const data = resp.data.map((item) => {
        item.value = item.id
        item.label = `${item.dni} | ${item.name}`
        return item;
      });
      setListPatients(data);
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
    request.GET('hospital/settings/reasons/getSL', (resp) => {
      const data = resp.data.map((item) => {
        item.value = item.id
        item.label = item.name
        return item;
      });
      setListReasons(data);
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
    buttonsHome: [
      {
        title: "button.event",
        icon: "bi bi-plus-lg",
        onClick: fnNewEvent
      }
    ],
    disableTab: [false, true, true]
  }

  const dataModalEvents = {
    setLoading,
    idPatientFile: 0,
    codeFile: '',
    dni: '',
    namePatient: '',
    listAreas,
    listDoctors,
    listPatients,
    typeEvent: 2,
    fnGetEvents: fnGetData,
    currentItem
  }

  const dataModalDetail = {
    setLoading,
    currentItem,
    listAreas,
    listStores
  }

  const dataModalHosp = {
    setLoading,
    currentItem,
    listDoctors,
    listReasons,
    listRooms,
    fnGetData
  }

  const propsToMsgDelete = {
    title: "page.events.alert.question.closeEvent.title",
    open: openMsgCloseEvent,
    setOpen: setOpenMsgCloseEvent,
    fnOnOk: fnOkCloseEvent,
    fnOnNo: () => { setCurrentItem({}) }
  };

  return (
    {
      propsToControlPanel,
      table: {
        ...table,
        data,
        options: {
          ...table.options,
          typePagination: 2,
          pageSize: PAGE_SIZE,
          searchDebounceMs: 300,
          currentPage,
          totalPages: Math.max(1, Math.ceil((Number(pagination.totalRecords) || 0) / (Number(pagination.limit) || PAGE_SIZE))),
          setCurrentPage,
          setSearch,
          paginationSummary: describeRange(pagination, data.length)
        }
      },
      dataModalEvents,
      openModalEvents,
      setOpenModalEvents,
      openModalDetail,
      setOpenModalDetail,
      dataModalDetail,
      openModalHosp,
      setOpenModalHosp,
      dataModalHosp,
      propsToMsgDelete
    }
  )
}
