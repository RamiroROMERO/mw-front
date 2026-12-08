import { Card, CardBody, Row } from 'reactstrap';
import { Colxx, Separator } from '@Components/common/CustomBootstrap';
import Confirmation from '@Containers/ui/confirmationMsg';
import ControlPanel from '@Components/controlPanel';
import Modal from '@Components/modal';
import { useProjects } from './useProjects';
import ProjectDetail from './ProjectDetail';
import ModalViewProjects from './ModalViewProjects';
import ModalCloseProject from './ModalCloseProject';
import ModalProjectBudget from './ModalProjectBudget';
import ModalProjectEstimates from './ModalProjectEstimates';
import ModalProjectRetention from './ModalProjectRetention';
import AttachmentsPanel from '@Components/attachments/AttachmentsPanel';

const Projects = (props) => {
  const { setLoading } = props;
  const {
    tableData, openModalView, setOpenModalView, fnView, propsToControlPanel, propsToDetail, propsToMsgDelete, propsToMsgAction, openModalClose, setOpenModalClose, closeData, openModalBudget, setOpenModalBudget, budgetData, openModalEstimates, setOpenModalEstimates, estimatesData, openModalRetention, setOpenModalRetention, retentionData, attachmentsData
  } = useProjects({ setLoading });

  const propsToModalView = {
    ModalContent: ModalViewProjects,
    title: 'page.accProjects.table.title',
    open: openModalView,
    setOpen: setOpenModalView,
    maxWidth: 'lg',
    data: { tableData, fnView }
  };
  const propsToModalClose = {
    ModalContent: ModalCloseProject,
    title: 'page.accProjects.modal.close.title',
    open: openModalClose,
    setOpen: setOpenModalClose,
    maxWidth: 'sm',
    data: closeData
  };

  const propsToModalBudget = {
    ModalContent: ModalProjectBudget,
    title: 'page.accProjects.budget.title',
    open: openModalBudget,
    setOpen: setOpenModalBudget,
    maxWidth: 'lg',
    data: budgetData
  };

  const propsToModalEstimates = {
    ModalContent: ModalProjectEstimates,
    title: 'page.accProjects.estimate.title',
    open: openModalEstimates,
    setOpen: setOpenModalEstimates,
    maxWidth: 'xl',
    data: estimatesData
  };

  const propsToModalRetention = {
    ModalContent: ModalProjectRetention,
    title: 'page.accProjects.retention.title',
    open: openModalRetention,
    setOpen: setOpenModalRetention,
    maxWidth: 'md',
    data: retentionData
  };

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card className="mb-3">
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-3" />
              <ProjectDetail {...propsToDetail} />
              <div className="mt-3"><AttachmentsPanel documentType="PROJECT" documentId={attachmentsData.projectId} canUpload={attachmentsData.canUpload} canDelete={attachmentsData.canDelete} /></div>
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Confirmation {...propsToMsgDelete} />
      <Confirmation {...propsToMsgAction} />
      <Modal {...propsToModalView} />
      <Modal {...propsToModalClose} />
      <Modal {...propsToModalBudget} />
      <Modal {...propsToModalEstimates} />
      <Modal {...propsToModalRetention} />
    </>
  );
};

export default Projects;
