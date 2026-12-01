import Modal from '@Components/modal';
import ReactTable from '@Components/reactTable'
import { Card, CardBody, Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import { usePurchaseForProvider } from '../purchaseForProvider/usePurchaseForProvider';
import HeaderReport from '../purchaseForProvider/HeaderReport';
import TotalsReport from '../purchaseReport/TotalsReport';

const Content = ({ setLoading }) => {

  const type = 'services';

  const {table, dataTotals, propsToHeaderReport, propsToModalViewPdf} = usePurchaseForProvider({setLoading, type});

  const propsToTotals = {
    ...dataTotals
  }

  return (
    <>
      <Row>
        <Colxx xxs="12" className='mb-3'>
          <Card>
            <CardBody>
              <HeaderReport {...propsToHeaderReport} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Row>
        <Colxx xxs="12" className='mb-3'>
            <ReactTable {...table}/>
          </Colxx>
        </Row>
      <Row>
        <Colxx xxs="12">
          <Card>
            <CardBody>
              <TotalsReport {...propsToTotals} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalViewPdf} />
    </>
  )
}

export default Content