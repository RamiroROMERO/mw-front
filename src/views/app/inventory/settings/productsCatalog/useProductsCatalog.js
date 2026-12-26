import { validInt, validFloat, formatDate, IntlMessagesFn } from "@Helpers/Utils";
import { request, buildUrl, notifyError } from "@Helpers/core";
import { useEffect, useMemo, useRef, useState } from "react";
import ModalViewProd from "./ModalViewProd";
import ModalDistProducts from "./ModalDistProducts";
import ModalAddTrademarks from "./ModalAddTrademarks";
import { useForm } from "@Hooks/useForms";
import { PATH_FILES } from '/src/helpers/pathFiles';
import { ModalCompProduct } from "./ModalCompProduct";
import { canOpenComponents } from "./compoundRules";
import ModalImages from "./ModalImages";
import ModalCosts from "./ModalCosts";
import ModalCopy from "./ModalCopy";
import ModalAddToStores from "./ModalAddToStores";
import ModalExport from "./ModalExport";
import ModalDistributeAll from "./ModalDistributeAll";
import { NotificationManager } from "@Components/common/react-notifications";
import { useProductOptions } from "./useProductOptions";
import { withSelectedOption } from "./pagingRules";
import { validateProduct, buildProductPayload, normalizeProductForm, INITIAL_PRODUCT_FORM } from "./productRules";
import { shouldLookupByCode, canApplyLookup } from "./productLookupRules";
import { normalizeStock, shouldFetchStock } from "./stockRules";
import { recalculatePrice, recalculateAllPrices, calculateTaxValue, defaultPercentsPatch } from "./priceRules";

