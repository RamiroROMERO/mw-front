import { Link } from 'react-router-dom';
import { Card, CardBody } from 'reactstrap';
import IntlMessages from '@Helpers/IntlMessages';

const NoAccess = () => (
  <Card>
    <CardBody className="text-center py-5">
      <p className="display-4 fw-bold mb-3">403</p>
      <p className="mb-4"><IntlMessages id="error.user.unauthorized" /></p>
      <Link to="/" className="btn btn-primary"><IntlMessages id="pages.go-back-home" /></Link>
    </CardBody>
  </Card>
);

export default NoAccess;
