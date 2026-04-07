import apiClient from '../../../lib/api/client';
import type {
  ProductLookupResult,
  CategoryDto,
  QuickProduct,
  CreateSaleRequest,
  SaleResponse,
  SaleDetailDto,
  CreateReturnRequest,
  CustomerDto,
  CardDto,
} from '../types/sale';

const PRODUCT_TYPE_MAP: Record<number | string, string> = {
  0: 'Standard', 1: 'Variant', 2: 'Bundle', 3: 'Weighted',
  Standard: 'Standard', Variant: 'Variant', Bundle: 'Bundle', Weighted: 'Weighted',
  Simple: 'Standard',
};

function mapProductType(val: any): string {
  return PRODUCT_TYPE_MAP[val] ?? 'Standard';
}

export const saleApi = {
  lookupProduct: (barcode: string): Promise<ProductLookupResult> =>
    apiClient.get(`/pos/product-lookup?barcode=${encodeURIComponent(barcode)}`).then((p: any) => ({
      id: p.productId ?? p.id,
      name: p.productName ?? p.name,
      barcode: p.barcode ?? '',
      unitPrice: p.unitPrice ?? 0,
      taxRate: p.taxRate ?? 0,
      unitName: p.unitName ?? '',
      categoryId: p.categoryId ?? '',
      categoryName: p.categoryName ?? '',
      productType: mapProductType(p.productType),
      stockQuantity: p.stockQuantity ?? 0,
      variants: p.variants,
      bundleComponents: p.bundleComponents,
    })),

  searchProducts: (query: string): Promise<ProductLookupResult[]> =>
    apiClient.get(`/pos/product-lookup/search?q=${encodeURIComponent(query)}`).then((res: any) => {
      const items = Array.isArray(res) ? res : [];
      return items.map((p: any) => ({
        id: p.productId ?? p.id,
        name: p.productName ?? p.name,
        barcode: p.barcode ?? '',
        unitPrice: p.unitPrice ?? 0,
        taxRate: p.taxRate ?? 0,
        unitName: p.unitName ?? '',
        categoryId: p.categoryId ?? '',
        categoryName: p.categoryName ?? '',
        productType: mapProductType(p.productType),
        stockQuantity: p.stockQuantity ?? 0,
      }));
    }),

  getQuickProducts: (categoryId?: string): Promise<QuickProduct[]> =>
    apiClient.get(`/pos/quick-products${categoryId ? `?categoryId=${categoryId}` : ''}`),

  getCategories: (): Promise<CategoryDto[]> =>
    apiClient.get('/categories', { params: { pageSize: 100 } }).then((res: any) => {
      const items = res?.items ?? res;
      return Array.isArray(items) ? items : [];
    }),

  createSale: async (data: CreateSaleRequest): Promise<SaleResponse> => {
    // 1. Satış oluştur (header)
    const sale: any = await apiClient.post('/sales', {
      storeId: data.storeId,
      registerId: data.registerId,
      cashSessionId: data.cashSessionId,
      customerId: data.customerId,
    });
    const saleId = sale.id;

    // 2. Ürünleri ekle
    for (const item of data.items) {
      await apiClient.post(`/sales/${saleId}/items`, {
        productId: item.productId,
        barcode: item.barcode || undefined,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        weight: item.isWeighted ? item.quantity : undefined,
        discountAmount: item.discountType === 'amount' ? (item.discountValue ?? 0) : 0,
        discountPercent: item.discountType === 'percent' ? (item.discountValue ?? 0) : 0,
      });
    }

    // 3. Ödeme ile tamamla
    const PAYMENT_METHOD_MAP: Record<string, number> = {
      Cash: 0, CreditCard: 1, DebitCard: 2,
      MealCard: 3, MarketCard: 4, Points: 5,
    };
    const result: any = await apiClient.post(`/sales/${saleId}/complete`, {
      payments: data.payments.map((p) => ({
        paymentMethod: PAYMENT_METHOD_MAP[p.method] ?? 0,
        amount: p.amount,
        reference: p.reference,
      })),
    });

    return { id: saleId, saleNumber: result.saleNumber ?? sale.saleNumber, totalAmount: result.totalAmount ?? 0, createdAt: result.saleDate ?? sale.saleDate };
  },

  getSaleByNumber: (saleNumber: string): Promise<SaleDetailDto> =>
    apiClient.get(`/sales/by-number/${encodeURIComponent(saleNumber)}`),

  createReturn: (data: CreateReturnRequest): Promise<SaleResponse> =>
    apiClient.post('/sale-returns', data),

  searchCustomers: (phone: string): Promise<CustomerDto[]> =>
    apiClient.get(`/customers/search?phone=${encodeURIComponent(phone)}`),

  getCardByBarcode: (barcode: string): Promise<CardDto> =>
    apiClient.get(`/cards/by-barcode/${encodeURIComponent(barcode)}`),
};

export const fiscalApi = {
  printReceipt: (saleId: string): Promise<{ receiptNo: string }> =>
    apiClient.post(`/fiscal/sale-receipt`, { saleId }),

  printReturnReceipt: (returnId: string): Promise<{ receiptNo: string }> =>
    apiClient.post(`/fiscal/return-receipt`, { returnId }),

  printZReport: (sessionId: string): Promise<{ success: boolean }> =>
    apiClient.post(`/fiscal/z-report`, { sessionId }),

  printXReport: (sessionId: string): Promise<{ success: boolean }> =>
    apiClient.post(`/fiscal/x-report`, { sessionId }),

  getStatus: (): Promise<{ connected: boolean; lastZReport?: string }> =>
    apiClient.get('/fiscal/status'),
};
