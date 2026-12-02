import { useEffect, useState } from 'react';
import { ModalBody, ModalFooter, Button, Row } from 'reactstrap';
import { SimpleTable } from '@Components/SimpleTable/SimpleTable';
import { Colxx } from '@Components/common/CustomBootstrap';
import { IntlMessages, formatNumber } from '@Helpers/Utils';
import { request } from '@Helpers/core';
import { usePdfPreview } from '@Hooks';
import Modal from '@Components/modal';

export const ModalSchedule = ({ data, setOpen }) => {
  const { assetId, setLoading } = data;
  const [lines, setLines] = useState([]);
  const { previewPdf, propsToModalViewPdf } = usePdfPreview({ setLoading, title: 'modal.viewDocument.depreciationSchedule' });

  const columns = [
    { title: 'table.column.date', field: 'date' },
    { title: 'page.fixedAssets.table.month', field: 'monthName' },
    { title: 'page.fixedAssets.table.year', field: 'year' },
    { title: 'table.column.value', field: 'value', align: 'right', cell: (line) => formatNumber(line.value) },
    { title: 'page.fixedAssets.title.status', field: 'statusName' }
  ];

  useEffect(() => {
    if (!assetId) return;
    setLoading(true);
    request.GET(`fixedAssets/reports/depreciationSchedule/${assetId}`, (resp) => {
      setLines(resp.data);
      setLoading(false);
    }, () => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assetId]);

  return (
    <>
      <ModalBody style={{ maxHeight: 420, overflowY: 'auto' }}>
        <Row>
          <Colxx xxs="12">
            <SimpleTable columns={columns} data={lines} size="sm" wrap={false} rowIdPrefix="schedule" />
          </Colxx>
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button
          color="primary"
          onClick={() => previewPdf({ path: 'fixedAssets/reports/depreciationSchedule', id: assetId, valueTitle: assetId })}
        >
          <i className="bi bi-printer" /> {IntlMessages('button.print')}
        </Button>
        <Button color="danger" onClick={() => setOpen(false)}>
          <i className="bi bi-box-arrow-right" />{` ${IntlMessages('button.exit')}`}
        </Button>
      </ModalFooter>
      <Modal {...propsToModalViewPdf} />
    </>
  );
}
