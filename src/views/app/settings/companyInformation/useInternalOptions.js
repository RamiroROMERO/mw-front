import { useEffect } from 'react'
import { request } from '@Helpers/core';
import { validInt } from '@Helpers/Utils';
import { useForm } from '@Hooks/useForms';

// Los campos del servidor de correo se guardan solo desde su propio modal (SPEC v2-162-sr): aquí no se reenvían.
const MAIL_FIELDS = ['mailServer', 'mailPort', 'mailSsl', 'mailEmail', 'mailUser', 'mailPass', 'mailCopy1', 'mailCopy2', 'mailCopy3', 'sendMailGenInvoice', 'sendMailGenOC', 'sendMailGenProvPayment', 'sendMailReminders', 'reminderMailHour', 'reminderMailLast', 'hasMailPass'];
const withoutMail = (form) => Object.fromEntries(Object.entries(form).filter(([key]) => !MAIL_FIELDS.includes(key)));

export const useInternalOptions = ({ companyId, setLoading, setOpen }) => {

  const { formState, onInputChange, onBulkForm } = useForm({
    id: 0,
    coffeeControl: false,
    farmsConrol: false,
    activitiesControl: false,
    containerControl: false,
    flourControl: false,
    laboratoryControl: false,
    hospitalControl: false,
    closeControl: false,
    costCenterControl: false,
    requirePurchaseOrder: false,
    sellerMenu: false,
    inventoryMenu: false,
    accountingMenu: false,
    bankMenu: false,
    taxesMenu: false,
    fixedAssetsMenu: false,
    rrhhMenu: false,
    hospitalMenu: false,
    laboratoryMenu: false,
    radiologyMenu: false,
    exportControl: false,
    comercialControl: false,
    posControl: false,
    payrollSeatControl: false,
    hotelMenu: false,
    projectsMenu: false,
    restaurantMenu: false,
    percentSAR: '',
    exchangeType: 0,
    formatDate: 'DMY'
  });

  useEffect(() => {
    setLoading(true);
    const url = `admin/companyInternalSettings?companyId=${companyId}`;
    request.GET(url, resp => {
      const { data } = resp;
      let intData = {}
      if (data.length > 0) intData = data[0];
      if (intData.id) {
        onBulkForm(intData);
      }
      setLoading(false);
    }, () => {
      setLoading(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fnSaveIntOptions = () => {
    setLoading(true);
    if (validInt(formState.id) === 0) {

      request.POST('admin/companyInternalSettings', withoutMail(formState), () => {
        setOpen(false);
        setLoading(false);
      }, () => {
        setOpen(false);
        setLoading(false);
      });
    } else {
      request.PUT(`admin/companyInternalSettings/${formState.id}`, withoutMail(formState), () => {
        setOpen(false)
        setLoading(false);
      }, () => {
        setOpen(false)
        setLoading(false);
      })
    }
  }

  return (
    {
      formState,
      onInputChange,
      fnSaveIntOptions
    }
  )
}
