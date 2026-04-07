import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DollarSign } from 'lucide-react';
import { TouchButton } from '../../../components/ui/TouchButton';
import { Numpad } from '../../../components/pos/Numpad';
import { useAuthStore } from '../../../store/authStore';
import { usePosStore } from '../../../store/posStore';
import { useOpenSession, useActiveSession } from '../hooks/useCashSession';
import { formatCurrency } from '../../../lib/utils/formatters';

export const CashSessionOpenPage: React.FC = () => {
  const navigate = useNavigate();
  const { store, cashRegister, user, logout } = useAuthStore();
  const setSession = usePosStore((s) => s.setSession);
  const [balance, setBalance] = useState('');
  const openSession = useOpenSession();
  const { data: activeSession } = useActiveSession(store?.id ?? '', cashRegister?.id ?? '');

  // Zaten açık oturum varsa direkt satış ekranına yönlendir
  useEffect(() => {
    if (activeSession) {
      setSession({
        id: activeSession.id,
        openedAt: activeSession.openedAt,
        openingBalance: activeSession.openingBalance,
        storeId: activeSession.storeId,
        cashRegisterId: activeSession.registerId,
        userId: activeSession.openedBy,
      });
      navigate('/');
    }
  }, [activeSession]);

  const handleOpen = async () => {
    if (!store || !cashRegister) return;

    const openingBalance = parseFloat(balance) || 0;

    try {
      const session = await openSession.mutateAsync({
        storeId: store.id,
        registerId: cashRegister.id,
        openingBalance,
      });
      setSession({
        id: session.id,
        openedAt: session.openedAt,
        openingBalance: session.openingBalance,
        storeId: session.storeId,
        cashRegisterId: session.registerId,
        userId: session.openedBy,
      });
      navigate('/');
    } catch {
      // Error handled in hook
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <DollarSign size={48} className="text-green-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Kasa Oturumu Aç</h1>
          <p className="text-gray-400">
            {store?.name} — {cashRegister?.name}
          </p>
          <p className="text-gray-500 text-sm mt-1">Kasiyer: {user?.fullName}</p>
        </div>

        <div className="bg-gray-800 rounded-xl p-6 mb-6">
          <label className="block text-gray-300 mb-2 text-lg font-medium">
            Açılış Bakiyesi
          </label>
          <div className="text-right text-3xl font-bold text-green-400 mb-4">
            {formatCurrency(parseFloat(balance) || 0)}
          </div>
          <Numpad
            value={balance}
            onChange={setBalance}
            onEnter={handleOpen}
            allowDecimal={true}
          />
        </div>

        <TouchButton
          variant="success"
          size="xl"
          fullWidth
          onClick={handleOpen}
          loading={openSession.isPending}
        >
          OTURUMU AÇ
        </TouchButton>

        <TouchButton
          variant="outline"
          size="md"
          fullWidth
          onClick={handleLogout}
          className="mt-4"
        >
          Çıkış Yap
        </TouchButton>
      </div>
    </div>
  );
};
