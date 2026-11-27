import { useEffect, useMemo, useState } from 'react';
import { Button, ModalBody, ModalFooter, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { ContainerWithLabel } from '@Components/containerWithLabel';
import { InputField } from '@Components/inputFields';
import { SimpleSelect } from '@Components/simpleSelect';
import { Checkbox } from '@Components/checkbox';
import DateCalendar from '@Components/dateCalendar';
import { formatNumber, IntlMessages } from '@Helpers/Utils';
import { useForm } from '@Hooks';
import { calculatePosLine, discountPercentFromValue, exceedsStock, priceChoices, validatePosLine } from './posLineRules';

// Línea de la venta del POS (como las Cotizaciones): después de buscar y elegir el producto se digita cantidad, precio y descuento. Sin el permiso de editar precio del
// cajero el precio solo se elige entre los del producto (el back lo vuelve a exigir). El impuesto es el del producto o 0 (línea exenta de ISV).
const ModalPosLine = (props) => {
  const { data, setOpen } = props;
  const { currentLine, fnSave, canEditPrice = false, canSeeStock = true, controlStock = false, discountOptions = [], dateOutControl = false } = data;

  const [sendForm, setSendForm] = useState(false);
  const { formState, onInputChange, onBulkForm } = useForm({ ...currentLine });
  const { productCode, description, unitProd, stock, qty, price, subtotal, discountId, discountPercent, discountValue, taxPercent, taxValue, total, productTax, lotCode, expirationDate } = formState;

  // IntlMessages es un hook: se piden los textos una vez aquí arriba, nunca dentro de una condición.
  const priceLockedText = IntlMessages('page.quotes.priceLocked');
  const stockWarningText = IntlMessages('page.pointSales.line.stockWarning');

  const choices = useMemo(() => priceChoices(currentLine), [currentLine]);
  const lineError = validatePosLine(formState);
  const errorOf = (id) => (sendForm && lineError === id ? id : null);
  const availableStock = exceedsStock({ controlStock, line: formState });

  useEffect(() => {
    onBulkForm(calculatePosLine({ qty, price, discountPercent, taxPercent }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qty, price, discountPercent, taxPercent]);

  // Un porcentaje digitado a mano ya no es el de un descuento del catálogo; el valor digitado se convierte a porcentaje del subtotal.
  const onDiscountPercentChange = ({ target }) => onBulkForm({ discountPercent: target.value, discountId: 0 });
  const onDiscountValueChange = ({ target }) => onBulkForm({ discountPercent: discountPercentFromValue(target.value, subtotal), discountId: 0 });
  const onDiscountSelect = ({ target }) => {
    const chosen = discountOptions.find((item) => String(item.id) === String(target.value));
    onBulkForm({ discountId: chosen ? chosen.id : 0, discountPercent: chosen ? Number(chosen.percentValue) : 0 });
  };

  const taxableTax = Number(productTax) > 0 ? Number(productTax) : 0;
  const isExempt = Number(taxPercent) === 0 && taxableTax > 0;
  const onExemptChange = ({ target }) => onBulkForm({ taxPercent: target.checked ? 0 : taxableTax });

  const onSave = () => {
    setSendForm(true);
    if (lineError) return;
    fnSave(formState);
  };

  return (
    <>
      <ModalBody>
        <Row>
          <Colxx xxs={12} md={4}>
            <InputField label='input.productCode' name='productCode' value={productCode} onChange={onInputChange} disabled />
          </Colxx>
          <Colxx xxs={12} md={8}>
            <InputField label='page.storesProducts.select.product' name='description' value={description} onChange={onInputChange} disabled />
          </Colxx>
          <Colxx xxs={12} md={6}>
            <InputField label='input.outputUnit' name='unitProd' value={unitProd} onChange={onInputChange} disabled />
          </Colxx>
          {canSeeStock && (
            <Colxx xxs={12} md={6}>
              <InputField label='input.currentExistence' name='stock' value={stock ?? ''} onChange={onInputChange} disabled />
            </Colxx>
          )}
          <Colxx xxs={12} md={6}>
            <InputField
              label='input.qty'
              name='qty'
              value={qty}
              onChange={onInputChange}
              invalid={!!errorOf('page.quotes.error.line.qty')}
              feedbackText={errorOf('page.quotes.error.line.qty')}
            />
          </Colxx>
          <Colxx xxs={12} md={6}>
            <InputField
              label='input.price'
              name='price'
              value={price}
              onChange={onInputChange}
              disabled={!canEditPrice}
              invalid={!!errorOf('page.quotes.error.line.price')}
              feedbackText={errorOf('page.quotes.error.line.price')}
            />
          </Colxx>
        </Row>
        {availableStock !== null && <p className='text-warning small mb-1'>{`${stockWarningText} ${formatNumber(availableStock)}`}</p>}
        {!canEditPrice && <p className='text-muted small'>{priceLockedText}</p>}
        {choices.length > 0 && (
          <Row className='mb-3'>
            {choices.map((value, index) => (
              <Colxx key={`${index}-${value}`} xxs={4}>
                <Button color={Number(price) === value ? 'primary' : 'light'} size='sm' block onClick={() => onInputChange({ target: { name: 'price', value } })}>{formatNumber(value)}</Button>
              </Colxx>
            ))}
          </Row>
        )}
        {dateOutControl && (
          <Row>
            <Colxx xxs={12} md={6}>
              <InputField label='page.invoicing.input.lotCode' name='lotCode' value={lotCode || ''} onChange={onInputChange} maxLength={50} />
            </Colxx>
            <Colxx xxs={12} md={6}>
              <DateCalendar value={expirationDate || ''} name='expirationDate' label='page.invoicing.input.dateOut' onChange={onInputChange} />
            </Colxx>
          </Row>
        )}
        <Row>
          <Colxx xxs={12}>
            <InputField label='input.subtotal' name='subtotal' value={subtotal} onChange={onInputChange} disabled />
          </Colxx>
        </Row>
        <Row>
          <Colxx xxs={12}>
            <ContainerWithLabel label='input.discount'>
              <Row>
                {discountOptions.length > 0 && (
                  <Colxx xxs={12}>
                    <SimpleSelect name='discountId' label='page.invoicing.input.discountCatalog' value={discountId || 0} onChange={onDiscountSelect} options={discountOptions} />
                  </Colxx>
                )}
                <Colxx xxs={12} sm={5}>
                  <InputField
                    label='input.percent'
                    name='discountPercent'
                    value={discountPercent}
                    onChange={onDiscountPercentChange}
                    invalid={!!errorOf('page.quotes.error.line.discount')}
                    feedbackText={errorOf('page.quotes.error.line.discount')}
                  />
                </Colxx>
                <Colxx xxs={12} sm={7}>
                  <InputField label='input.discount' name='discountValue' value={discountValue} onChange={onDiscountValueChange} />
                </Colxx>
              </Row>
            </ContainerWithLabel>
          </Colxx>
        </Row>
        <Row>
          <Colxx xxs={12}>
            <ContainerWithLabel label='input.tax'>
              <Row>
                <Colxx xxs={12} sm={5}>
                  <InputField label='input.percent' name='taxPercent' value={taxPercent} onChange={onInputChange} disabled />
                </Colxx>
                <Colxx xxs={12} sm={7}>
                  <InputField label='input.tax' name='taxValue' value={taxValue} onChange={onInputChange} disabled />
                </Colxx>
              </Row>
              {taxableTax > 0 && <Checkbox label='page.quotes.taxExempt' name='isExempt' value={isExempt} onChange={onExemptChange} />}
            </ContainerWithLabel>
          </Colxx>
        </Row>
        <hr />
        <Row>
          <Colxx xxs={12}>
            <h3 className='text-end'>{`Total: ${formatNumber(total, 'Lps. ', 2)}`}</h3>
          </Colxx>
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button color='primary' onClick={onSave}>
          <i className='bi bi-plus' />
          {` ${IntlMessages('button.add')}`}
        </Button>
        <Button color='danger' onClick={() => setOpen(false)}>
          <i className='bi bi-box-arrow-right' />
          {` ${IntlMessages('button.exit')}`}
        </Button>
      </ModalFooter>
    </>
  );
};

export default ModalPosLine;
