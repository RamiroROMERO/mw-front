import { Button, ModalBody, ModalFooter, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import { IntlMessages } from '@Helpers/Utils';

// Elige el tipo de documento del libro a imprimir (o todos, cada uno en su página). Las opciones salen de los movimientos cargados.
export const ModalPrintByDocument = (props) => {
  const { data, setOpen } = props;
  const { documentCode, options, onChange, fnPrint } = data;

  return (
    <>
      <ModalBody>
        <Row>
          <Colxx xxs="12">
            <SearchSelect
              label="select.documentId"
              name="documentCode"
              inputValue={documentCode}
              options={options}
              onChange={onChange}
            />
          </Colxx>
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button color="primary" onClick={fnPrint}>
          <i className="iconsminds-printer" /> {IntlMessages('button.print')}
        </Button>
        <Button color="secondary" onClick={() => setOpen(false)}>
          <i className="bi bi-box-arrow-right" /> {IntlMessages('button.cancel')}
        </Button>
      </ModalFooter>
    </>
  );
};
