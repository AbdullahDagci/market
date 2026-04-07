import React, { useState, useCallback, useMemo } from 'react';
import {
  User,
  Tag,
  PauseCircle,
  RotateCcw,
  CreditCard,
  Search,
  Trash2,
  FileText,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { TopStatusBar } from '../../../components/pos/TopStatusBar';
import { ActionBar } from '../../../components/pos/ActionBar';
import { NetworkStatusBar } from '../../../components/pos/NetworkStatusBar';
import { BarcodeListener } from '../../../components/pos/BarcodeListener';
import { TouchButton } from '../../../components/ui/TouchButton';
import { Basket } from '../components/Basket';
import { BasketSummary } from '../components/BasketSummary';
import { QuickProductGrid } from '../components/QuickProductGrid';
import { CategoryTabs } from '../components/CategoryTabs';
import { ProductSearch } from '../components/ProductSearch';
import { PaymentPanel } from '../components/PaymentPanel';
import { CustomerLookup } from '../components/CustomerLookup';
import { ManualDiscountModal } from '../components/ManualDiscountModal';
import { ParkedSalesModal } from '../components/ParkedSalesModal';
import { VariantPickerModal } from '../components/VariantPickerModal';
import { WeightEntryModal } from '../components/WeightEntryModal';
import { ReceiptPreview } from '../components/ReceiptPreview';
import { ZReportModal } from '../components/ZReportModal';
import { XReportModal } from '../components/XReportModal';
import { FiscalReceiptModal } from '../../../components/fiscal/FiscalReceiptModal';
import { usePosStore } from '../../../store/posStore';
import { useAuthStore } from '../../../store/authStore';
import { useBarcodeListener } from '../../../lib/hooks/useBarcodeListener';
import { useBeep } from '../../../lib/hooks/useBeep';
import { useKeyboardShortcuts } from '../../../lib/hooks/useKeyboardShortcuts';
import { saleApi, fiscalApi } from '../api/saleApi';
import { useCreateSale } from '../hooks/useSale';
import type { ProductLookupResult, VariantOption } from '../types/sale';
import toast from 'react-hot-toast';

export const SalePage: React.FC = () => {
  const navigate = useNavigate();
  const { store, cashRegister } = useAuthStore();
  const {
    items,
    customer,
    payments,
    session,
    globalDiscountType,
    globalDiscountValue,
    addItem,
    clear,
    parkSale,
    selectedItemIndex,
    removeItem,
  } = usePosStore();

  const { parseBarcode } = useBarcodeListener();
  const { beep } = useBeep();
  const createSale = useCreateSale();

  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [showSearch, setShowSearch] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [showCustomer, setShowCustomer] = useState(false);
  const [showDiscount, setShowDiscount] = useState(false);
  const [showParked, setShowParked] = useState(false);
  const [showZReport, setShowZReport] = useState(false);
  const [showXReport, setShowXReport] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [saleNumber, setSaleNumber] = useState('');

  // Variant picker
  const [variantProduct, setVariantProduct] = useState<ProductLookupResult | null>(null);
  // Weight entry
  const [weightProduct, setWeightProduct] = useState<ProductLookupResult | null>(null);
  // Fiscal receipt
  const [fiscalStatus, setFiscalStatus] = useState<'printing' | 'success' | 'error'>('printing');
  const [fiscalError, setFiscalError] = useState('');
  const [showFiscal, setShowFiscal] = useState(false);
  const [pendingSaleId, setPendingSaleId] = useState('');

  const handleProductAdd = useCallback(
    (product: ProductLookupResult, qty = 1, weight?: number) => {
      addItem({
        productId: product.id,
        productName: product.name,
        barcode: product.barcode,
        quantity: weight || qty,
        unitPrice: product.unitPrice,
        taxRate: product.taxRate,
        isWeighted: product.productType === 'Weighted',
        unitName: product.unitName,
      });
      beep('success');
    },
    [addItem, beep]
  );

  const handleBarcodeScan = useCallback(
    async (rawBarcode: string) => {
      const result = parseBarcode(rawBarcode);

      try {
        const product = await saleApi.lookupProduct(result.barcode);

        // Varyant kontrolü
        if (product.productType === 'Variant' && product.variants?.length) {
          setVariantProduct(product);
          return;
        }

        // Tartılı ürün
        if (result.isWeighted && result.weight) {
          handleProductAdd(product, 1, result.weight);
          return;
        }

        // Tartılı ürün ama barkoddan ağırlık alınamadı
        if (product.productType === 'Weighted' && !result.weight) {
          setWeightProduct(product);
          return;
        }

        handleProductAdd(product);
      } catch {
        beep('error');
        toast.error('Ürün bulunamadı');
      }
    },
    [parseBarcode, handleProductAdd, beep]
  );

  const handleVariantSelect = useCallback(
    (variant: VariantOption) => {
      if (!variantProduct) return;
      addItem({
        productId: variant.id,
        productName: `${variantProduct.name} — ${Object.values(variant.attributes).join(' / ')}`,
        barcode: variant.barcode,
        quantity: 1,
        unitPrice: variant.unitPrice,
        taxRate: variantProduct.taxRate,
        isWeighted: false,
        unitName: variantProduct.unitName,
      });
      beep('success');
      setVariantProduct(null);
    },
    [variantProduct, addItem, beep]
  );

  const handleWeightConfirm = useCallback(
    (weight: number) => {
      if (!weightProduct) return;
      handleProductAdd(weightProduct, 1, weight);
      setWeightProduct(null);
    },
    [weightProduct, handleProductAdd]
  );

  const handleQuickProductSelect = useCallback(
    (product: { id: string; name: string; barcode: string; unitPrice: number; taxRate: number; unitName: string }) => {
      addItem({
        productId: product.id,
        productName: product.name,
        barcode: product.barcode,
        quantity: 1,
        unitPrice: product.unitPrice,
        taxRate: product.taxRate,
        isWeighted: false,
        unitName: product.unitName,
      });
      beep('success');
    },
    [addItem, beep]
  );

  const handleSearchSelect = useCallback(
    (product: ProductLookupResult) => {
      if (product.productType === 'Variant' && product.variants?.length) {
        setVariantProduct(product);
        setShowSearch(false);
        return;
      }
      handleProductAdd(product);
      setShowSearch(false);
    },
    [handleProductAdd]
  );

  const handleCompleteSale = useCallback(async () => {
    if (!session || !store || !cashRegister) return;

    try {
      const result = await createSale.mutateAsync({
        storeId: store.id,
        registerId: cashRegister.id,
        cashSessionId: session.id,
        customerId: customer?.id,
        items: items.map((item) => ({
          productId: item.productId,
          barcode: item.barcode,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          taxRate: item.taxRate,
          discountType: item.discountType,
          discountValue: item.discountValue,
          isWeighted: item.isWeighted,
        })),
        payments: payments.map((p) => ({
          method: p.method,
          amount: p.amount,
          reference: p.reference,
        })),
        globalDiscountType,
        globalDiscountValue,
      });

      setSaleNumber(result.saleNumber);
      setPendingSaleId(result.id);

      // Mali fiş yazdır
      setShowPayment(false);
      setShowFiscal(true);
      setFiscalStatus('printing');

      try {
        await fiscalApi.printReceipt(result.id);
        setFiscalStatus('success');
        beep('success');
      } catch (error) {
        setFiscalStatus('error');
        setFiscalError(error instanceof Error ? error.message : 'Yazıcı hatası');
        beep('error');
      }
    } catch {
      beep('error');
    }
  }, [
    session, store, cashRegister, customer, items, payments,
    globalDiscountType, globalDiscountValue, createSale, clear, beep,
  ]);

  const handleRetryFiscal = useCallback(async () => {
    setFiscalStatus('printing');
    try {
      await fiscalApi.printReceipt(pendingSaleId);
      setFiscalStatus('success');
      beep('success');
    } catch (error) {
      setFiscalStatus('error');
      setFiscalError(error instanceof Error ? error.message : 'Yazıcı hatası');
      beep('error');
    }
  }, [pendingSaleId, beep]);

  const handlePark = useCallback(() => {
    if (items.length === 0) return;
    parkSale();
    toast.success('Satış bekletmeye alındı');
  }, [items, parkSale]);

  const shortcuts = useMemo(
    () => ({
      F1: () => clear(),
      F2: () => items.length > 0 && setShowPayment(true),
      F3: () => navigate('/return'),
      F4: () => setShowCustomer(true),
      F5: () => setShowSearch(true),
      F8: () => navigate('/session/close'),
      F9: () => setShowXReport(true),
      F10: () => setShowZReport(true),
      Escape: () => {
        setShowSearch(false);
        setShowPayment(false);
        setShowCustomer(false);
        setShowDiscount(false);
        setShowParked(false);
      },
      Delete: () => {
        if (selectedItemIndex !== null) removeItem(selectedItemIndex);
      },
    }),
    [clear, items.length, navigate, selectedItemIndex, removeItem]
  );

  useKeyboardShortcuts(shortcuts);

  return (
    <div className="h-screen flex flex-col bg-gray-900">
      <NetworkStatusBar />
      <TopStatusBar />

      <div className="flex-1 flex overflow-hidden">
        {/* Sol Panel (%60) - Ürün Arama / Hızlı Grid */}
        <div className="w-[60%] flex flex-col border-r border-gray-700 p-3">
          <BarcodeListener onScan={handleBarcodeScan} />

          {showSearch ? (
            <ProductSearch
              onSelect={handleSearchSelect}
              onClose={() => setShowSearch(false)}
            />
          ) : (
            <>
              <div className="mb-3">
                <TouchButton
                  variant="ghost"
                  size="md"
                  fullWidth
                  icon={<Search size={20} />}
                  onClick={() => setShowSearch(true)}
                  className="text-left justify-start"
                >
                  Ürün ara veya barkod okutun... (F5)
                </TouchButton>
              </div>

              <CategoryTabs
                selectedId={selectedCategory}
                onSelect={setSelectedCategory}
              />

              <div className="flex-1 mt-3 overflow-auto">
                <QuickProductGrid
                  categoryId={selectedCategory}
                  onSelect={handleQuickProductSelect}
                />
              </div>
            </>
          )}
        </div>

        {/* Sağ Panel (%40) - Sepet */}
        <div className="w-[40%] flex flex-col p-3">
          <Basket />
          <div className="mt-3">
            <BasketSummary />
          </div>
        </div>
      </div>

      {/* Alt Aksiyon Bar */}
      <ActionBar>
        <TouchButton
          variant="ghost"
          size="md"
          icon={<User size={18} />}
          onClick={() => setShowCustomer(true)}
        >
          MÜŞTERİ
        </TouchButton>
        <TouchButton
          variant="ghost"
          size="md"
          icon={<Tag size={18} />}
          onClick={() => setShowDiscount(true)}
        >
          İNDİRİM
        </TouchButton>
        <TouchButton
          variant="ghost"
          size="md"
          icon={<PauseCircle size={18} />}
          onClick={handlePark}
          disabled={items.length === 0}
        >
          BEKLET
        </TouchButton>
        <TouchButton
          variant="ghost"
          size="md"
          icon={<FileText size={18} />}
          onClick={() => setShowParked(true)}
        >
          BEKLETİLENLER
        </TouchButton>
        <TouchButton
          variant="ghost"
          size="md"
          icon={<RotateCcw size={18} />}
          onClick={() => navigate('/return')}
        >
          İADE
        </TouchButton>

        <div className="flex-1" />

        <TouchButton
          variant="danger"
          size="md"
          icon={<Trash2 size={18} />}
          onClick={() => {
            if (items.length > 0) clear();
          }}
          disabled={items.length === 0}
        >
          İPTAL
        </TouchButton>
        <TouchButton
          variant="success"
          size="lg"
          icon={<CreditCard size={20} />}
          onClick={() => setShowPayment(true)}
          disabled={items.length === 0}
          className="px-8"
        >
          ÖDEME (F2)
        </TouchButton>
      </ActionBar>

      {/* Modals */}
      <PaymentPanel
        open={showPayment}
        onClose={() => setShowPayment(false)}
        onComplete={handleCompleteSale}
      />
      <CustomerLookup
        open={showCustomer}
        onClose={() => setShowCustomer(false)}
      />
      <ManualDiscountModal
        open={showDiscount}
        onClose={() => setShowDiscount(false)}
      />
      <ParkedSalesModal
        open={showParked}
        onClose={() => setShowParked(false)}
      />
      {variantProduct && (
        <VariantPickerModal
          open={!!variantProduct}
          onClose={() => setVariantProduct(null)}
          productName={variantProduct.name}
          variants={variantProduct.variants || []}
          onSelect={handleVariantSelect}
        />
      )}
      {weightProduct && (
        <WeightEntryModal
          open={!!weightProduct}
          onClose={() => setWeightProduct(null)}
          productName={weightProduct.name}
          onConfirm={handleWeightConfirm}
        />
      )}
      <ZReportModal
        open={showZReport}
        onClose={() => setShowZReport(false)}
      />
      <XReportModal
        open={showXReport}
        onClose={() => setShowXReport(false)}
      />
      <ReceiptPreview
        open={showReceipt}
        onClose={() => {
          setShowReceipt(false);
          clear();
        }}
        saleNumber={saleNumber}
      />
      <FiscalReceiptModal
        open={showFiscal}
        onClose={() => {
          setShowFiscal(false);
          if (fiscalStatus === 'success') {
            setShowReceipt(true);
          } else {
            clear();
          }
        }}
        status={fiscalStatus}
        receiptNo={saleNumber}
        error={fiscalError}
        onRetry={handleRetryFiscal}
      />
    </div>
  );
};
