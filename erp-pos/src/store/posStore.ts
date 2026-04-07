import { create } from 'zustand';

export type PaymentMethod = 'Cash' | 'CreditCard' | 'DebitCard' | 'MealCard' | 'Points';

export interface SaleItem {
  id: string;
  productId: string;
  productName: string;
  barcode: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  discountType: 'percent' | 'amount' | null;
  discountValue: number;
  isWeighted: boolean;
  unitName: string;
}

export interface Customer {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  pointBalance?: number;
  cardId?: string;
  cardBalance?: number;
}

export interface Payment {
  method: PaymentMethod;
  amount: number;
  reference?: string;
}

export interface CashSession {
  id: string;
  openedAt: string;
  openingBalance: number;
  storeId: string;
  cashRegisterId: string;
  userId: string;
}

export interface ParkedSale {
  id: string;
  items: SaleItem[];
  customer: Customer | null;
  parkedAt: string;
  note?: string;
}

function calcItemTotal(item: SaleItem): number {
  const lineTotal = item.quantity * item.unitPrice;
  if (item.discountType === 'percent') {
    return lineTotal * (1 - item.discountValue / 100);
  }
  if (item.discountType === 'amount') {
    return lineTotal - item.discountValue;
  }
  return lineTotal;
}

function calcItemTax(item: SaleItem): number {
  const net = calcItemTotal(item);
  return net - net / (1 + item.taxRate / 100);
}

interface PosState {
  session: CashSession | null;
  items: SaleItem[];
  customer: Customer | null;
  payments: Payment[];
  selectedItemIndex: number | null;
  globalDiscountType: 'percent' | 'amount' | null;
  globalDiscountValue: number;
  parkedSales: ParkedSale[];

  // Actions
  setSession: (session: CashSession | null) => void;
  addItem: (product: Omit<SaleItem, 'id' | 'discountType' | 'discountValue'>) => void;
  updateItemQty: (index: number, qty: number) => void;
  removeItem: (index: number) => void;
  applyItemDiscount: (index: number, type: 'percent' | 'amount', value: number) => void;
  setSelectedItem: (index: number | null) => void;
  setCustomer: (customer: Customer | null) => void;
  addPayment: (method: PaymentMethod, amount: number, reference?: string) => void;
  removePayment: (index: number) => void;
  clearPayments: () => void;
  setGlobalDiscount: (type: 'percent' | 'amount' | null, value: number) => void;
  parkSale: (note?: string) => void;
  restoreParkedSale: (id: string) => void;
  removeParkedSale: (id: string) => void;
  clear: () => void;

  // Computed
  subtotal: () => number;
  taxTotal: () => number;
  discountTotal: () => number;
  grandTotal: () => number;
  paymentTotal: () => number;
  remainingAmount: () => number;
  changeAmount: () => number;
}

let itemCounter = 0;

export const usePosStore = create<PosState>()((set, get) => ({
  session: null,
  items: [],
  customer: null,
  payments: [],
  selectedItemIndex: null,
  globalDiscountType: null,
  globalDiscountValue: 0,
  parkedSales: [],

  setSession: (session) => set({ session }),

  addItem: (product) => {
    const state = get();
    const existingIndex = product.barcode
      ? state.items.findIndex(
          (i) => i.barcode === product.barcode && !product.isWeighted
        )
      : state.items.findIndex(
          (i) => i.productId === product.productId && !product.isWeighted
        );
    if (existingIndex >= 0 && !product.isWeighted) {
      const items = [...state.items];
      items[existingIndex] = {
        ...items[existingIndex],
        quantity: items[existingIndex].quantity + product.quantity,
      };
      set({ items });
    } else {
      const newItem: SaleItem = {
        ...product,
        id: `item-${++itemCounter}`,
        discountType: null,
        discountValue: 0,
      };
      set({ items: [...state.items, newItem] });
    }
  },

  updateItemQty: (index, qty) => {
    const items = [...get().items];
    if (qty <= 0) {
      items.splice(index, 1);
    } else {
      items[index] = { ...items[index], quantity: qty };
    }
    set({ items });
  },

  removeItem: (index) => {
    const items = [...get().items];
    items.splice(index, 1);
    set({ items, selectedItemIndex: null });
  },

  applyItemDiscount: (index, type, value) => {
    const items = [...get().items];
    items[index] = { ...items[index], discountType: type, discountValue: value };
    set({ items });
  },

  setSelectedItem: (index) => set({ selectedItemIndex: index }),

  setCustomer: (customer) => set({ customer }),

  addPayment: (method, amount, reference) => {
    set({ payments: [...get().payments, { method, amount, reference }] });
  },

  removePayment: (index) => {
    const payments = [...get().payments];
    payments.splice(index, 1);
    set({ payments });
  },

  clearPayments: () => set({ payments: [] }),

  setGlobalDiscount: (type, value) =>
    set({ globalDiscountType: type, globalDiscountValue: value }),

  parkSale: (note) => {
    const state = get();
    if (state.items.length === 0) return;
    const parked: ParkedSale = {
      id: `park-${Date.now()}`,
      items: [...state.items],
      customer: state.customer,
      parkedAt: new Date().toISOString(),
      note,
    };
    set({
      parkedSales: [...state.parkedSales, parked],
      items: [],
      customer: null,
      payments: [],
      selectedItemIndex: null,
      globalDiscountType: null,
      globalDiscountValue: 0,
    });
  },

  restoreParkedSale: (id) => {
    const state = get();
    const sale = state.parkedSales.find((s) => s.id === id);
    if (!sale) return;
    set({
      items: sale.items,
      customer: sale.customer,
      parkedSales: state.parkedSales.filter((s) => s.id !== id),
    });
  },

  removeParkedSale: (id) => {
    set({ parkedSales: get().parkedSales.filter((s) => s.id !== id) });
  },

  clear: () =>
    set({
      items: [],
      customer: null,
      payments: [],
      selectedItemIndex: null,
      globalDiscountType: null,
      globalDiscountValue: 0,
    }),

  subtotal: () => {
    return get().items.reduce((sum, item) => sum + calcItemTotal(item), 0);
  },

  taxTotal: () => {
    return get().items.reduce((sum, item) => sum + calcItemTax(item), 0);
  },

  discountTotal: () => {
    const state = get();
    let itemDiscounts = 0;
    state.items.forEach((item) => {
      const lineTotal = item.quantity * item.unitPrice;
      const afterDiscount = calcItemTotal(item);
      itemDiscounts += lineTotal - afterDiscount;
    });
    let globalDiscount = 0;
    const sub = state.subtotal();
    if (state.globalDiscountType === 'percent') {
      globalDiscount = sub * (state.globalDiscountValue / 100);
    } else if (state.globalDiscountType === 'amount') {
      globalDiscount = state.globalDiscountValue;
    }
    return itemDiscounts + globalDiscount;
  },

  grandTotal: () => {
    const state = get();
    let total = state.subtotal();
    if (state.globalDiscountType === 'percent') {
      total = total * (1 - state.globalDiscountValue / 100);
    } else if (state.globalDiscountType === 'amount') {
      total = total - state.globalDiscountValue;
    }
    return Math.max(0, total);
  },

  paymentTotal: () => {
    return get().payments.reduce((sum, p) => sum + p.amount, 0);
  },

  remainingAmount: () => {
    return Math.max(0, get().grandTotal() - get().paymentTotal());
  },

  changeAmount: () => {
    const paid = get().paymentTotal();
    const total = get().grandTotal();
    return Math.max(0, paid - total);
  },
}));
