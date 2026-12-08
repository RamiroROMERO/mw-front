import { useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import { Button } from 'reactstrap';
import Confirmation from '@Containers/ui/confirmationMsg';
import { companyDateCode } from '@Helpers/companyDate';
import { extensionsText, formatDate, formatSize } from './attachmentRules';
import { useAttachments } from './useAttachments';

// Panel de adjuntos de un documento (SPEC ERP-CRM-19): lista, adjuntar, abrir y eliminar. Solo aparece con Drive configurado y el documento ya guardado. `canUpload` y `canDelete` (fn_update y
// fn_delete de la pantalla del documento) solo ocultan los botones: el back valida igual. Un solo useIntl arriba: los
// textos nunca se piden dentro de condiciones.
const AttachmentsPanel = ({ documentType, documentId, refreshKey = 0, canUpload = true, canDelete = true }) => {
  const intl = useIntl();
  const t = (id, values) => intl.formatMessage({ id }, values);
  const { settings, rows, busy, visible, fnUpload, fnDownload, fnDelete } = useAttachments({ documentType, documentId, refreshKey });
  const inputRef = useRef(null);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);
  if (!visible) return null;

  const onPick = (event) => {
    const [file] = event.target.files || [];
    event.target.value = '';
    if (!file) return;
    const invalid = fnUpload(file);
    setError(invalid ? t(invalid.id, invalid.values) : '');
  };

  return (
    <div className="mb-3 p-3 border" style={{ borderRadius: '0.2rem' }} data-testid="attachments-panel">
      <div className="d-flex flex-wrap align-items-center gap-2">
        <b>{t('attachments.title')}:</b>
        <span className="small text-muted">{rows.length}</span>
        <input ref={inputRef} type="file" className="d-none" data-testid="attachments-input" accept={settings.extensions.map((ext) => `.${ext}`).join(',')} onChange={onPick} />
        {canUpload && (
          <Button size="xs" color="primary" disabled={busy} onClick={() => inputRef.current && inputRef.current.click()}>
            <i className="bi bi-paperclip" /> {t('attachments.button.add')}
          </Button>
        )}
        {busy && <span className="small text-muted">{t('attachments.working')}</span>}
        {error && <span className="small text-danger">{error}</span>}
      </div>
      {canUpload && <div className="small text-muted mt-1">{t('attachments.hint', { maxFileMb: settings.maxFileMb, maxFiles: settings.maxFiles, extensions: extensionsText(settings) })}</div>}
      {rows.length === 0 && <div className="small text-muted mt-2">{t('attachments.empty')}</div>}
      {rows.length > 0 && (
        <ul className="list-unstyled mt-2 mb-0">
          {rows.map((row) => (
            <li key={row.id} className="d-flex flex-wrap align-items-center gap-2 py-1 border-top">
              <i className="bi bi-file-earmark" />
              <span className="fw-bold">{row.name}</span>
              <span className="small text-muted">{formatSize(row.size)}</span>
              <span className="small text-muted">{[row.createdByName, formatDate(row.createdAt, companyDateCode())].filter(Boolean).join(' · ')}</span>
              <span className="ms-auto d-flex gap-1">
                <Button size="xs" color="primary" outline disabled={busy} title={t('attachments.button.open')} onClick={() => fnDownload(row)}><i className="bi bi-download" /></Button>
                {canDelete && <Button size="xs" color="danger" outline disabled={busy} title={t('attachments.button.delete')} onClick={() => setToDelete(row)}><i className="bi bi-trash" /></Button>}
              </span>
            </li>
          ))}
        </ul>
      )}
      <Confirmation open={Boolean(toDelete)} setOpen={(value) => { if (!value) setToDelete(null); }} textLegend={toDelete ? toDelete.name : ''} fnOnOk={() => { const row = toDelete; setToDelete(null); fnDelete(row); }} />
    </div>
  );
};

export default AttachmentsPanel;
