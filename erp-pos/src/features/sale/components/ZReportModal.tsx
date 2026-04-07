import React from 'react';
import { FileText } from 'lucide-react';
import { TouchModal } from '../../../components/ui/TouchModal';
import { TouchButton } from '../../../components/ui/TouchButton';
import { usePosStore } from '../../../store/posStore';
import { usePrintZReport } from '../hooks/useSale';

interface ZReportModalProps {
  open: boolean;
  onClose: () => void;
}

export const ZReportModal: React.FC<ZReportModalProps> = ({ open, onClose }) => {
  const session = usePosStore((s) => s.session);
  const printZReport = usePrintZReport();

  const handlePrint = async () => {
    if (!session) return;
    await printZReport.mutateAsync(session.id);
    onClose();
  };

  return (
    <TouchModal open={open} onClose={onClose} title="Z Raporu">
      <div className="flex flex-col items-center gap-6 py-8">
        <FileText size={64} className="text-red-400" />
        <div className="text-center">
          <p className="text-xl text-white mb-2">Z Raporu Yazdır</p>
          <p className="text-gray-400">
            Z Raporu gün sonu zorunlu rapordur. Bu işlem geri alınamaz.
          </p>
        </div>
        <div className="flex gap-4">
          <TouchButton variant="ghost" size="lg" onClick={onClose}>
            İPTAL
          </TouchButton>
          <TouchButton
            variant="danger"
            size="lg"
            onClick={handlePrint}
            loading={printZReport.isPending}
          >
            Z RAPORU YAZDIR
          </TouchButton>
        </div>
      </div>
    </TouchModal>
  );
};
