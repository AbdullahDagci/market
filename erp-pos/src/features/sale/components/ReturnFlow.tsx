import React, { useState } from 'react';
import { Search, RotateCcw, Minus, Plus } from 'lucide-react';
import { TouchButton } from '../../../components/ui/TouchButton';
import { Numpad } from '../../../components/pos/Numpad';
import { saleApi } from '../api/saleApi';
import { useCreateReturn, usePrintReceipt } from '../hooks/useSale';
import { usePosStore } from '../../../store/posStore';
import { useAuthStore } from '../../../store/authStore';
import { formatCurrency, formatQuantity } from '../../../lib/utils/formatters';
import type { SaleDetailDto, SaleItemDto } from '../types/sale';
import toast from 'react-hot-toast';

interface ReturnItemState {
  saleItem: SaleItemDto;
  returnQty: number;
}

export const ReturnFlow: React.FC = () => {
  const [saleNumber, setSaleNumber] = useState('');
  const [sale, setSale] = useState<SaleDetailDto | null>(null);
  const [returnItems, setReturnItems] = useState<ReturnItemState[]>([]);
  const [loading, setLoading] = useState(false);
  const session = usePosStore((s) => s.session);
  const { store, cashRegister } = useAuthStore();
  const createReturn = useCreateReturn();
  const printReceipt = usePrintReceipt();

  const handleSearch = async () => {
    if (!saleNumber.trim()) return;
    setLoading(true);
    try {
      const data = await saleApi.getSaleByNumber(saleNumber.trim());
      setSale(data);
      setReturnItems(
        data.items.map((item) => ({
          saleItem: item,
          returnQty: 0,
        }))
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Satış bulunamadı');
      setSale(null);
    } finally {
      setLoading(false);
    }
  };

  const updateReturnQty = (index: number, delta: number) => {
    setReturnItems((prev) => {
      const items = [...prev];
      const item = items[index];
      const maxQty = item.saleItem.quantity - item.saleItem.returnedQuantity;
      const newQty = Math.max(0, Math.min(maxQty, item.returnQty + delta));
      items[index] = { ...item, returnQty: newQty };
      return items;
    });
  };

  const totalReturn = returnItems.reduce(
    (sum, item) => sum + item.returnQty * item.saleItem.unitPrice,
    0
  );

  const handleReturn = async () => {
    if (!sale || !session || !store || !cashRegister) return;
    const items = returnItems
      .filter((i) => i.returnQty > 0)
      .map((i) => ({
        saleItemId: i.saleItem.id,
        quantity: i.returnQty,
      }));

    if (items.length === 0) {
      toast.error('İade edilecek kalem seçin');
      return;
    }

    try {
      const result = await createReturn.mutateAsync({
        originalSaleId: sale.id,
        storeId: store.id,
        cashRegisterId: cashRegister.id,
        cashSessionId: session.id,
        items,
      });
      await printReceipt.mutateAsync(result.id);
      toast.success(`İade tamamlandı: ${result.saleNumber}`);
      setSale(null);
      setReturnItems([]);
      setSaleNumber('');
    } catch {
      // handled in hooks
    }
  };

  return (
    <div className="flex flex-col h-full p-6">
      <div className="text-center mb-6">
        <RotateCcw size={40} className="text-red-400 mx-auto mb-2" />
        <h1 className="text-2xl font-bold text-white">İade İşlemi</h1>
      </div>

      {!sale && (
        <div className="max-w-md mx-auto w-full">
          <label className="text-gray-300 text-sm mb-2 block">
            Orijinal Satış Numarası
          </label>
          <Numpad
            value={saleNumber}
            onChange={setSaleNumber}
            onEnter={handleSearch}
            allowDecimal={false}
          />
          <TouchButton
            variant="primary"
            size="lg"
            fullWidth
            onClick={handleSearch}
            loading={loading}
            icon={<Search size={20} />}
            className="mt-4"
          >
            SATIŞ ARA
          </TouchButton>
        </div>
      )}

      {sale && (
        <div className="flex-1 flex flex-col">
          <div className="bg-gray-800 rounded-lg p-4 mb-4">
            <div className="flex justify-between text-sm text-gray-400">
              <span>Satış No: {sale.saleNumber}</span>
              <span>Toplam: {formatCurrency(sale.grandTotal)}</span>
            </div>
            {sale.customerName && (
              <div className="text-sm text-blue-400 mt-1">
                Müşteri: {sale.customerName}
              </div>
            )}
          </div>

          <div className="flex-1 overflow-auto space-y-2">
            {returnItems.map((item, index) => {
              const maxQty =
                item.saleItem.quantity - item.saleItem.returnedQuantity;
              return (
                <div
                  key={item.saleItem.id}
                  className="bg-gray-800 rounded-lg p-4 flex items-center gap-4"
                >
                  <div className="flex-1">
                    <div className="text-white font-medium">
                      {item.saleItem.productName}
                    </div>
                    <div className="text-gray-400 text-sm">
                      Satılan: {formatQuantity(item.saleItem.quantity)} •
                      Fiyat: {formatCurrency(item.saleItem.unitPrice)} •
                      İade edilebilir: {formatQuantity(maxQty)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-gray-600 hover:bg-gray-500 rounded text-white"
                      onClick={() => updateReturnQty(index, -1)}
                    >
                      <Minus size={18} />
                    </button>
                    <span className="min-w-[44px] text-center text-white font-bold text-lg">
                      {item.returnQty}
                    </span>
                    <button
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-gray-600 hover:bg-gray-500 rounded text-white"
                      onClick={() => updateReturnQty(index, 1)}
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                  <div className="text-right min-w-[80px]">
                    <div className="text-red-400 font-bold">
                      {item.returnQty > 0
                        ? `-${formatCurrency(item.returnQty * item.saleItem.unitPrice)}`
                        : '—'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-gray-800 rounded-lg p-4 mt-4 flex items-center justify-between">
            <div>
              <span className="text-gray-400">İade Toplamı: </span>
              <span className="text-red-400 font-bold text-xl">
                {formatCurrency(totalReturn)}
              </span>
            </div>
            <div className="flex gap-3">
              <TouchButton
                variant="ghost"
                size="lg"
                onClick={() => {
                  setSale(null);
                  setReturnItems([]);
                  setSaleNumber('');
                }}
              >
                İPTAL
              </TouchButton>
              <TouchButton
                variant="danger"
                size="lg"
                onClick={handleReturn}
                loading={createReturn.isPending}
                disabled={totalReturn === 0}
              >
                İADEYİ TAMAMLA
              </TouchButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
