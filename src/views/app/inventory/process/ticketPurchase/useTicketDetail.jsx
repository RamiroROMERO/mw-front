import { useMemo, useState } from 'react';
import { useForm } from '@Hooks'
import { emptyLine, toFormValidation, validateLine } from './ticketPurchaseRules';

// Formulario "agregar producto" de la boleta. Las reglas son las de ticketPurchaseRules.js (las mismas del DTO del back): errores por campo
// y la línea no se agrega mientras alguno falle. El catálogo de productos (ModalViewProd) trae sus propias filas por páginas: ya no se
// descarga todo el stock para abrir el buscador.
export const useTicketDetail = ({ accountingActive }) => {
  const [openModalProducts, setOpenModalProducts] = useState(false);
  // Modal con los valores de la línea: se abre con "Agregar Producto" y al editar una línea de la tabla.
  const [openModalLine, setOpenModalLine] = useState(false);
  const [sendFormDeta, setSendFormDeta] = useState(false);

  const { formState: formStateDeta, onInputChange: onInputChangeDeta, onResetForm: onResetFormDeta, onBulkForm: onBulkFormDeta } = useForm(emptyLine());

  const errorsDeta = useMemo(() => validateLine(formStateDeta, { accountingActive }), [formStateDeta, accountingActive]);
  const formValidationDeta = useMemo(() => toFormValidation(errorsDeta), [errorsDeta]);
  const isFormValidDeta = Object.keys(errorsDeta).length === 0;

  const fnViewProducts = () => setOpenModalProducts(true);

  // "Agregar Producto": línea nueva y vacía en la modal.
  const fnAddLine = () => {
    onResetFormDeta();
    setSendFormDeta(false);
    setOpenModalLine(true);
  }

  // La fila es la del catálogo (`code`, `name`): se llena el código y el nombre y se vuelve a la modal de la línea; el nombre sigue editable.
  const fnSelectProduct = (item) => {
    onBulkFormDeta({ productCode: item.code ?? '', nameProduct: item.name ?? '' });
    setOpenModalProducts(false);
  }

  return (
    {
      formStateDeta,
      onInputChangeDeta,
      fnViewProducts,
      fnAddLine,
      openModalLine,
      setOpenModalLine,
      fnSelectProduct,
      openModalProducts,
      setOpenModalProducts,
      onBulkFormDeta,
      sendFormDeta,
      setSendFormDeta,
      formValidationDeta,
      isFormValidDeta,
      onResetFormDeta
    }
  )
}
