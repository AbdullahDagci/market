import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, FileText } from 'lucide-react';
import { TouchButton } from '../../../components/ui/TouchButton';
import { Numpad } from '../../../components/pos/Numpad';
import { usePosStore } from '../../../store/posStore';
import { useAuthStore } from '../../../store/authStore';
import { useCloseSession, useSessionSummary } from '../hooks/useCashSession';
import { formatCurrency } from '../../../lib/utils/formatters';

export const CashSessionClosePage: React.FC = () => {
  const navigate = useNavigate();
  const session = usePosStore((s) => s.session);
  const setSession = usePosStore((s) => s.setSession);
  const logout = useAuthStore((s) => s.logout);
  const [closingBalance, setClosingBalance] = useState('');
  const [showZReport, setShowZReport] = useState(false);
  const closeSession = useCloseSession();

  const { data: summary } = useSessionSummary(session?.id || '');

  const expectedCash = summary?.expectedCash ?? 0;
  const enteredBalance = parseFloat(closingBalance) || 0;
  const difference = enteredBalance - expectedCash;

  const handleClose = async () => {
    if (!session) return;
    try {
      await closeSession.mutateAsync({
        sessionId: session.id,
        data: { closingBalance: enteredBalance },
      });
      setShowZReport(true);
    } catch {
      // Error handled
    }
  };

  const handleFinish = () => {
    setSession(null);
    logout();
    navigate('/login');
  };

  if (showZReport) {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-lg bg-gray-800 rounded-xl p-8">
          <div className="text-center mb-6">
            <FileText size={48} className="text-blue-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-white">Z Raporu</h1>
          </div>

          <div className="space-y-3 text-lg">
            <div className="flex justify-between border-b border-gray-700 pb-2">
              <span className="text-gray-400">Toplam Satış</span>
              <span className="text-white font-bold">
                {formatCurrency(summary?.totalSales ?? 0)}
              </span>
            </div>
            <div className="flex justify-between border-b border-gray-700 pb-2">
              <span className="text-gray-400">Toplam İade</span>
              <span className="text-red-400 font-bold">
                {formatCurrency(summary?.totalReturns ?? 0)}
              </span>
            </div>
            <div className="flex justify-between border-b border-gray-700 pb-2">
              <span className="text-gray-400">Net Toplam</span>
              <span className="text-white font-bold">
                {formatCurrency(summary?.netTotal ?? 0)}
              </span>
            </div>
            <div className="flex justify-between border-b border-gray-700 pb-2">
              <span className="text-gray-400">Nakit</span>
              <span className="text-white">{formatCurrency(summary?.totalCash ?? 0)}</span>
            </div>
            <div className="flex justify-between border-b border-gray-700 pb-2">
              <span className="text-gray-400">Kredi Kartı</span>
              <span className="text-white">{formatCurrency(summary?.totalCard ?? 0)}</span>
            </div>
            <div className="flex justify-between border-b border-gray-700 pb-2">
              <span className="text-gray-400">Diğer</span>
              <span className="text-white">{formatCurrency(summary?.totalOther ?? 0)}</span>
            </div>
            <div className="flex justify-between border-b border-gray-700 pb-2">
              <span className="text-gray-400">İşlem Sayısı</span>
              <span className="text-white font-bold">{summary?.transactionCount ?? 0}</span>
            </div>
            <div className="flex justify-between border-b border-gray-700 pb-2">
              <span className="text-gray-400">Beklenen Nakit</span>
              <span className="text-white">{formatCurrency(expectedCash)}</span>
            </div>
            <div className="flex justify-between border-b border-gray-700 pb-2">
              <span className="text-gray-400">Sayılan Nakit</span>
              <span className="text-white">{formatCurrency(enteredBalance)}</span>
            </div>
            <div className="flex justify-between pt-2">
              <span className="text-gray-400 font-bold">Fark</span>
              <span
                className={`font-bold text-xl ${
                  difference === 0
                    ? 'text-green-400'
                    : difference > 0
                    ? 'text-blue-400'
                    : 'text-red-400'
                }`}
              >
                {difference >= 0 ? '+' : ''}
                {formatCurrency(difference)}
              </span>
            </div>
          </div>

          <TouchButton
            variant="primary"
            size="xl"
            fullWidth
            onClick={handleFinish}
            className="mt-8"
          >
            OTURUMU KAPAT VE ÇIKIŞ YAP
          </TouchButton>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Lock size={48} className="text-yellow-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Kasa Oturumu Kapat</h1>
          <p className="text-gray-400">
            Açılış: {formatCurrency(session?.openingBalance ?? 0)}
          </p>
          {summary && (
            <p className="text-gray-400">
              Beklenen Nakit: {formatCurrency(expectedCash)}
            </p>
          )}
        </div>

        <div className="bg-gray-800 rounded-xl p-6 mb-6">
          <label className="block text-gray-300 mb-2 text-lg font-medium">
            Kapanış Bakiyesi (Sayılan Nakit)
          </label>
          <div className="text-right text-3xl font-bold text-yellow-400 mb-4">
            {formatCurrency(enteredBalance)}
          </div>
          <Numpad
            value={closingBalance}
            onChange={setClosingBalance}
            onEnter={handleClose}
            allowDecimal={true}
          />
        </div>

        {enteredBalance > 0 && (
          <div className="bg-gray-800 rounded-xl p-4 mb-6">
            <div className="flex justify-between text-lg">
              <span className="text-gray-400">Fark</span>
              <span
                className={`font-bold ${
                  difference === 0
                    ? 'text-green-400'
                    : difference > 0
                    ? 'text-blue-400'
                    : 'text-red-400'
                }`}
              >
                {difference >= 0 ? '+' : ''}
                {formatCurrency(difference)}
              </span>
            </div>
          </div>
        )}

        <TouchButton
          variant="danger"
          size="xl"
          fullWidth
          onClick={handleClose}
          loading={closeSession.isPending}
        >
          OTURUMU KAPAT
        </TouchButton>

        <TouchButton
          variant="outline"
          size="md"
          fullWidth
          onClick={() => navigate('/')}
          className="mt-4"
        >
          ← GERİ
        </TouchButton>
      </div>
    </div>
  );
};
