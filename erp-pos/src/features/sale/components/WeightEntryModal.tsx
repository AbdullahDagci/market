import React, { useState } from 'react';
import { Scale } from 'lucide-react';
import { TouchModal } from '../../../components/ui/TouchModal';
import { TouchButton } from '../../../components/ui/TouchButton';
import { Numpad } from '../../../components/pos/Numpad';

interface WeightEntryModalProps {
  open: boolean;
  onClose: () => void;
  productName: string;
  onConfirm: (weight: number) => void;
}

export const WeightEntryModal: React.FC<WeightEntryModalProps> = ({
  open,
  onClose,
  productName,
  onConfirm,
}) => {
  const [weight, setWeight] = useState('');

  const handleConfirm = () => {
    const w = parseFloat(weight);
    if (!w || w <= 0) return;
    onConfirm(w);
    setWeight('');
    onClose();
  };

  return (
    <TouchModal open={open} onClose={onClose} title="Ağırlık Girişi">
      <div className="max-w-sm mx-auto space-y-4">
        <div className="text-center">
          <Scale size={40} className="text-blue-400 mx-auto mb-2" />
          <p className="text-white font-medium text-lg">{productName}</p>
          <p className="text-gray-400 text-sm">Ağırlığı kg olarak girin</p>
        </div>

        <Numpad
          value={weight}
          onChange={setWeight}
          onEnter={handleConfirm}
          allowDecimal
        />

        <TouchButton variant="success" size="lg" fullWidth onClick={handleConfirm}>
          ONAYLA ({weight || '0'} kg)
        </TouchButton>
      </div>
    </TouchModal>
  );
};
