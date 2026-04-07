import React from 'react';
import { TouchModal } from '../ui/TouchModal';
import { TouchButton } from '../ui/TouchButton';
import { Printer, AlertTriangle, CheckCircle } from 'lucide-react';

interface FiscalReceiptModalProps {
  open: boolean;
  onClose: () => void;
  status: 'printing' | 'success' | 'error';
  receiptNo?: string;
  error?: string;
  onRetry?: () => void;
}

export const FiscalReceiptModal: React.FC<FiscalReceiptModalProps> = ({
  open,
  onClose,
  status,
  receiptNo,
  error,
  onRetry,
}) => {
  return (
    <TouchModal open={open} onClose={onClose} title="Mali Fiş" showClose={status !== 'printing'}>
      <div className="flex flex-col items-center justify-center gap-6 py-8">
        {status === 'printing' && (
          <>
            <Printer size={64} className="text-blue-400 animate-pulse" />
            <p className="text-xl text-gray-300">Fiş yazdırılıyor...</p>
          </>
        )}
        {status === 'success' && (
          <>
            <CheckCircle size={64} className="text-green-400" />
            <p className="text-xl text-green-400">Fiş başarıyla yazdırıldı</p>
            {receiptNo && (
              <p className="text-gray-400">Fiş No: {receiptNo}</p>
            )}
            <TouchButton variant="primary" size="lg" onClick={onClose}>
              TAMAM
            </TouchButton>
          </>
        )}
        {status === 'error' && (
          <>
            <AlertTriangle size={64} className="text-red-400" />
            <p className="text-xl text-red-400">Fiş yazdırılamadı</p>
            {error && <p className="text-gray-400 text-center">{error}</p>}
            <div className="flex gap-4">
              <TouchButton variant="danger" size="lg" onClick={onClose}>
                İPTAL
              </TouchButton>
              {onRetry && (
                <TouchButton variant="primary" size="lg" onClick={onRetry}>
                  TEKRAR DENE
                </TouchButton>
              )}
            </div>
          </>
        )}
      </div>
    </TouchModal>
  );
};
