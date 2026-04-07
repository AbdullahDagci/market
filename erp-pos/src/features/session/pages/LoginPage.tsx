import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, Monitor, Lock } from 'lucide-react';
import { TouchButton } from '../../../components/ui/TouchButton';
import { Numpad } from '../../../components/pos/Numpad';
import { useAuthStore } from '../../../store/authStore';
import { useStores, useCashRegisters } from '../hooks/useCashSession';
import { sessionApi } from '../api/sessionApi';
import toast from 'react-hot-toast';

type Step = 'store' | 'register' | 'pin';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth, setStore, setCashRegister } = useAuthStore();
  const [step, setStep] = useState<Step>('store');
  const [selectedStoreId, setSelectedStoreId] = useState('');
  const [selectedRegisterId, setSelectedRegisterId] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);

  const { data: stores = [], isLoading: storesLoading } = useStores();
  const { data: registers = [], isLoading: registersLoading } = useCashRegisters(selectedStoreId);

  const handleStoreSelect = (store: { id: string; name: string; code: string }) => {
    setSelectedStoreId(store.id);
    setStore(store);
    setStep('register');
  };

  const handleRegisterSelect = (register: { id: string; name: string; code: string; storeId: string }) => {
    setSelectedRegisterId(register.id);
    setCashRegister(register);
    setStep('pin');
  };

  const handleLogin = async () => {
    if (pin.length < 4) {
      toast.error('PIN en az 4 haneli olmalıdır');
      return;
    }
    setLoading(true);
    try {
      const response = await sessionApi.login({
        pin,
        storeId: selectedStoreId,
        cashRegisterId: selectedRegisterId,
      });
      setAuth(response.accessToken, response.user);
      toast.success(`Hoş geldiniz, ${response.user.fullName}`);
      navigate('/session/open');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Giriş başarısız');
      setPin('');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (step === 'register') {
      setStep('store');
      setSelectedStoreId('');
    } else if (step === 'pin') {
      setStep('register');
      setSelectedRegisterId('');
      setPin('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">POS Giriş</h1>
          <div className="flex items-center justify-center gap-4 text-gray-400">
            <span className={step === 'store' ? 'text-blue-400 font-bold' : ''}>
              1. Mağaza
            </span>
            <span className="text-gray-600">→</span>
            <span className={step === 'register' ? 'text-blue-400 font-bold' : ''}>
              2. Kasa
            </span>
            <span className="text-gray-600">→</span>
            <span className={step === 'pin' ? 'text-blue-400 font-bold' : ''}>
              3. PIN
            </span>
          </div>
        </div>

        {/* Store Selection */}
        {step === 'store' && (
          <div>
            <div className="flex items-center gap-2 mb-4 text-gray-300">
              <Store size={24} />
              <h2 className="text-xl font-semibold">Mağaza Seçin</h2>
            </div>
            {storesLoading ? (
              <div className="text-center text-gray-400 py-12">Yükleniyor...</div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {stores.map((store) => (
                  <TouchButton
                    key={store.id}
                    variant="ghost"
                    size="xl"
                    fullWidth
                    icon={<Store size={24} />}
                    onClick={() => handleStoreSelect(store)}
                  >
                    <div className="text-left">
                      <div className="font-bold">{store.name}</div>
                      <div className="text-sm text-gray-400">{store.code}</div>
                    </div>
                  </TouchButton>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Cash Register Selection */}
        {step === 'register' && (
          <div>
            <div className="flex items-center gap-2 mb-4 text-gray-300">
              <Monitor size={24} />
              <h2 className="text-xl font-semibold">Kasa Seçin</h2>
            </div>
            {registersLoading ? (
              <div className="text-center text-gray-400 py-12">Yükleniyor...</div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {registers.map((reg) => (
                  <TouchButton
                    key={reg.id}
                    variant="ghost"
                    size="xl"
                    fullWidth
                    icon={<Monitor size={24} />}
                    onClick={() => handleRegisterSelect(reg)}
                    disabled={!reg.isActive}
                  >
                    <div className="text-left">
                      <div className="font-bold">{reg.name}</div>
                      <div className="text-sm text-gray-400">{reg.code}</div>
                    </div>
                  </TouchButton>
                ))}
              </div>
            )}
            <TouchButton variant="outline" size="md" onClick={handleBack} className="mt-4">
              ← GERİ
            </TouchButton>
          </div>
        )}

        {/* PIN Entry */}
        {step === 'pin' && (
          <div className="max-w-sm mx-auto">
            <div className="flex items-center gap-2 mb-4 text-gray-300 justify-center">
              <Lock size={24} />
              <h2 className="text-xl font-semibold">PIN Girin</h2>
            </div>
            <div className="flex justify-center gap-3 mb-6">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className={`w-4 h-4 rounded-full ${
                    i < pin.length ? 'bg-blue-500' : 'bg-gray-600'
                  }`}
                />
              ))}
            </div>
            <Numpad
              value={pin}
              onChange={setPin}
              onEnter={handleLogin}
              maxLength={6}
              allowDecimal={false}
            />
            <div className="flex gap-4 mt-4">
              <TouchButton variant="outline" size="md" fullWidth onClick={handleBack}>
                ← GERİ
              </TouchButton>
              <TouchButton
                variant="success"
                size="md"
                fullWidth
                onClick={handleLogin}
                loading={loading}
              >
                GİRİŞ
              </TouchButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
