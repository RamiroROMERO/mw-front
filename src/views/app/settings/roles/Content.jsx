import { Button, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import ReactTable from '@Components/reactTable';
import Confirmation from '@Containers/ui/confirmationMsg';
import { IntlMessages } from '@Helpers/Utils';
import RoleEditor from './RoleEditor';
import { useRoles } from './useRoles';

const Roles = ({ setLoading }) => {
  const { table, fnNew, propsToEditor, propsToMsgDelete, editing } = useRoles({ setLoading });
  return (
    <>
      <Row>
        <Colxx xxs="12" className="mb-3 div-action-button-container">
          <Button color="primary" onClick={fnNew} disabled={editing}><i className="bi bi-plus-circle" /> {IntlMessages('page.roles.button.new')}</Button>
        </Colxx>
      </Row>
      <RoleEditor {...propsToEditor} />
      <Row>
        <Colxx xxs="12">
          <ReactTable {...table} />
        </Colxx>
      </Row>
      <Confirmation {...propsToMsgDelete} />
    </>
  );
};
export default Roles;
