import {
  LayoutDashboard,
  Package,
  Tags,
  Award,
  Ruler,
  Receipt,
  Users,
  CreditCard,
  Layers,
  Truck,
  Warehouse,
  Store,
  Monitor,
  BarChart3,
  ArrowLeftRight,
  ShoppingCart,
  ClipboardList,
  FileText,
  DollarSign,
  BadgePercent,
  History,
  ClipboardCheck,
  Flame,
  Landmark,
  Building2,
  Coins,
  LineChart,
  Settings,
  UserCog,
  Shield,
  ScrollText,
  Bell,
  Server,
  PackageSearch,
  AlertTriangle,
  Lightbulb,
  Send,
  FileSearch,
  Handshake,
  PackageCheck,
  RotateCcw,
  TruckIcon,
  FileOutput,
  PackageOpen,
  AlertCircle,
  Trophy,
  CalendarDays,
  LayoutTemplate,
  GitCompare,
  Ticket,
  Printer,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  permission?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const sidebarNavConfig: NavGroup[] = [
  {
    label: '',
    items: [
      { label: 'Ana Sayfa', path: '/', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Katalog',
    items: [
      { label: 'Ürünler', path: '/catalog/products', icon: Package, permission: 'catalog.product.read' },
      { label: 'Kategoriler', path: '/catalog/categories', icon: Tags, permission: 'catalog.category.read' },
      { label: 'Markalar', path: '/catalog/brands', icon: Award, permission: 'catalog.brand.read' },
      { label: 'Birimler', path: '/catalog/units', icon: Ruler, permission: 'catalog.product.read' },
      { label: 'Vergi Profilleri', path: '/catalog/tax-profiles', icon: Receipt, permission: 'catalog.product.read' },
    ],
  },
  {
    label: 'Müşteriler',
    items: [
      { label: 'Müşteriler', path: '/customers', icon: Users, permission: 'customer.read' },
      { label: 'Kart Kategorileri', path: '/customers/card-categories', icon: Layers, permission: 'customer.read' },
      { label: 'Kartlar', path: '/customers/cards', icon: CreditCard, permission: 'customer.read' },
    ],
  },
  {
    label: 'Tedarikçiler',
    items: [
      { label: 'Tedarikçiler', path: '/suppliers', icon: Truck, permission: 'supplier.read' },
      { label: 'Performans Sıralaması', path: '/suppliers/ranking', icon: Trophy, permission: 'supplier.read' },
    ],
  },
  {
    label: 'Depo / Mağaza',
    items: [
      { label: 'Depolar', path: '/locations/warehouses', icon: Warehouse, permission: 'warehouse.read' },
      { label: 'Mağazalar', path: '/locations/stores', icon: Store, permission: 'store.read' },
      { label: 'ÖKC Cihazlar', path: '/locations/pos-devices', icon: Monitor, permission: 'store.read' },
    ],
  },
  {
    label: 'Stok',
    items: [
      { label: 'Stok Durumu', path: '/inventory/stock', icon: BarChart3, permission: 'inventory.stock.read' },
      { label: 'Hareketler', path: '/inventory/movements', icon: ArrowLeftRight, permission: 'inventory.stock.read' },
      { label: 'Lotlar', path: '/inventory/lots', icon: PackageSearch, permission: 'inventory.lot.read' },
      { label: 'Transit', path: '/inventory/transit', icon: TruckIcon, permission: 'inventory.stock.read' },
      { label: 'Alarmlar', path: '/inventory/alerts', icon: AlertTriangle, permission: 'inventory.stock.read' },
      { label: 'Yenileme Önerileri', path: '/inventory/replenishment', icon: Lightbulb, permission: 'inventory.stock.read' },
    ],
  },
  {
    label: 'Satın Alma',
    items: [
      { label: 'Talepler', path: '/purchasing/requests', icon: Send, permission: 'procurement.request.read' },
      { label: 'RFQ', path: '/purchasing/rfq', icon: FileSearch, permission: 'procurement.request.read' },
      { label: 'Sözleşmeler', path: '/purchasing/contracts', icon: Handshake, permission: 'procurement.po.read' },
      { label: 'Siparişler', path: '/purchasing/orders', icon: ShoppingCart, permission: 'procurement.po.read' },
      { label: 'Mal Kabul', path: '/purchasing/receiving', icon: PackageCheck, permission: 'procurement.receiving.read' },
    ],
  },
  {
    label: 'Transfer',
    items: [
      { label: 'Mağaza Talepleri', path: '/transfer/store-requests', icon: ClipboardList, permission: 'inventory.stock.transfer' },
      { label: 'Transfer Emirleri', path: '/transfer/orders', icon: FileText, permission: 'inventory.stock.transfer' },
      { label: 'Sevkiyatlar', path: '/transfer/shipments', icon: TruckIcon, permission: 'inventory.stock.transfer' },
      { label: 'İrsaliyeler', path: '/transfer/waybills', icon: FileOutput, permission: 'inventory.stock.transfer' },
      { label: 'Teslim', path: '/transfer/deliveries', icon: PackageOpen, permission: 'inventory.stock.transfer' },
      { label: 'Tutarsızlıklar', path: '/transfer/discrepancies', icon: AlertCircle, permission: 'inventory.stock.transfer' },
      { label: 'Sipariş Şablonları', path: '/transfer/templates', icon: LayoutTemplate, permission: 'inventory.stock.transfer' },
      { label: 'Teslimat Takvimi', path: '/transfer/delivery-schedules', icon: CalendarDays, permission: 'inventory.stock.transfer' },
      { label: 'Transfer Önerileri', path: '/transfer/suggestions', icon: GitCompare, permission: 'inventory.stock.transfer' },
    ],
  },
  {
    label: 'Satış',
    items: [
      { label: 'Satışlar', path: '/sales', icon: ShoppingCart, permission: 'sales.order.read' },
      { label: 'Fiyat Listeleri', path: '/sales/price-lists', icon: DollarSign, permission: 'pricing.pricelist.read' },
      { label: 'Mağaza Fiyatları', path: '/sales/store-overrides', icon: Store, permission: 'pricing.pricelist.read' },
      { label: 'Promosyonlar', path: '/sales/promotions', icon: BadgePercent, permission: 'pricing.campaign.read' },
      { label: 'Fiyat Geçmişi', path: '/sales/price-history', icon: History, permission: 'pricing.pricelist.read' },
      { label: 'Kuponlar', path: '/sales/coupons', icon: Ticket, permission: 'pricing.campaign.read' },
      { label: 'Fiyat Etiketleri', path: '/sales/price-labels', icon: Printer, permission: 'pricing.pricelist.read' },
    ],
  },
  {
    label: 'Sayım',
    items: [
      { label: 'Sayımlar', path: '/counting', icon: ClipboardCheck, permission: 'inventory.stock.count' },
    ],
  },
  {
    label: 'Fire',
    items: [
      { label: 'Fire Kayıtları', path: '/wastage', icon: Flame, permission: 'inventory.stock.adjust' },
    ],
  },
  {
    label: 'Finans',
    items: [
      { label: 'Cari Hesaplar', path: '/finance/accounts', icon: Landmark, permission: 'reporting.financial.read' },
      { label: 'Banka Hesapları', path: '/finance/bank-accounts', icon: Building2, permission: 'reporting.financial.read' },
      { label: 'Kasa İşlemleri', path: '/finance/cash', icon: Coins, permission: 'reporting.financial.read' },
    ],
  },
  {
    label: 'Raporlar',
    items: [
      { label: 'Satış Raporu', path: '/reports/sales', icon: LineChart, permission: 'reporting.sales.read' },
      { label: 'Stok Raporu', path: '/reports/stock', icon: BarChart3, permission: 'reporting.inventory.read' },
      { label: 'Satın Alma Raporu', path: '/reports/purchasing', icon: ShoppingCart, permission: 'procurement.po.read' },
      { label: 'Transfer Raporu', path: '/reports/transfer', icon: RotateCcw, permission: 'inventory.stock.transfer' },
      { label: 'Kart Raporu', path: '/reports/cards', icon: CreditCard, permission: 'customer.read' },
      { label: 'Fire Raporu', path: '/reports/wastage', icon: Flame, permission: 'inventory.stock.adjust' },
      { label: 'Sayım Raporu', path: '/reports/counting', icon: ClipboardCheck, permission: 'inventory.stock.count' },
    ],
  },
  {
    label: 'Sistem',
    items: [
      { label: 'Kullanıcılar', path: '/system/users', icon: UserCog, permission: 'identity.user.read' },
      { label: 'Roller', path: '/system/roles', icon: Shield, permission: 'identity.role.read' },
      { label: 'Ayarlar', path: '/system/settings', icon: Settings, permission: 'system.settings.manage' },
      { label: 'Audit Log', path: '/system/audit-log', icon: ScrollText, permission: 'system.audit.read' },
      { label: 'Bildirimler', path: '/system/notifications', icon: Bell, permission: 'identity.user.read' },
      { label: 'Arka Plan İşler', path: '/system/background-jobs', icon: Server, permission: 'system.settings.manage' },
      { label: 'Vekaletler', path: '/system/delegations', icon: UserCheck, permission: 'identity.user.read' },
      { label: 'Vekaletlerim', path: '/system/my-delegations', icon: UserCheck },
    ],
  },
];
