import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { sidebarNavConfig } from './SidebarNavConfig';

const pathLabelMap: Record<string, string> = {};
sidebarNavConfig.forEach((group) => {
  group.items.forEach((item) => {
    pathLabelMap[item.path] = item.label;
  });
});

// Additional path labels for common segments
const segmentLabels: Record<string, string> = {
  catalog: 'Katalog',
  products: 'Ürünler',
  categories: 'Kategoriler',
  brands: 'Markalar',
  units: 'Birimler',
  'tax-profiles': 'Vergi Profilleri',
  customers: 'Müşteriler',
  'card-categories': 'Kart Kategorileri',
  cards: 'Kartlar',
  suppliers: 'Tedarikçiler',
  locations: 'Lokasyonlar',
  warehouses: 'Depolar',
  stores: 'Mağazalar',
  'pos-devices': 'ÖKC Cihazlar',
  inventory: 'Envanter',
  stock: 'Stok Durumu',
  movements: 'Hareketler',
  lots: 'Lotlar',
  transit: 'Transit',
  alerts: 'Alarmlar',
  replenishment: 'Yenileme Önerileri',
  purchasing: 'Satın Alma',
  requests: 'Talepler',
  rfq: 'RFQ',
  contracts: 'Sözleşmeler',
  orders: 'Siparişler',
  receiving: 'Mal Kabul',
  transfer: 'Transfer',
  'store-requests': 'Mağaza Talepleri',
  shipments: 'Sevkiyatlar',
  waybills: 'İrsaliyeler',
  deliveries: 'Teslim',
  discrepancies: 'Tutarsızlıklar',
  sales: 'Satış',
  'price-lists': 'Fiyat Listeleri',
  promotions: 'Promosyonlar',
  'price-history': 'Fiyat Geçmişi',
  counting: 'Sayım',
  wastage: 'Fire',
  finance: 'Finans',
  accounts: 'Cari Hesaplar',
  'bank-accounts': 'Banka Hesapları',
  cash: 'Kasa İşlemleri',
  reports: 'Raporlar',
  system: 'Sistem',
  users: 'Kullanıcılar',
  roles: 'Roller',
  settings: 'Ayarlar',
  'audit-log': 'Audit Log',
  notifications: 'Bildirimler',
  'background-jobs': 'Arka Plan İşler',
  create: 'Yeni',
  edit: 'Düzenle',
};

export function Breadcrumb() {
  const { pathname } = useLocation();

  if (pathname === '/') return null;

  const segments = pathname.split('/').filter(Boolean);

  const crumbs = segments.map((segment, index) => {
    const path = '/' + segments.slice(0, index + 1).join('/');
    const label = pathLabelMap[path] || segmentLabels[segment] || segment;
    const isLast = index === segments.length - 1;

    return { path, label, isLast };
  });

  return (
    <nav className="flex items-center gap-1 text-sm text-muted-foreground">
      <Link to="/" className="hover:text-foreground">
        <Home className="h-4 w-4" />
      </Link>
      {crumbs.map((crumb) => (
        <span key={crumb.path} className="flex items-center gap-1">
          <ChevronRight className="h-3 w-3" />
          {crumb.isLast ? (
            <span className="font-medium text-foreground">{crumb.label}</span>
          ) : (
            <Link to={crumb.path} className="hover:text-foreground">
              {crumb.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
