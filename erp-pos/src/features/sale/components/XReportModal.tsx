import React from 'react';
import { FileText } from 'lucide-react';
import { TouchModal } from '../../../components/ui/TouchModal';
import { TouchButton } from '../../../components/ui/TouchButton';
import { usePosStore } from '../../../store/posStore';
import { usePrintXReport } from '../hooks/useSale';

interface XReportModalProps {
  open: boolean;
  onClose: () => void;
}

export const XReportModal: React.FC<XReportModalProps> = ({ open, onClose }) => {
  const session = usePosStore((s) => s.session);
  const printXReport = usePrintXReport();

  const handlePrint = async () => {
    if (!session) return;
    await printXReport.mutateAsync(session.id);
    onClose();
  };

  return (
    <TouchModal open={open} onClose={onClose} title="X Raporu">
      <div className="flex flex-col items-center gap-6 py-8">
        <FileText size={64} className="text-blue-400" />
        <div className="text-center">
          <p className="text-xl text-white mb-2">X Raporu Yazdır</p>
          <p className="text-gray-400">Ara rapor — bilgi amaçlıdır, mali etkisi yoktur.</p>
        </div>
        <div className="flex gap-4">
          <TouchButton variant="ghost" size="lg" onClick={onClose}>
            İPTAL
          </TouchButton>
          <TouchButton
            variant="primary"
            size="lg"
            onClick={handlePrint}
            loading={printXReport.isPending}
          >
            X RAPORU YAZDIR
          </TouchButton>
        </div>
      </div>
    </TouchModal>
  );
};
