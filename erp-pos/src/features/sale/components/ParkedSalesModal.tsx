import React from 'react';
import { Clock, Trash2, RotateCcw } from 'lucide-react';
import { TouchModal } from '../../../components/ui/TouchModal';
import { TouchButton } from '../../../components/ui/TouchButton';
import { usePosStore } from '../../../store/posStore';
import { formatDateTime, formatCurrency } from '../../../lib/utils/formatters';

interface ParkedSalesModalProps {
  open: boolean;
  onClose: () => void;
}

export const ParkedSalesModal: React.FC<ParkedSalesModalProps> = ({ open, onClose }) => {
  const parkedSales = usePosStore((s) => s.parkedSales);
  const restoreParkedSale = usePosStore((s) => s.restoreParkedSale);
  const removeParkedSale = usePosStore((s) => s.removeParkedSale);

  const handleRestore = (id: string) => {
    restoreParkedSale(id);
    onClose();
  };

  return (
    <TouchModal open={open} onClose={onClose} title="Bekletilen Satışlar">
      {parkedSales.length === 0 ? (
        <div className="text-center text-gray-400 py-12">
          <Clock size={48} className="mx-auto mb-3 opacity-50" />
          <p>Bekletilen satış bulunmuyor</p>
        </div>
      ) : (
        <div className="space-y-3">
          {parkedSales.map((sale) => {
            const total = sale.items.reduce(
              (sum, item) => sum + item.quantity * item.unitPrice,
              0
            );
            return (
              <div
                key={sale.id}
                className="bg-gray-700 rounded-lg p-4 flex items-center justify-between"
              >
                <div>
                  <div className="text-white font-medium">
                    {sale.items.length} kalem — {formatCurrency(total)}
                  </div>
                  <div className="text-gray-400 text-sm">
                    {formatDateTime(sale.parkedAt)}
                    {sale.customer && ` • ${sale.customer.fullName}`}
                  </div>
                  {sale.note && (
                    <div className="text-yellow-400 text-xs mt-1">{sale.note}</div>
                  )}
                </div>
                <div className="flex gap-2">
                  <TouchButton
                    variant="success"
                    size="sm"
                    onClick={() => handleRestore(sale.id)}
                    icon={<RotateCcw size={16} />}
                  >
                    Geri Al
                  </TouchButton>
                  <TouchButton
                    variant="danger"
                    size="sm"
                    onClick={() => removeParkedSale(sale.id)}
                    icon={<Trash2 size={16} />}
                  >
                    Sil
                  </TouchButton>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </TouchModal>
  );
};
