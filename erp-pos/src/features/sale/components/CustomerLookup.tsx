import React, { useState } from 'react';
import { Search, User, X } from 'lucide-react';
import { TouchModal } from '../../../components/ui/TouchModal';
import { TouchButton } from '../../../components/ui/TouchButton';
import { Numpad } from '../../../components/pos/Numpad';
import { saleApi } from '../api/saleApi';
import { usePosStore } from '../../../store/posStore';
import toast from 'react-hot-toast';
import type { CustomerDto } from '../types/sale';

interface CustomerLookupProps {
  open: boolean;
  onClose: () => void;
}

export const CustomerLookup: React.FC<CustomerLookupProps> = ({ open, onClose }) => {
  const [phone, setPhone] = useState('');
  const [results, setResults] = useState<CustomerDto[]>([]);
  const [loading, setLoading] = useState(false);
  const setCustomer = usePosStore((s) => s.setCustomer);
  const customer = usePosStore((s) => s.customer);

  const handleSearch = async () => {
    if (phone.length < 4) {
      toast.error('En az 4 haneli telefon numarası girin');
      return;
    }
    setLoading(true);
    try {
      const data = await saleApi.searchCustomers(phone);
      setResults(data);
      if (data.length === 0) toast('Müşteri bulunamadı');
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (c: CustomerDto) => {
    setCustomer({
      id: c.id,
      fullName: c.fullName,
      phone: c.phone,
      email: c.email,
      pointBalance: c.pointBalance,
    });
    toast.success(`Müşteri: ${c.fullName}`);
    onClose();
  };

  const handleRemove = () => {
    setCustomer(null);
    toast.success('Müşteri kaldırıldı');
    onClose();
  };

  return (
    <TouchModal open={open} onClose={onClose} title="Müşteri Arama">
      <div className="space-y-4">
        {customer && (
          <div className="bg-blue-900/30 border border-blue-700 rounded-lg p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User size={20} className="text-blue-400" />
              <div>
                <div className="text-white font-medium">{customer.fullName}</div>
                <div className="text-gray-400 text-sm">{customer.phone}</div>
              </div>
            </div>
            <TouchButton variant="danger" size="sm" onClick={handleRemove}>
              <X size={16} /> Kaldır
            </TouchButton>
          </div>
        )}

        <div>
          <label className="text-gray-300 text-sm mb-1 block">Telefon Numarası</label>
          <Numpad
            value={phone}
            onChange={setPhone}
            onEnter={handleSearch}
            allowDecimal={false}
            maxLength={11}
          />
        </div>

        <TouchButton
          variant="primary"
          size="lg"
          fullWidth
          onClick={handleSearch}
          loading={loading}
          icon={<Search size={20} />}
        >
          ARA
        </TouchButton>

        {results.length > 0 && (
          <div className="space-y-2 max-h-64 overflow-auto">
            {results.map((c) => (
              <button
                key={c.id}
                className="w-full bg-gray-700 hover:bg-gray-600 rounded-lg p-4 flex items-center justify-between text-left transition-colors"
                onClick={() => handleSelect(c)}
              >
                <div className="flex items-center gap-3">
                  <User size={20} className="text-gray-400" />
                  <div>
                    <div className="text-white font-medium">{c.fullName}</div>
                    <div className="text-gray-400 text-sm">{c.phone}</div>
                  </div>
                </div>
                {c.pointBalance > 0 && (
                  <span className="text-yellow-400 text-sm">
                    {c.pointBalance} puan
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </TouchModal>
  );
};
