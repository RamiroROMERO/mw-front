import { Card, CardBody, Row } from 'reactstrap';
import { InputField } from '@Components/inputFields';
import { formatNumber } from '@Helpers/Utils';
import { Colxx } from '@Components/common/CustomBootstrap';
import ReactTable from '@Components/reactTable';
import Modal from '@Components/modal';
import Confirmation from '@Containers/ui/confirmationMsg';
import HeaderReport from './HeaderReport';
import { useAccountsToPay } from './useAccountsToPay';

const AccountsToPay = ({ setLoading }) => {
  const { table, propsToTotal, propsToModalViewPdf, propsToHeader, propsToModalDetail, propsToModalReports, propsToMsgDelete } = useAccountsToPay({ setLoading });

  return (
    <>
      <Row>
        <Colxx xxs="12" className="mb-3">
          <Card>
            <CardBody>
              <HeaderReport {...propsToHeader} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Row>
        <Colxx xxs="12" className="mb-3">
          <ReactTable {...table} />
        </Colxx>
      </Row>
      <Row>
        <Colxx xxs="12" sm="6" md="4" lg="3" className="ms-auto mb-3">
          <Card>
            <CardBody>
              <InputField name="total" label={propsToTotal.label} value={formatNumber(propsToTotal.value)} type="text" disabled />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalDetail} />
      <Modal {...propsToModalViewPdf} />
      <Modal {...propsToModalReports} />
      <Confirmation {...propsToMsgDelete} />
    </>
  );
};
export default AccountsToPay;
