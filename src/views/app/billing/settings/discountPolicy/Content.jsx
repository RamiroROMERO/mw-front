import { useIntl } from 'react-intl';
import { Card, CardBody, Row, Button, Table, Input } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import Confirmation from '@Containers/ui/confirmationMsg';
import SearchSelect from '@Components/SearchSelect/SearchSelect';
import useDiscountPolicy, { validatePolicy } from './useDiscountPolicy';

// Política de descuentos (SPEC v2-208-sr): % máximo sin aprobación, global o por vendedor.
const DiscountPolicy = ({ setLoading }) => {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id });
  const { rows, sellers, sellerId, setSellerId, percent, setPercent, sendForm, fnSave, fnEdit, fnAskRemove, propsToMsgDelete } = useDiscountPolicy({ setLoading });
  const error = sendForm ? validatePolicy(percent) : null;
  const options = [{ value: 0, label: t('discountPolicy.global') }, ...sellers];

  return (
    <Row>
      <Colxx xxs="12">
        <Card className="mb-3"><CardBody>
          <p className="text-muted">{t('discountPolicy.note')}</p>
          <Row>
            <Colxx xxs="12" md="5">
              <SearchSelect label="discountPolicy.seller" name="sellerId" inputValue={sellerId} options={options} onChange={(e) => setSellerId(Number(e.target.value) || 0)} />
            </Colxx>
            <Colxx xxs="12" md="4">
              <label className="form-label">{t('discountPolicy.percent')} *</label>
              <Input value={percent} invalid={!!error} inputMode="decimal" maxLength={6} onChange={(e) => setPercent(e.target.value)} />
              {error && <div className="text-danger small">{t(error)}</div>}
            </Colxx>
            <Colxx xxs="12" md="3" className="d-flex align-items-end">
              <Button color="primary" onClick={fnSave}>{t('button.save')}</Button>
            </Colxx>
          </Row>
        </CardBody></Card>
        <Card><CardBody>
          <Table size="sm" responsive>
            <thead><tr><th>{t('discountPolicy.seller')}</th><th className="text-end">{t('discountPolicy.percent')}</th><th /></tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={3} className="text-muted">{t('discountPolicy.empty')}</td></tr>}
              {rows.map((r) => (
                <tr key={r.sellerId}>
                  <td>{Number(r.sellerId) === 0 ? t('discountPolicy.global') : r.sellerName}</td>
                  <td className="text-end">{Number(r.maxPercent).toFixed(2)}</td>
                  <td className="text-end">
                    <Button size="xs" color="warning" className="me-1" onClick={() => fnEdit(r)}><i className="simple-icon-pencil" /></Button>
                    <Button size="xs" color="danger" onClick={() => fnAskRemove(r)}><i className="simple-icon-trash" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </CardBody></Card>
      </Colxx>
      <Confirmation {...propsToMsgDelete} />
    </Row>
  );
};

export default DiscountPolicy;
