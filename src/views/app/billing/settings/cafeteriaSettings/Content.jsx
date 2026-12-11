import { useIntl } from 'react-intl';
import { Button, Card, CardBody, FormGroup, Input, Label, Modal, ModalBody, ModalFooter, ModalHeader, Nav, NavItem, NavLink, Row, Col, Table } from 'reactstrap';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { formatNumber } from '@Helpers/Utils';
import useCafeteriaSettings from './useCafeteriaSettings';
import CheckoutSettings from './CheckoutSettings';
import PrintersSettings from './PrintersSettings';
import { CATEGORY_ICONS, FIELD_ROWS, MAX_GROUPS_PER_ITEM, ORDERABLE, SMALL_MODALS, TABS, cellValue, priceOf } from './cafeteriaSettingsRules';

// Ajustes de la cafetería (SPEC ERP-CRM-22, entrega 1). Un solo `useIntl`: los textos nunca se piden dentro de condiciones.
const CafeteriaSettings = ({ setLoading }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const s = useCafeteriaSettings({ setLoading });
  const show = (key) => (s.sendForm && s.errors[key]) || null;
  const display = (row, column) => {
    const value = cellValue(s.tab, column, row, s.lists);
    if (column === 'mode') return t(`page.cafeteriaSettings.mode.${value}`);
    if (typeof value === 'boolean') return value ? t('page.cafeteriaSettings.yes') : t('page.cafeteriaSettings.no');
    return value === undefined || value === null ? '' : String(value);
  };
  const unit = s.units.find((u) => u.id === Number(s.form.unitId));

  const renderField = (field) => {
    const value = s.form[field.key];
    const error = show(field.key);
    const label = <Label>{t(field.label)}{field.required ? ' *' : ''}</Label>;
    const feedback = error && <div className="text-danger small mt-1">{t(error)}</div>;
    if (field.type === 'icon') {
      return (
        <FormGroup key={field.key}>{label}
          <div className="d-flex flex-wrap gap-2">
            <Button type="button" size="sm" outline color={value ? 'secondary' : 'primary'} onClick={() => s.onChange(field.key, '')} title={t('page.cafeteriaSettings.noIcon')}><i className="bi bi-slash-circle fs-5" /></Button>
            {CATEGORY_ICONS.map((name) => (
              <Button key={name} type="button" size="sm" outline={value !== name} color="primary" onClick={() => s.onChange(field.key, name)} title={name} aria-label={name}><i className={`bi bi-${name} fs-5`} /></Button>
            ))}
          </div>{feedback}
        </FormGroup>
      );
    }
    if (field.type === 'check') {
      return <FormGroup check className="mb-3" key={field.key}><Label check><Input type="checkbox" checked={Boolean(value)} onChange={(e) => s.onChange(field.key, e.target.checked)} /> {t(field.label)}</Label></FormGroup>;
    }
    if (field.type === 'mode') {
      return (
        <FormGroup key={field.key}>{label}
          <Input type="select" value={value} onChange={(e) => s.onChange(field.key, Number(e.target.value))}>
            <option value={1}>{t('page.cafeteriaSettings.mode.1')}</option>
            <option value={2}>{t('page.cafeteriaSettings.mode.2')}</option>
          </Input>
        </FormGroup>
      );
    }
    if (field.type === 'qty') {
      return <FormGroup key={field.key}>{label}<Input type="number" step="0.00001" min="0" invalid={!!error} value={value} onChange={(e) => s.onChange(field.key, e.target.value)} />{feedback}</FormGroup>;
    }
    if (field.type === 'ref') {
      return (
        <FormGroup key={field.key}>{label}
          <Input type="select" invalid={!!error} value={value} onChange={(e) => s.onChange(field.key, e.target.value)}>
            <option value="">{t('page.cafeteriaSettings.select')}</option>
            {(s.lists[field.entity] || []).map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}
          </Input>{feedback}
        </FormGroup>
      );
    }
    if (field.type === 'product') {
      return (
        <FormGroup key={field.key}>{label}
          <SearchSelect name="productCode" inputValue={value} options={s.productOptions} onChange={(e) => s.onChange('productCode', e.target.value === '0' ? '' : e.target.value)} onInputChange={s.onProductSearch} feedbackText={error || undefined} />
        </FormGroup>
      );
    }
    // Número con lista cerrada de valores (copias de la comanda: de 1 a 5): select, para que no puedan digitar 50.
    if (field.options) {
      return (
        <FormGroup key={field.key}>{label}
          <Input type="select" invalid={!!error} value={value} onChange={(e) => s.onChange(field.key, Number(e.target.value))}>
            {field.options.map((option) => <option key={option} value={option}>{option}</option>)}
          </Input>{feedback}
        </FormGroup>
      );
    }
    if (field.type === 'unit') {
      return (
        <FormGroup key={field.key}>{label}
          <Input type="select" invalid={!!error} value={value} disabled={!s.form.productCode} onChange={(e) => s.onChange('unitId', e.target.value)}>
            <option value="">{t('page.cafeteriaSettings.select')}</option>
            {s.units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </Input>{feedback}
          {unit && <small className="text-muted">{t('page.cafeteriaSettings.price', { price: formatNumber(priceOf(unit, s.form.priceType)) })}</small>}
        </FormGroup>
      );
    }
    return (
      <FormGroup key={field.key}>{label}
        <Input type={field.type === 'color' ? 'color' : (field.type === 'text' ? 'text' : 'number')} step={field.type === 'money' ? '0.01' : undefined} min={field.min} max={field.max}
          maxLength={field.type === 'text' ? field.max : undefined} invalid={!!error} value={field.type === 'color' && !value ? '#ffffff' : value}
          onChange={(e) => s.onChange(field.key, e.target.value)} />
        {field.type === 'color' && value && <Button color="link" size="sm" onClick={() => s.onChange(field.key, '')}>{t('page.cafeteriaSettings.clearColor')}</Button>}
        {feedback}
      </FormGroup>
    );
  };

  return (
    <>
      <CheckoutSettings />
      <PrintersSettings />
      <Nav tabs className="mb-3">
        {TABS.map((tab) => <NavItem key={tab}><NavLink active={s.tab === tab} className="cursor-pointer" onClick={() => s.changeTab(tab)}>{t(`page.cafeteriaSettings.tab.${tab}`)}</NavLink></NavItem>)}
      </Nav>
      <Card>
        <CardBody>
          <div className="d-flex justify-content-between mb-3">
            <h5 className="mb-0">{t(`page.cafeteriaSettings.tab.${s.tab}`)}</h5>
            <Button color="primary" size="sm" onClick={s.openNew}><i className="bi bi-plus-circle" /> {t('page.cafeteriaSettings.new')}</Button>
          </div>
          <Table hover responsive size="sm">
            <thead><tr>{s.columns.map((column) => <th key={column}>{t(`page.cafeteriaSettings.field.${column}`)}</th>)}<th style={{ width: 210 }} /></tr></thead>
            <tbody>
              {s.rows.length === 0 && <tr><td colSpan={s.columns.length + 1} className="text-muted">{t('page.cafeteriaSettings.empty')}</td></tr>}
              {s.rows.map((row) => (
                <tr key={row.id}>
                  {s.columns.map((column) => <td key={column}>{display(row, column)}</td>)}
                  <td className="text-end text-nowrap">
                    {ORDERABLE.includes(s.tab) && (
                      <>
                        <Button color="secondary" outline size="sm" className="me-1" disabled={!s.isMovable(row, -1)} onClick={() => s.move(row, -1)} aria-label={t('page.cafeteriaSettings.moveUp')}><i className="bi bi-arrow-up" /></Button>
                        <Button color="secondary" outline size="sm" className="me-1" disabled={!s.isMovable(row, 1)} onClick={() => s.move(row, 1)} aria-label={t('page.cafeteriaSettings.moveDown')}><i className="bi bi-arrow-down" /></Button>
                      </>
                    )}
                    <Button color="warning" size="sm" className="me-1" onClick={() => s.openEdit(row)} aria-label={t('page.cafeteriaSettings.edit')}><i className="bi bi-pencil" /></Button>
                    <Button color="danger" size="sm" onClick={() => s.askDelete(row)} aria-label={t('page.cafeteriaSettings.delete')}><i className="bi bi-trash" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </CardBody>
      </Card>

      <Modal isOpen={s.open} toggle={() => s.setOpen(false)} size={SMALL_MODALS.includes(s.tab) ? 'sm' : undefined} centered scrollable>
        <ModalHeader toggle={() => s.setOpen(false)}>{t(`page.cafeteriaSettings.tab.${s.tab}`)}</ModalHeader>
        <ModalBody>
          {s.fields.filter((f) => !(FIELD_ROWS[s.tab] || []).includes(f.key)).map(renderField)}
          {(FIELD_ROWS[s.tab] || []).length > 0 && (
            <Row>{s.fields.filter((f) => FIELD_ROWS[s.tab].includes(f.key)).map((f) => <Col key={f.key} xs={f.key === 'name' ? 8 : 4}>{renderField(f)}</Col>)}</Row>
          )}
          {s.tab === 'items' && (
            <FormGroup>
              <Label>{t('page.cafeteriaSettings.field.groupIds')} <small className="text-muted">({t('page.cafeteriaSettings.maxGroups', { max: MAX_GROUPS_PER_ITEM })})</small></Label>
              {(s.lists.groups || []).length === 0 && <div className="text-muted">{t('page.cafeteriaSettings.noGroups')}</div>}
              {(s.lists.groups || []).map((group) => (
                <FormGroup check key={group.id}><Label check><Input type="checkbox" checked={(s.form.groupIds || []).includes(group.id)} onChange={() => s.onToggleGroup(group.id)} /> {group.name}</Label></FormGroup>
              ))}
            </FormGroup>
          )}
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => s.setOpen(false)}>{t('page.cafeteriaSettings.cancel')}</Button>
          <Button color="primary" onClick={s.save}>{t('page.cafeteriaSettings.save')}</Button>
        </ModalFooter>
      </Modal>

      <Modal isOpen={Boolean(s.deleteTarget)} toggle={s.cancelDelete} centered>
        <ModalHeader toggle={s.cancelDelete}>{t('page.cafeteriaSettings.deleteTitle')}</ModalHeader>
        <ModalBody>{t('page.cafeteriaSettings.deleteText', { name: s.deleteTarget?.name || '' })}</ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={s.cancelDelete}>{t('page.cafeteriaSettings.cancel')}</Button>
          <Button color="danger" onClick={s.confirmDelete}>{t('page.cafeteriaSettings.delete')}</Button>
        </ModalFooter>
      </Modal>
    </>
  );
};

export default CafeteriaSettings;
