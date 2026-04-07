import React from 'react';
import { Printer, AlertCircle, CheckCircle } from 'lucide-react';

interface FiscalStatusProps {
  connected: boolean;
  className?: string;
}

export const FiscalStatus: React.FC<FiscalStatusProps> = ({ connected, className }) => {
  return (
    <div className={`flex items-center gap-1 text-xs ${className}`}>
      <Printer size={14} />
      {connected ? (
        <span className="text-green-400 flex items-center gap-1">
          <CheckCircle size={12} />
          ÖKC Bağlı
        </span>
      ) : (
        <span className="text-red-400 flex items-center gap-1">
          <AlertCircle size={12} />
          ÖKC Bağlantısız
        </span>
      )}
    </div>
  );
};
