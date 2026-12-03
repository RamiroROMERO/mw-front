import { Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import HeaderHistory from './HeaderHistory';
import HistoryTimeline from './HistoryTimeline';
import { useChangeHistory } from './useChangeHistory';

const ChangeHistory = ({ setLoading }) => {
  const { propsToHeader, propsToTimeline } = useChangeHistory({ setLoading });
  return (
    <>
      <Row>
        <Colxx xxs="12" className="mb-3">
          <Card>
            <CardBody>
              <HeaderHistory {...propsToHeader} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <HistoryTimeline {...propsToTimeline} />
    </>
  );
};
export default ChangeHistory;
