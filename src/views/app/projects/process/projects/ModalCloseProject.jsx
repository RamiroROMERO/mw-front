import { useState } from 'react';
import { Button, ModalBody, ModalFooter, Row } from 'reactstrap';
import { useIntl } from 'react-intl';
import { Colxx } from '@Components/common/CustomBootstrap';
import DateCalendar from '@Components/dateCalendar';

// Cerrar un proyecto pide la fecha de cierre (hoy por defecto, no futura y no anterior al inicio). El back valida igual y rechaza el cierre si quedan documentos sin terminar.
const ModalCloseProject = ({ data, setOpen }) => {
  const intl = useIntl();
  const { startDate, today, fnConfirmClose, validateCloseDate } = data;
  const [closeDate, setCloseDate] = useState(today);
  const [sent, setSent] = useState(false);
  const problem = validateCloseDate({ closeDate, startDate }, today);

  const onAccept = () => {
    setSent(true);
    if (problem) return;
    fnConfirmClose(closeDate);
  };

  return (
    <>
      <ModalBody>
        <Row>
          <Colxx xxs="12">
            <p className="mb-2">{intl.formatMessage({ id: 'page.accProjects.modal.close.text' })}</p>
            <DateCalendar name="closeDate" label="page.accProjects.input.closeDate" value={closeDate} maxDate={new Date(`${today}T12:00:00`)}
              onChange={(e) => setCloseDate(e.target.value)} feedbackText={sent ? problem || undefined : undefined} />
          </Colxx>
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button color="primary" onClick={onAccept}><i className="bi bi-check-lg" /> {intl.formatMessage({ id: 'page.accProjects.action.close' })}</Button>
        <Button color="secondary" onClick={() => setOpen(false)}><i className="bi bi-x-lg" /> {intl.formatMessage({ id: 'button.cancel' })}</Button>
      </ModalFooter>
    </>
  );
};

export default ModalCloseProject;
