import { Modal } from "reactstrap";
import Header from './Header';

const ModalMW = (props) => {
  const { title, valueTitle = "", ModalContent, open, setOpen, maxWidth, data, fullscreen = false, dialogStyle } = props;
  return (
    <>
      <Modal
        isOpen={open}
        toggle={() => setOpen(!open)}
        size={maxWidth}
        style={dialogStyle}
        fullscreen={fullscreen || "sm"}
        backdrop={true}
        fade={true}
        onOpened={() => document.querySelector('.modal.show [data-autofocus]')?.focus()}
        labelledBy="mw-modal-title"
      // scrollable
      >
        <Header title={title} valueTitle={valueTitle} fnClose={setOpen} />
        <ModalContent data={data} setOpen={setOpen} />
      </Modal>
    </>
  )
}

export default ModalMW;