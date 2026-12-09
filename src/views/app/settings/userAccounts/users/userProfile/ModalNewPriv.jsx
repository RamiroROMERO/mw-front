import { useState, useMemo } from "react";
import { useIntl } from "react-intl";
import { Alert, Badge, Button, Card, CardBody, CardTitle, ModalBody, ModalFooter, Row } from "reactstrap";
import { request } from '@Helpers/core';
import { Colxx } from '@Components/common/CustomBootstrap';
import notification from '@Containers/ui/Notifications';

const PREFIX = 'page.users.privileges.modal.addPrivileges';

// Asignar privilegios pendientes a un usuario. Con la pestaña de pantallas ("1") se eligen además las opciones crear, editar y eliminar;
// los permisos especiales no las llevan. Sin privilegios pendientes solo se muestra la leyenda (nada que elegir). Un solo `useIntl` arriba:
// los textos nunca se piden dentro de condiciones.
const ModalNewPriv = (props) => {
  const { data, setOpen } = props;
  const { moduleName, listModulesDetail, userData, activeTabPriv, setLoading, fnGetData } = data;
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);

  const withOptions = activeTabPriv === "1";
  const pending = useMemo(
    () => listModulesDetail.filter((item) => item.typeId === parseInt(activeTabPriv, 10)),
    [listModulesDetail, activeTabPriv]
  );
  // Como antes, todos arrancan sin marcar: el usuario elige cuáles asignar.
  const [selected, setSelected] = useState([]);
  const [options, setOptions] = useState({ fnCreate: false, fnUpdate: false, fnDelete: false });

  const isSelected = (id) => selected.includes(id);
  const toggle = (id) => setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const allSelected = pending.length > 0 && selected.length === pending.length;
  const toggleAll = () => setSelected(allSelected ? [] : pending.map((item) => item.id));
  const toggleOption = (name) => setOptions((prev) => ({ ...prev, [name]: !prev[name] }));

  const fnAssignPrivileges = () => {
    if (selected.length === 0) {
      notification('warning', 'msg.required.list.privileges', 'alert.warning.title');
      return;
    }
    if (withOptions && !options.fnCreate && !options.fnUpdate && !options.fnDelete) {
      notification('warning', 'msg.required.select', 'alert.warning.title');
      return;
    }

    // SPEC v2-164-sr: un solo cuerpo { userId, items }; el módulo y el nombre de cada acceso los toma el back del catálogo.
    const flags = {
      fnCreate: options.fnCreate ? 1 : 0, fnUpdate: options.fnUpdate ? 1 : 0, fnDelete: options.fnDelete ? 1 : 0
    };
    const newData = {
      userId: userData.id,
      items: pending.filter((item) => isSelected(item.id)).map((item) => ({ code: item.code, ...flags, active: 1 }))
    };

    setLoading(true);
    request.POST('admin/userModules', newData, () => {
      fnGetData();
      setOpen(false);
      setLoading(false);
    }, () => {
      setLoading(false);
    });
  };

  const optionItems = [
    { name: 'fnCreate', label: `${PREFIX}.check.optCreate`, icon: 'bi bi-plus-circle' },
    { name: 'fnUpdate', label: `${PREFIX}.check.optUpdate`, icon: 'bi bi-pencil-square' },
    { name: 'fnDelete', label: `${PREFIX}.check.optDelete`, icon: 'bi bi-trash' }
  ];

  if (pending.length === 0) {
    return (
      <>
        <ModalBody>
          <Card>
            <CardBody>
          <CardTitle>{t(`${PREFIX}.general`)}</CardTitle>
          <Alert color="info" className="mb-0 text-center py-4">
            <i className="bi bi-check2-circle d-block mb-2" style={{ fontSize: '2rem' }} />
            <div>{t(`${PREFIX}.empty`)}</div>
            {moduleName && <div className="small mt-1">{moduleName}</div>}
          </Alert>
            </CardBody>
          </Card>
        </ModalBody>
        <ModalFooter>
          <Button color="danger" onClick={() => setOpen(false)}>
            <i className="bi bi-box-arrow-right" /> {t('button.exit')}
          </Button>
        </ModalFooter>
      </>
    );
  }

  return (
    <>
      <ModalBody>
        <Card>
          <CardBody>
        <CardTitle>{t(`${PREFIX}.general`)}</CardTitle>
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 pb-3 border-bottom">
          <div>
            <span className="text-muted text-small d-block">{t(`${PREFIX}.input.moduleName`)}</span>
            <h5 className="mb-0">{moduleName}</h5>
          </div>
          <div className="d-flex align-items-center gap-2">
            <Badge color="secondary" pill>{t(`${PREFIX}.pending`, { count: pending.length })}</Badge>
            <Badge color={selected.length ? 'primary' : 'light'} className={selected.length ? '' : 'text-muted'} pill>{t(`${PREFIX}.selected`, { count: selected.length })}</Badge>
            <Button size="xs" color="primary" outline onClick={toggleAll}>
              <i className={allSelected ? 'bi bi-square' : 'bi bi-check2-square'} /> {t(allSelected ? `${PREFIX}.selectNone` : `${PREFIX}.selectAll`)}
            </Button>
          </div>
        </div>
        <Row>
          <Colxx xxs="12" lg={withOptions ? '8' : '12'} className="mb-3">
            <div className="small text-muted mb-2">{t(`${PREFIX}.privileges.title`)}</div>
            <div style={{ maxHeight: '52vh', overflowY: 'auto' }} className="pe-1">
              <Row className="g-2">
                {pending.map((item) => (
                  <Colxx xxs="12" md={withOptions ? '12' : '6'} key={item.id}>
                    <label
                      htmlFor={`priv-${item.id}`}
                      className={`d-flex align-items-center gap-2 mb-0 px-3 py-2 border rounded ${isSelected(item.id) ? 'border-primary' : ''}`}
                      style={{ cursor: 'pointer', background: isSelected(item.id) ? 'rgba(13,110,253,0.08)' : undefined }}
                    >
                      <input className="form-check-input mt-0" type="checkbox" id={`priv-${item.id}`} checked={isSelected(item.id)} onChange={() => toggle(item.id)} />
                      <span className="flex-grow-1">{item.name}</span>
                      <span className="small text-muted">{item.code}</span>
                    </label>
                  </Colxx>
                ))}
              </Row>
            </div>
          </Colxx>
          {withOptions && (
            <Colxx xxs="12" lg="4" className="mb-3">
              <div className="small text-muted mb-2">{t(`${PREFIX}.options.title`)}</div>
              <div className="d-flex flex-column gap-2">
                {optionItems.map((opt) => (
                  <label
                    key={opt.name}
                    htmlFor={`opt-${opt.name}`}
                    className={`d-flex align-items-center gap-2 mb-0 px-3 py-2 border rounded ${options[opt.name] ? 'border-primary' : ''}`}
                    style={{ cursor: 'pointer', background: options[opt.name] ? 'rgba(13,110,253,0.08)' : undefined }}
                  >
                    <input className="form-check-input mt-0" type="checkbox" id={`opt-${opt.name}`} checked={options[opt.name]} onChange={() => toggleOption(opt.name)} />
                    <i className={opt.icon} />
                    <span>{t(opt.label)}</span>
                  </label>
                ))}
              </div>
              <div className="small text-muted mt-2">{t(`${PREFIX}.options.hint`)}</div>
            </Colxx>
          )}
        </Row>
          </CardBody>
        </Card>
      </ModalBody>
      <ModalFooter>
        <Button color="primary" disabled={selected.length === 0} onClick={fnAssignPrivileges}>
          <i className="iconsminds-save" /> {t('button.save')}
        </Button>
        <Button color="danger" onClick={() => setOpen(false)}>
          <i className="bi bi-box-arrow-right" /> {t('button.exit')}
        </Button>
      </ModalFooter>
    </>
  );
};

export default ModalNewPriv;
