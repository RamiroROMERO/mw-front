import { Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import HeaderEmailLog from './HeaderEmailLog';
import EmailLogTable from './EmailLogTable';
import { useEmailLog } from './useEmailLog';

const EmailLogContent = ({ setLoading }) => {
  const { propsToHeader, propsToTable } = useEmailLog({ setLoading });
  return (
    <>
      <Row>
        <Colxx xxs="12" className="mb-3">
          <Card>
            <CardBody>
              <HeaderEmailLog {...propsToHeader} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <EmailLogTable {...propsToTable} />
    </>
  );
};
export default EmailLogContent;
