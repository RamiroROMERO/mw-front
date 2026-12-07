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

const Projects = (props) => {
  const { setLoading } = props;
  const {
    tableData, openModalView, setOpenModalView, fnView, propsToControlPanel, propsToDetail, propsToMsgDelete, propsToMsgAction, openModalClose, setOpenModalClose, closeData, openModalBudget, setOpenModalBudget, budgetData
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

  return (
    <>
      <Row>
        <Colxx xxs="12">
          <Card className="mb-3">
            <CardBody>
              <ControlPanel {...propsToControlPanel} />
              <Separator className="mt-2 mb-3" />
              <ProjectDetail {...propsToDetail} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Confirmation {...propsToMsgDelete} />
      <Confirmation {...propsToMsgAction} />
      <Modal {...propsToModalView} />
      <Modal {...propsToModalClose} />
      <Modal {...propsToModalBudget} />
    </>
  );
};

export default Projects;
