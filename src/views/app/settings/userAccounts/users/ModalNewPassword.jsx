import { useRef, useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Input, InputGroup } from 'reactstrap';
import { IntlMessages } from '@Helpers/Utils';

// Muestra UNA sola vez la contraseña temporal generada, para copiarla y enviarla al usuario. No se guarda en ningún lado: al cerrar se pierde.
const ModalNewPassword = ({ data, onClose }) => {
  const [copied, setCopied] = useState(false);
  const input = useRef(null);

  const close = () => {
    setCopied(false);
    onClose();
  };

  // `navigator.clipboard` solo existe en https o localhost; si no, se copia la selección del cuadro.
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(data.password);
      setCopied(true);
    } catch {
      input.current?.select();
      setCopied(document.execCommand('copy'));
    }
  };

  return (
    <Modal isOpen={!!data} toggle={close} backdrop="static">
      <ModalHeader toggle={close}>{IntlMessages('modal.newPassword.title')}</ModalHeader>
      <ModalBody>
        <p className="font-weight-bold">{data?.name} — {data?.userName}</p>
        <InputGroup>
          <Input innerRef={input} readOnly value={data?.password || ''} className="text-monospace" onFocus={(e) => e.target.select()} />
          <Button color="primary" onClick={copy}>
            <i className={copied ? 'bi bi-check-lg' : 'bi bi-clipboard'} /> {IntlMessages(copied ? 'modal.newPassword.copied' : 'modal.newPassword.copy')}
          </Button>
        </InputGroup>
        <p className="text-muted mt-3 mb-0">{IntlMessages('modal.newPassword.legend')}</p>
      </ModalBody>
      <ModalFooter>
        <Button outline color="primary" onClick={close}><i className="bi bi-x-lg" /> {IntlMessages('button.exit')}</Button>
      </ModalFooter>
    </Modal>
  );
};

export default ModalNewPassword;
