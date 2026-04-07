import React, { useState } from 'react';
import { TouchModal } from '../../../components/ui/TouchModal';
import { TouchButton } from '../../../components/ui/TouchButton';
import { Numpad } from '../../../components/pos/Numpad';
import { usePosStore } from '../../../store/posStore';
import toast from 'react-hot-toast';

interface ManualDiscountModalProps {
  open: boolean;
  onClose: () => void;
}

export const ManualDiscountModal: React.FC<ManualDiscountModalProps> = ({ open, onClose }) => {
  const [discountType, setDiscountType] = useState<'percent' | 'amount'>('percent');
  const [value, setValue] = useState('');
  const selectedItemIndex = usePosStore((s) => s.selectedItemIndex);
  const applyItemDiscount = usePosStore((s) => s.applyItemDiscount);
  const setGlobalDiscount = usePosStore((s) => s.setGlobalDiscount);
  const items = usePosStore((s) => s.items);

  const isItemDiscount = selectedItemIndex !== null;
  const selectedItem = isItemDiscount ? items[selectedItemIndex] : null;

  const handleApply = () => {
    const val = parseFloat(value);
    if (!val || val <= 0) {
      toast.error('Geçerli bir değer girin');
      return;
    }
    if (discountType === 'percent' && val > 100) {
      toast.error('Yüzde 100\'den fazla indirim yapılamaz');
      return;
    }

    if (isItemDiscount && selectedItemIndex !== null) {
      applyItemDiscount(selectedItemIndex, discountType, val);
      toast.success(
        `${selectedItem?.productName} — ${discountType === 'percent' ? `%${val}` : `₺${val}`} indirim`
      );
    } else {
      setGlobalDiscount(discountType, val);
      toast.success(
        `Genel indirim: ${discountType === 'percent' ? `%${val}` : `₺${val}`}`
      );
    }
    onClose();
  };

  return (
    <TouchModal
      open={open}
      onClose={onClose}
      title={isItemDiscount ? `İndirim — ${selectedItem?.productName}` : 'Genel İndirim'}
    >
      <div className="space-y-4 max-w-sm mx-auto">
        <div className="grid grid-cols-2 gap-3">
          <TouchButton
            variant={discountType === 'percent' ? 'primary' : 'ghost'}
            size="lg"
            fullWidth
            onClick={() => setDiscountType('percent')}
          >
            % Yüzde
          </TouchButton>
          <TouchButton
            variant={discountType === 'amount' ? 'primary' : 'ghost'}
            size="lg"
            fullWidth
            onClick={() => setDiscountType('amount')}
          >
            ₺ Tutar
          </TouchButton>
        </div>

        <Numpad
          value={value}
          onChange={setValue}
          onEnter={handleApply}
          allowDecimal
        />

        <TouchButton variant="success" size="lg" fullWidth onClick={handleApply}>
          İNDİRİMİ UYGULA
        </TouchButton>
      </div>
    </TouchModal>
  );
};
