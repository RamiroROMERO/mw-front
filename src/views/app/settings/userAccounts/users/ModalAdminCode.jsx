import { useState } from 'react';
import { Button, Input, Modal, ModalBody, ModalFooter, ModalHeader } from 'reactstrap';
import { IntlMessages } from '@Helpers/Utils';

// Confirmación de una acción sobre las credenciales de otro usuario: pide el código de verificación del administrador.
const ModalAdminCode = ({ open, setOpen, fnOnOk, title, textLegend }) => {
  const [code, setCode] = useState('');
  const titleText = IntlMessages(title);
  const codeText = IntlMessages('page.users.input.adminCode');
  const okText = IntlMessages('button.ok');
  const cancelText = IntlMessages('button.cancel');

  const close = () => {
    setCode('');
    setOpen(false);
  };
  const accept = () => {
    const value = code.trim();
    if (!value) return;
    close();
    fnOnOk(value);
  };

  return (
    <Modal isOpen={open} toggle={close}>
      <ModalHeader toggle={close}>{titleText}</ModalHeader>
      <ModalBody>
        <p>{textLegend}</p>
        <label htmlFor="adminCode">{codeText}</label>
        <Input id="adminCode" name="adminCode" value={code} maxLength={20} autoComplete="one-time-code" onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') accept(); }} />
      </ModalBody>
      <ModalFooter>
        <Button color="primary" onClick={accept} disabled={!code.trim()}>{okText}</Button>
        <Button color="light" onClick={close}>{cancelText}</Button>
      </ModalFooter>
    </Modal>
  );
};

export default ModalAdminCode;
