import { useState } from "react";
import { Button, ModalBody, ModalFooter, Row } from "reactstrap";
import { Colxx } from '@Components/common/CustomBootstrap';
import { InputField } from '@Components/inputFields';
import { IntlMessages } from "@Helpers/Utils";

// Primer paso de "Buscar factura" (como el legacy): se pide el dato a buscar (nombre o RTN del cliente, número de factura o número interno) y con eso se consulta.
// Sin dato se abre la lista con las facturas más recientes.
const ModalSearchParam = ({ data, setOpen }) => {
  const { fnAccept, hint = 'page.invoicing.search.hint' } = data;
  const [text, setText] = useState('');
  const accept = () => { fnAccept(text.trim()); };

  return (
    <>
      <ModalBody>
        <Row>
          <Colxx xxs="12">
            <InputField
              label="page.invoicing.search.param"
              name="searchParam"
              value={text}
              onChange={({ target }) => setText(target.value)}
              onKeyDown={(event) => { if (event.key === 'Enter') accept(); }}
              autoFocus
            />
            <p className="text-muted small mb-0">{IntlMessages(hint)}</p>
          </Colxx>
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button color="primary" onClick={accept}>
          <i className="bi bi-search" />
          {` ${IntlMessages('button.search')}`}
        </Button>
        <Button color="danger" onClick={() => setOpen(false)}>
          <i className="bi bi-box-arrow-right" />
          {` ${IntlMessages('button.exit')}`}
        </Button>
      </ModalFooter>
    </>
  );
};

export default ModalSearchParam;