const useProductsCatalog = ({ setLoading, canEditCosts = false, canRefreshStock = false }) => {

  const [listClassifications, setListClassifications] = useState([]);
  const [listMeasurementUnits, setListMeasurementUnits] = useState([]);
  const [listPackagingUnits, setListPackagingUnits] = useState([]);
  const [listMarks, setListMarks] = useState([]);
  const [activeTab, setActiveTab] = useState('1');
  const [activeTabPrices, setActiveTabPrices] = useState('1');
  // Existencias por almacén (SPEC v2-14-sr): filas, total y si aplican al tipo de producto. Vienen del kardex vía el back.
  const [stock, setStock] = useState(() => normalizeStock(null));
  const [dataImages, setDataImages] = useState([]);
  const listTaxPercent = [{ id: "0.00", name: "0.00" }, { id: "15.00", name: "15.00" }, { id: "18.00", name: "18.00" }];
  const [sendForm, setSendForm] = useState(false);

  const [openMsgGenerateCode, setOpenMsgGenerateCode] = useState(false);
  const [openModalProducts, setOpenModalProducts] = useState(false);
  const [openMsgDeleteProd, setOpenMsgDeleteProd] = useState(false);
  const [openModalDistProduct, setOpenModalDistProduct] = useState(false);
  const [openModalAddTrademark, setOpenModalAddTrademark] = useState(false);
  const [openModalCompProduct, setOpenModalCompProduct] = useState(false);
  const [openModalImages, setOpenModalImages] = useState(false);
  const [openModalCosts, setOpenModalCosts] = useState(false);
  const [openModalCopy, setOpenModalCopy] = useState(false);
  const [openModalAddToStores, setOpenModalAddToStores] = useState(false);
  const [openModalExport, setOpenModalExport] = useState(false);
  const [openModalDistributeAll, setOpenModalDistributeAll] = useState(false);
  const [createdProductCode, setCreatedProductCode] = useState('');

  const msgCopySelectProduct = IntlMessagesFn('msg.copy.selectProduct');
  const msgCopyMissingClassificationType = IntlMessagesFn('msg.copy.missingClassificationType');
  const msgCopyMissingUnits = IntlMessagesFn('msg.copy.missingUnits');
  const msgCopyZeroCost = IntlMessagesFn('msg.copy.zeroCost');
  const msgRefreshStockSuccess = IntlMessagesFn('page.productsCatalog.msg.refreshStockSuccess');

  const { formState, onInputChange, onResetForm, setBulkForm } = useForm({ ...INITIAL_PRODUCT_FORM });

  // Mismas reglas que el back (productRules.js): errores por campo y sin llamar al back si alguna falla.
  // Tipo guardado del producto cargado (SPEC v2-15-sr): en una edición el costo solo se exige si un servicio pasa a otro tipo.
  const [storedType, setStoredType] = useState(undefined);
  const errors = useMemo(() => validateProduct(formState, formState.id > 0 ? storedType : undefined), [formState, storedType]);
  const isFormValid = Object.keys(errors).length === 0;
  const formValidation = useMemo(() => {
    const valid = {};
    ['code', 'name', 'description', 'typeId', 'type', 'packId', 'undinId', 'undoutId', 'tradeId', 'packQty', 'costValue', 'typeCalculateCost', 'typeCalculatePrice', 'percentTax'].forEach((field) => {
      valid[`${field}Valid`] = errors[field] || null;
    });
    return valid;
  }, [errors]);

  const { id, code, name, packQty, type, costValue, typeId, undinId, undoutId } = formState;

  // Combo de producto padre con búsqueda en el servidor (SPEC v2-18-sr); el padre actual siempre aparece en la lista.
  const { options: parentSearchOptions, onInputChange: onParentSearch } = useProductOptions();
  const listProducts = useMemo(() => withSelectedOption(parentSearchOptions, formState.parentProduct), [parentSearchOptions, formState.parentProduct]);

  // Valores actuales del formulario para la carga por código: la respuesta es asíncrona y no debe pisar lo que el usuario escribió.
  const currentRef = useRef({ id, code });
  currentRef.current = { id, code };

  // Pide las existencias del producto cargado (SPEC v2-14-sr). Una respuesta vieja nunca pisa a una más nueva. Si falla, el grid
  // queda vacío y no se avisa (igual que la última compra): la pantalla sigue siendo usable.
  const stockRequestRef = useRef(0);
  const fnLoadStock = (productCode) => {
    const requestId = ++stockRequestRef.current;
    request.GET(`inventory/settings/products/getStock/${encodeURIComponent(String(productCode).trim())}`, (res) => {
      if (requestId !== stockRequestRef.current) return;
      setStock(normalizeStock(res?.data));
    }, () => {
      if (requestId !== stockRequestRef.current) return;
      setStock(normalizeStock(null));
    });
  }

  // "Actualizar existencias" (SPEC v2-14-sr): recalcula inv_bodprod.existe de toda la empresa (productsStore/refreshStock,
  // privilegio 02.01.005 de Almacenes y Productos). Con un producto cargado vuelve a pedir su grid. Un rechazo (por ejemplo el 403
  // sin 02.01.005) muestra el mensaje real del back y el grid no cambia.
  const fnRefreshStock = () => {
    setLoading(true);
    request.POST('inventory/settings/productsStore/refreshStock', {}, () => {
      NotificationManager.success(msgRefreshStockSuccess, '', 4000, null, null, '');
      if (shouldFetchStock(currentRef.current)) fnLoadStock(currentRef.current.code);
    }, (err) => {
      notifyError(err, 'page.productsCatalog.msg.refreshStockError');
    }, false, () => setLoading(false));
  }

  // Pide el código al back (SPEC v2-07-sr): reserva el siguiente número de la clasificación elegida, o el contador de la
  // empresa si no hay ninguna. Un rechazo muestra su mensaje real y el código no cambia.
  const fnGenerateCode = () => {
    const body = validInt(typeId) > 0 ? { typeId } : {};
    setOpenMsgGenerateCode(false);
    request.POST('inventory/settings/products/generateCode', body, (res) => {
      const generated = res?.data?.code;
      if (generated) setBulkForm({ code: generated, parentProduct: generated });
    }, (err) => {
      notifyError(err, 'page.productsCatalog.msg.generateCodeError');
    }, false);
  }

  const fnConfirmGenerateCode = () => {
    if (validInt(typeId) > 0) {
      fnGenerateCode();
    } else {
      setOpenMsgGenerateCode(true);
    }
  }

  const fnViewProduct = (item) => {
    // normalizeProductForm: sin `null` ni columnas ausentes en los campos controlados (SPEC v2-15-sr).
    const form = normalizeProductForm(item);
    form.taxValue = parseFloat((form.percentTax / 100) * form.costValue).toFixed(2);
    setStoredType(form.type);
    setBulkForm(form);
    setOpenModalProducts(false);
    fnLoadStock(item.code);
    request.GET(`inventory/settings/products/getLastPurchase/${item.code}`, res => {
      const { data } = res;
      const purchaseData = { dateLastPurchase: data?.date ? formatDate(data.date) : '', provLastPurchase: data?.providerName || '', numLastPurchase: data?.invoiceNumber || '' }
      setBulkForm(purchaseData);
    }, () => { });
  }

  // Carga por código (SPEC v2-08-sr): al salir del campo Código con un producto nuevo, si el código ya existe se carga igual que
  // con Buscar. Un código que no existe es el caso normal de un alta: el back responde notFound y no se hace nada ni se avisa.
  const fnLoadByCode = () => {
    if (!shouldLookupByCode({ id, code })) return;
    const requestedCode = code.trim();
    request.GET(`inventory/settings/products/byCode/${encodeURIComponent(requestedCode)}`, (res) => {
      const item = res?.data;
      if (!item) return;
      if (!canApplyLookup({ requestedCode, currentCode: currentRef.current.code, currentId: currentRef.current.id })) return;
      fnViewProduct(item);
    }, () => { });
  }

  useEffect(() => {
    request.GET('inventory/settings/productsClassifications/getSL', (resp) => {
      const classifications = resp.data.map((item) => {
        return {
          label: item.name,
          value: item.id,
          codeSeq: item.codeSeq,
          codeInit: item.codeInit
        }
      });
      setListClassifications(classifications);
      setLoading(false);
    }, (err) => {
      setLoading(false);
    });
    request.GET('inventory/settings/measurementUnits/getSL', (resp) => {
      const measurementUnits = resp.data.map((item) => {
        return {
          label: item.name.toUpperCase(),
          value: item.id,
          isPackaging: !!item.isPackaging,
          id: item.id,
          name: item.name.toUpperCase(),
        }
      });
      const packagingUnits = measurementUnits.filter((item) => {
        return item.isPackaging;
      });
      setListPackagingUnits(packagingUnits);
      setListMeasurementUnits(measurementUnits);
      setLoading(false);
    }, (err) => {
      setLoading(false);
    });
    request.GET('inventory/settings/trademarks/getSL', (resp) => {
      const trademarks = resp.data.map((item) => {
        return {
          label: item.name,
          value: item.id
        }
      });
      setListMarks(trademarks);
      setLoading(false);
    }, (err) => {
      setLoading(false);
    });
  }, []);

  // "Nuevo" (SPEC v2-09-sr): limpia el formulario y carga en las seis casillas de porcentaje los de `inv_porp`. Sin fila o con
  // una falla quedan en 0 y no se avisa. La respuesta no se aplica si mientras tanto se cargó otro producto.
  const fnLoadDefaultPercents = () => {
    request.GET('inventory/settings/productsPercentages/default', (res) => {
      if (validInt(currentRef.current.id) !== 0) return;
      setBulkForm(defaultPercentsPatch(res?.data));
    }, () => { });
  }

  const fnNewProduct = () => {
    onResetForm();
    setStoredType(undefined);
    stockRequestRef.current += 1; // descarta una respuesta de existencias en vuelo
    setStock(normalizeStock(null));
    setSendForm(false);
    fnLoadDefaultPercents();
  }

  // Al abrir la pantalla los seis porcentajes ya vienen cargados, igual que tras "Nuevo" (SPEC v2-15-sr).
  useEffect(() => {
    fnLoadDefaultPercents();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al montar
  }, []);

  // Al salir de una casilla de porcentaje (pestaña Precios): calcula su valor y su total con el costo del tipo de cálculo.
  const fnCalculatePriceOf = (event) => {
    setBulkForm(recalculatePrice(formState, event.target.name));
  }

  // Cambio de un dato que entra en el cálculo (costo, tipo de costo, impuesto, "incluye ISV"): guarda el cambio y recalcula las
  // casillas con porcentaje. Solo lo dispara el usuario: cargar un producto no recalcula, para no pisar sus precios guardados.
  const onCostInputChange = (event) => {
    const { name, value, type, checked } = event.target;
    const next = { ...formState, [name]: type === 'checkbox' ? checked : value };
    onInputChange(event);
    setBulkForm({ ...recalculateAllPrices(next), taxValue: calculateTaxValue(next).toFixed(2) });
  }

  // Buscar (SPEC v2-18-sr): el modal pide el catálogo por páginas y con búsqueda en el servidor; ya no se descarga completo.
  const fnSearchProduct = () => {
    setOpenModalProducts(true);
  }

  // Payload de alta/edición y de "Copiar" (que clona este mismo payload con código/nombre/clasificación nuevos); ver productRules.js.
  const fnBuildProductPayload = () => buildProductPayload(formState, { isNew: validInt(id) === 0 });

  const fnSaveProduct = () => {
    setSendForm(true);
    if (!isFormValid) {
      return;
    }

    const newData = fnBuildProductPayload();

    if (id > 0) {
      setLoading(true);
      request.PUT(`inventory/settings/products/${id}`, newData, () => {
        setStoredType(newData.type);
        setLoading(false);
        warnCompoundWithoutComponents(id, newData.isCompound);
      }, (err) => {
        setLoading(false);
      });
    } else {
      setLoading(true);
      request.POST('inventory/settings/products', newData, (resp) => {
        onInputChange({ target: { name: 'id', value: resp.data.id } });
        setLoading(false);
        // SPEC v2-08-sr: tras el alta (no tras Copiar) se ofrece agregar el producto a los almacenes.
        setCreatedProductCode(newData.code);
        setOpenModalAddToStores(true);
      }, (err) => {
        setLoading(false);
      });
    }
  }

  // Aviso (no bloqueo) al guardar un producto compuesto sin componentes: el restaurante no puede venderlo con receta activa (SPEC ERP-CRM-22, entrega 4).
  const warnCompoundWithoutComponents = (productId, isCompound) => {
    if (!(Number(isCompound) === 1 || isCompound === true)) return;
    request.GET(`inventory/settings/products/${productId}/components`, (res) => {
      if (!Array.isArray(res?.data) || res.data.length === 0) createNotification('warning', 'page.productsCatalog.warning.compoundEmpty', 'alert.warning.title');
    }, () => {});
  };

  const fnDeleteProduct = () => {
    if (id > 0) {
      setOpenMsgDeleteProd(true);
    }
  }

  // Baja lógica (SPEC v2-06-sr): DELETE products/:id. El back la rechaza (product.inUse) si el producto tiene movimientos, documentos,
  // recetas u otros productos; request.DELETE muestra su mensaje real y el formulario conserva el producto. Solo si responde bien
  // se limpia el formulario. La casilla "Deshabilitado" (isDisabled) es otro camino y no se toca aquí.
  const fnRemoveProduct = () => {
    setOpenMsgDeleteProd(false);
    if (id && id > 0) {
      setLoading(true);
      request.DELETE(`inventory/settings/products/${id}`, () => {
        fnNewProduct();
        setLoading(false);
      }, () => {
        setLoading(false);
      });
    }
  }

  const fnComposed = () => {
    if (!canOpenComponents(formState)) return;
    setOpenModalCompProduct(true);
  }

  const fnDistribution = () => {
    if (code === '' || validInt(id) === 0) return;
    setOpenModalDistProduct(true)
  };

  // "Distribuir Todos" no depende del producto cargado: actúa sobre todos los que no tienen distribución.
  const fnDistributeAll = () => {
    setOpenModalDistributeAll(true);
  };

  const fnImages = () => {
    if (validInt(id) === 0) return;
    fnGetImages();
    setOpenModalImages(true);
  }

  const fnGetImages = () => {
    const id = code;
    setDataImages([]);

    setLoading(true);
    request.GET(buildUrl('inventory/settings/productPictures', { productCode: id }), (resp) => {
      const { data } = resp;

      if (data.length > 0) {
        data.map(async (item) => {
          const imageUrl = `${PATH_FILES.GET.PICTURES}${item.name}`;
          const imageObjectURL = await request.getFile(imageUrl);
          item.src = imageObjectURL
          setDataImages((prev) => [...prev, item]);
        });
      }
      setLoading(false);
    }, (err) => {
      setLoading(false);
    });
  }

  const fnCosts = () => {
    if (!canEditCosts || validInt(id) === 0) return;
    setOpenModalCosts(true);
  }

  const fnPrices = () => { }

  const fnBrands = () => {
    setOpenModalAddTrademark(true);
  }

  // Copiar Producto (inv_prod_copy.sc2 + Controlpanelbtn7.Click de inv_products.sc2):
  // mismas validaciones previas que el legacy antes de abrir el diálogo.
  const fnCopy = () => {
    if (validInt(id) === 0) {
      NotificationManager.error(msgCopySelectProduct, '', 4000, null, null, '');
      return;
    }
    if (validInt(typeId) === 0 || validInt(type) === 0) {
      NotificationManager.error(msgCopyMissingClassificationType, '', 4000, null, null, '');
      return;
    }
    if (validInt(undinId) === 0 || validInt(undoutId) === 0 || validFloat(packQty) === 0) {
      NotificationManager.error(msgCopyMissingUnits, '', 4000, null, null, '');
      return;
    }
    if (validFloat(costValue) === 0) {
      NotificationManager.error(msgCopyZeroCost, '', 4000, null, null, '');
      return;
    }
    setOpenModalCopy(true);
  }

  // El legacy resetea Descripción a vacío y arranca Existe/Elimina en 0 para el clon;
  // el resto de los campos (costos, precios, unidades, checks) se clonan tal cual.
  const fnSaveCopy = (newTypeId, newCode, newName) => {
    const newData = {
      ...fnBuildProductPayload(),
      code: newCode,
      name: newName,
      description: '',
      typeId: newTypeId,
      parentProduct: newCode
    };

    setLoading(true);
    request.POST('inventory/settings/products', newData, (resp) => {
      setBulkForm({
        ...newData,
        id: resp.data.id,
        dateLastPurchase: '',
        numLastPurchase: '',
        provLastPurchase: ''
      });
      setOpenModalCopy(false);
      setLoading(false);
    }, () => {
      setLoading(false);
    });
  }

  // Exportar a Excel (SPEC v2-12-sr): exporta lo guardado en la DB, no lo que está en el formulario.
  const fnExport = () => setOpenModalExport(true);

  const propsToControlPanel = {
    fnNew: fnNewProduct,
    fnSearch: fnSearchProduct,
    fnSave: fnSaveProduct,
    fnDelete: fnDeleteProduct,
    buttonsHome: [
      {
        title: "button.composed",
        icon: "bi bi-list-check",
        onClick: fnComposed,
        disabled: !canOpenComponents(formState)
      },
      {
        title: "button.distribution",
        icon: "bi bi-diagram-3",
        onClick: fnDistribution
      },
      {
        title: "button.images",
        icon: "bi bi-image",
        onClick: fnImages
      },
      {
        title: "button.export",
        icon: "bi bi-file-earmark-excel",
        onClick: fnExport
      }
    ],
    buttonsOptions: [
      ...(canEditCosts ? [{
        title: "button.costs",
        icon: "bi bi-coin",
        onClick: fnCosts
      }] : []),
      {
        title: "button.prices",
        icon: "bi bi-tag",
        onClick: fnPrices
      },
      {
        title: "button.brands",
        icon: "bi bi-bookmark-check",
        onClick: fnBrands
      },
      {
        title: "button.copy",
        icon: "bi bi-files",
        onClick: fnCopy
      },
      {
        title: "button.distributeAll",
        icon: "bi bi-diagram-3-fill",
        onClick: fnDistributeAll
      },
      ...(canRefreshStock ? [{
        title: "button.refreshStock",
        icon: "bi bi-arrow-repeat",
        onClick: fnRefreshStock
      }] : [])
    ],
    buttonsAdmin: []
  }

  const propsToModalViewProd = {
    ModalContent: ModalViewProd,
    title: "page.productsCatalog.modal.viewProduct.title",
    open: openModalProducts,
    setOpen: setOpenModalProducts,
    maxWidth: 'lg',
    data: {
      fnSelectItem: fnViewProduct
    }
  }

  const propsToModalDistProduct = {
    ModalContent: ModalDistProducts,
    title: "page.productsCatalog.modal.distProduct.title",
    open: openModalDistProduct,
    setOpen: setOpenModalDistProduct,
    maxWidth: 'lg',
    data: {
      setLoading,
      productId: id,
      productCode: code,
      productName: name,
      listPackagingUnits,
      product: formState
    }
  }

  const propsToModalDistributeAll = {
    ModalContent: ModalDistributeAll,
    title: "page.productsCatalog.modal.distAll.title",
    open: openModalDistributeAll,
    setOpen: setOpenModalDistributeAll,
    maxWidth: 'lg',
    data: {
      setLoading
    }
  }

  const propsToModalCompProduct = {
    ModalContent: ModalCompProduct,
    title: "page.productsCatalog.modal.compProduct.title",
    open: openModalCompProduct,
    setOpen: setOpenModalCompProduct,
    maxWidth: 'lg',
    data: {
      setLoading,
      productId: id,
      productCode: code,
      productName: name
    }
  }

  const propsToModalAddTrademarks = {
    ModalContent: ModalAddTrademarks,
    title: "page.storesProducts.modal.tademarks",
    open: openModalAddTrademark,
    setOpen: setOpenModalAddTrademark,
    maxWidth: 'sm',
    data: {
      setLoading,
      setListTrademarks: setListMarks
    }
  }

  const propsToModalImagesProduct = {
    ModalContent: ModalImages,
    title: "page.productsCatalog.modal.imageProduct.title",
    open: openModalImages,
    setOpen: setOpenModalImages,
    valueTitle: `${code} - ${name}`,
    maxWidth: 'md',
    data: {
      productCode: code,
      dataImages,
      fnGetImages,
      setLoading
    }
  }

  const propsToModalCosts = {
    ModalContent: ModalCosts,
    title: "page.productsCatalog.modal.costs.title",
    open: openModalCosts,
    setOpen: setOpenModalCosts,
    maxWidth: 'md',
    data: {
      setLoading,
      productId: id,
      productCode: code,
      productName: name,
      productType: type,
      costs: { costValue, lastCostValue: formState.lastCostValue, maxCostValue: formState.maxCostValue },
      setBulkForm
    }
  }

  const propsToModalCopy = {
    ModalContent: ModalCopy,
    title: "page.productsCatalog.modal.copy.title",
    open: openModalCopy,
    setOpen: setOpenModalCopy,
    maxWidth: 'md',
    data: {
      currentCode: code,
      currentName: name,
      currentTypeId: typeId,
      listClassifications,
      fnSaveCopy
    }
  }

  const propsToModalAddToStores = {
    ModalContent: ModalAddToStores,
    title: "page.productsCatalog.modal.addToStores.title",
    open: openModalAddToStores,
    setOpen: setOpenModalAddToStores,
    maxWidth: 'sm',
    data: {
      productCode: createdProductCode
    }
  }

  const propsToModalExport = {
    ModalContent: ModalExport,
    title: "page.productsCatalog.modal.export.title",
    open: openModalExport,
    setOpen: setOpenModalExport,
    maxWidth: 'sm',
    data: {}
  }

  const propsToMsgCode = {
    open: openMsgGenerateCode,
    setOpen: setOpenMsgGenerateCode,
    fnOnOk: fnGenerateCode,
    size: 'lg',
    title: "msg.required.select.classification"
  }

  const propsToMsgDeleteProduct = {
    open: openMsgDeleteProd,
    setOpen: setOpenMsgDeleteProd,
    fnOnOk: fnRemoveProduct,
    title: "alert.question.title"
  }

  return {
    formState,
    formValidation,
    isFormValid,
    onInputChange,
    onCostInputChange,
    fnCalculatePriceOf,
    onResetForm,
    setBulkForm,
    listClassifications,
    listMarks,
    listMeasurementUnits,
    listPackagingUnits,
    listTaxPercent,
    listProducts,
    onParentSearch,
    activeTab,
    setActiveTab,
    activeTabPrices,
    setActiveTabPrices,
    sendForm,
    fnConfirmGenerateCode,
    fnLoadByCode,

    stock,
    propsToControlPanel,
    propsToMsgDeleteProduct,
    propsToMsgCode,
    propsToModalViewProd,
    propsToModalDistProduct,
    propsToModalDistributeAll,
    propsToModalAddTrademarks,
    propsToModalCompProduct,
    propsToModalImagesProduct,
    propsToModalCosts,
    propsToModalCopy,
    propsToModalAddToStores,
    propsToModalExport
  }

};

export default useProductsCatalog;