import { getPrivilegeData } from '@Helpers/Utils';
import AttachmentsPanel from './AttachmentsPanel';

// Panel de adjuntos de un documento con los permisos de SU pantalla (adjuntar = fn_update, eliminar = fn_delete del privilegio `privilege`; el back valida igual). Solo aparece con el
// documento guardado y Drive configurado (lo decide AttachmentsPanel). SPEC v2-218-sr (B-23).
const ScreenAttachments = ({ documentType, documentId, privilege, className = 'mt-3' }) => {
  const screen = getPrivilegeData(privilege) || {};
  return (
    <div className={className}>
      <AttachmentsPanel documentType={documentType} documentId={documentId} canUpload={Boolean(screen.fnUpdate)} canDelete={Boolean(screen.fnDelete)} />
    </div>
  );
};

export default ScreenAttachments;
