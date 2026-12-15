import { Row } from 'reactstrap';
import { Colxx } from '@Components/common/CustomBootstrap';
import Modal from "@Components/modal";
import { InternalOptionsModal } from './InternalOptionsModal';
import { MailOptionsModal } from './MailOptionsModal';
import { useCompanyInf } from './useCompanyInf';
import Detail from './Detail';

const CompanyInformation = (props) => {
  const { setLoading } = props;

  const {companyId, propsToDetail, openInternalOptionsModal, openMailOptionsModal, setOpenInternalOptionsModal, setOpenMailOptionsModal} = useCompanyInf({setLoading});

  const propsToModalInternalOptions = {
    ModalContent: InternalOptionsModal,
    title: "page.companyInformation.modal.availableMenus",
    open: openInternalOptionsModal,
    setOpen: setOpenInternalOptionsModal,
    maxWidth: 'md',
    data: {
      companyId,
      setLoading
    }
  };
  const propsToModalMailOptions = {
    ModalContent: MailOptionsModal,
    title: "page.companyInformation.modal.mailOptions",
    open: openMailOptionsModal,
    setOpen: setOpenMailOptionsModal,
    maxWidth: 'lg',
    data: {
      companyId,
      setLoading
    }
  };

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Detail {...propsToDetail}/>
        </Colxx>
      </Row>
      <Modal {...propsToModalInternalOptions} />
      <Modal {...propsToModalMailOptions} />
    </>
  );
}
export default CompanyInformation;