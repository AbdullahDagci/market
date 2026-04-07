import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { ProtectedRoute } from '../components/common/ProtectedRoute';
import { PageSkeleton } from '../components/feedback/LoadingSkeleton';

const DashboardPage = lazy(() => import('../pages/DashboardPage'));
const LoginPage = lazy(() => import('../pages/LoginPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));
const ForbiddenPage = lazy(() => import('../pages/ForbiddenPage'));

// Customer
const CustomerListPage = lazy(() => import('../features/customer/pages/CustomerListPage'));
const CustomerCreatePage = lazy(() => import('../features/customer/pages/CustomerCreatePage'));
const CustomerDetailPage = lazy(() => import('../features/customer/pages/CustomerDetailPage'));
const CardCategoryListPage = lazy(() => import('../features/customer/pages/CardCategoryListPage'));
const CardListPage = lazy(() => import('../features/customer/pages/CardListPage'));
const CardDetailPage = lazy(() => import('../features/customer/pages/CardDetailPage'));

// Supplier
const SupplierListPage = lazy(() => import('../features/supplier/pages/SupplierListPage'));
const SupplierCreatePage = lazy(() => import('../features/supplier/pages/SupplierCreatePage'));
const SupplierDetailPage = lazy(() => import('../features/supplier/pages/SupplierDetailPage'));
const SupplierRankingPage = lazy(() => import('../features/supplier/pages/SupplierRankingPage'));

// Catalog
const ProductListPage = lazy(() => import('../features/catalog/pages/ProductListPage'));
const ProductCreatePage = lazy(() => import('../features/catalog/pages/ProductCreatePage'));
const ProductDetailPage = lazy(() => import('../features/catalog/pages/ProductDetailPage'));
const ProductEditPage = lazy(() => import('../features/catalog/pages/ProductEditPage'));
const CategoryListPage = lazy(() => import('../features/catalog/pages/CategoryListPage'));
const BrandListPage = lazy(() => import('../features/catalog/pages/BrandListPage'));
const UnitListPage = lazy(() => import('../features/catalog/pages/UnitListPage'));
const TaxProfileListPage = lazy(() => import('../features/catalog/pages/TaxProfileListPage'));

// Inventory
const StockBalancePage = lazy(() => import('../features/inventory/pages/StockBalancePage'));
const MovementHistoryPage = lazy(() => import('../features/inventory/pages/MovementHistoryPage'));
const CriticalStockPage = lazy(() => import('../features/inventory/pages/CriticalStockPage'));
const LotTrackingPage = lazy(() => import('../features/inventory/pages/LotTrackingPage'));
const TransitStockPage = lazy(() => import('../features/inventory/pages/TransitStockPage'));
const ConsignmentStockPage = lazy(() => import('../features/inventory/pages/ConsignmentStockPage'));
const InternalTransferPage = lazy(() => import('../features/inventory/pages/InternalTransferPage'));
const ReorderSuggestionsPage = lazy(() => import('../features/inventory/pages/ReorderSuggestionsPage'));
const StockAlertsPage = lazy(() => import('../features/inventory/pages/StockAlertsPage'));
const OpeningBalancePage = lazy(() => import('../features/inventory/pages/OpeningBalancePage'));
const StockValuationPage = lazy(() => import('../features/inventory/pages/StockValuationPage'));
const StockAgingPage = lazy(() => import('../features/inventory/pages/StockAgingPage'));

// Sales
const SaleListPage = lazy(() => import('../features/sales/pages/SaleListPage'));
const SaleDetailPage = lazy(() => import('../features/sales/pages/SaleDetailPage'));

// Transfer
const StoreRequestListPage = lazy(() => import('../features/transfer/pages/StoreRequestListPage'));
const StoreRequestFormPage = lazy(() => import('../features/transfer/pages/StoreRequestFormPage'));
const StoreRequestApprovalPage = lazy(() => import('../features/transfer/pages/StoreRequestApprovalPage'));
const TransferOrderListPage = lazy(() => import('../features/transfer/pages/TransferOrderListPage'));
const TransferOrderFormPage = lazy(() => import('../features/transfer/pages/TransferOrderFormPage'));
const TransferOrderDetailPage = lazy(() => import('../features/transfer/pages/TransferOrderDetailPage'));
const ShipmentFormPage = lazy(() => import('../features/transfer/pages/ShipmentFormPage'));
const WaybillListPage = lazy(() => import('../features/transfer/pages/WaybillListPage'));
const WaybillDetailPage = lazy(() => import('../features/transfer/pages/WaybillDetailPage'));
const ReceiptFormPage = lazy(() => import('../features/transfer/pages/ReceiptFormPage'));
const DiscrepancyListPage = lazy(() => import('../features/transfer/pages/DiscrepancyListPage'));
const DiscrepancyDetailPage = lazy(() => import('../features/transfer/pages/DiscrepancyDetailPage'));

// Procurement
const PurchaseRequestListPage = lazy(() => import('../features/procurement/pages/PurchaseRequestListPage'));
const PurchaseRequestFormPage = lazy(() => import('../features/procurement/pages/PurchaseRequestFormPage'));
const PurchaseRequestDetailPage = lazy(() => import('../features/procurement/pages/PurchaseRequestDetailPage'));
const RfqListPage = lazy(() => import('../features/procurement/pages/RfqListPage'));
const RfqCreatePage = lazy(() => import('../features/procurement/pages/RfqCreatePage'));
const RfqDetailPage = lazy(() => import('../features/procurement/pages/RfqDetailPage'));
const QuotationComparisonPage = lazy(() => import('../features/procurement/pages/QuotationComparisonPage'));
const ContractListPage2 = lazy(() => import('../features/procurement/pages/ContractListPage'));
const ContractDetailPage = lazy(() => import('../features/procurement/pages/ContractDetailPage'));
const PurchaseOrderListPage = lazy(() => import('../features/procurement/pages/PurchaseOrderListPage'));
const PurchaseOrderFormPage = lazy(() => import('../features/procurement/pages/PurchaseOrderFormPage'));
const PurchaseOrderDetailPage = lazy(() => import('../features/procurement/pages/PurchaseOrderDetailPage'));
const GoodsReceiptListPage = lazy(() => import('../features/procurement/pages/GoodsReceiptListPage'));
const GoodsReceiptFormPage = lazy(() => import('../features/procurement/pages/GoodsReceiptFormPage'));
const GoodsReceiptDetailPage = lazy(() => import('../features/procurement/pages/GoodsReceiptDetailPage'));

// Finance
const CurrentAccountListPage = lazy(() => import('../features/finance/pages/CurrentAccountListPage'));
const CurrentAccountDetailPage = lazy(() => import('../features/finance/pages/CurrentAccountDetailPage'));
const BankAccountListPage = lazy(() => import('../features/finance/pages/BankAccountListPage'));
const BankAccountDetailPage = lazy(() => import('../features/finance/pages/BankAccountDetailPage'));
const CashTransactionListPage = lazy(() => import('../features/finance/pages/CashTransactionListPage'));

// Reports
const SalesReportsPage = lazy(() => import('../features/reports/pages/SalesReportsPage'));
const InventoryReportsPage = lazy(() => import('../features/reports/pages/InventoryReportsPage'));
const ProcurementReportsPage = lazy(() => import('../features/reports/pages/ProcurementReportsPage'));
const TransferReportsPage = lazy(() => import('../features/reports/pages/TransferReportsPage'));
const CardReportsPage = lazy(() => import('../features/reports/pages/CardReportsPage'));
const WasteReportsPage = lazy(() => import('../features/reports/pages/WasteReportsPage'));
const CountReportsPage = lazy(() => import('../features/reports/pages/CountReportsPage'));

// Counting (Sayım)
const CountListPage = lazy(() => import('../features/counting/pages/CountListPage'));
const CountFormPage = lazy(() => import('../features/counting/pages/CountFormPage'));
const CountDetailPage = lazy(() => import('../features/counting/pages/CountDetailPage'));

// Waste (Fire)
const WasteListPage2 = lazy(() => import('../features/waste/pages/WasteListPage'));
const WasteFormPage = lazy(() => import('../features/waste/pages/WasteFormPage'));
const WasteDetailPage = lazy(() => import('../features/waste/pages/WasteDetailPage'));

// System
const UserListPage = lazy(() => import('../features/system/pages/UserListPage'));
const UserFormPage = lazy(() => import('../features/system/pages/UserFormPage'));
const RoleListPage2 = lazy(() => import('../features/system/pages/RoleListPage'));
const RoleFormPage = lazy(() => import('../features/system/pages/RoleFormPage'));
const SystemSettingsPage = lazy(() => import('../features/system/pages/SystemSettingsPage'));
const AuditLogPage = lazy(() => import('../features/system/pages/AuditLogPage'));
const NotificationsPage = lazy(() => import('../features/system/pages/NotificationsPage'));
const BackgroundJobsPage = lazy(() => import('../features/system/pages/BackgroundJobsPage'));

// Pricing
const PriceListPage = lazy(() => import('../features/pricing/pages/PriceListPage'));
const PriceListDetailPage = lazy(() => import('../features/pricing/pages/PriceListDetailPage'));
const StoreOverrideListPage = lazy(() => import('../features/pricing/pages/StoreOverrideListPage'));
const PromotionListPage = lazy(() => import('../features/pricing/pages/PromotionListPage'));
const PromotionFormPage = lazy(() => import('../features/pricing/pages/PromotionFormPage'));
const PriceHistoryPage = lazy(() => import('../features/pricing/pages/PriceHistoryPage'));
const CouponListPage = lazy(() => import('../features/pricing/pages/CouponListPage'));
const CouponCreatePage = lazy(() => import('../features/pricing/pages/CouponCreatePage'));
const CouponDetailPage = lazy(() => import('../features/pricing/pages/CouponDetailPage'));
const PriceLabelListPage = lazy(() => import('../features/pricing/pages/PriceLabelListPage'));
const PriceLabelDetailPage = lazy(() => import('../features/pricing/pages/PriceLabelDetailPage'));

// Delegation
const DelegationListPage = lazy(() => import('../features/delegation/pages/DelegationListPage'));
const DelegationCreatePage = lazy(() => import('../features/delegation/pages/DelegationCreatePage'));
const DelegationDetailPage = lazy(() => import('../features/delegation/pages/DelegationDetailPage'));
const MyDelegationsPage = lazy(() => import('../features/delegation/pages/MyDelegationsPage'));

// Transfer additions
const TemplateListPage = lazy(() => import('../features/transfer/pages/TemplateListPage'));
const TemplateDetailPage = lazy(() => import('../features/transfer/pages/TemplateDetailPage'));
const DeliveryScheduleListPage = lazy(() => import('../features/transfer/pages/DeliveryScheduleListPage'));
const DeliveryScheduleFormPage = lazy(() => import('../features/transfer/pages/DeliveryScheduleFormPage'));
const TransferSuggestionListPage = lazy(() => import('../features/transfer/pages/TransferSuggestionListPage'));

// Warehouse / Store / OKC
const WarehouseListPage = lazy(() => import('../features/warehouse/pages/WarehouseListPage'));
const WarehouseDetailPage = lazy(() => import('../features/warehouse/pages/WarehouseDetailPage'));
const StoreListPage = lazy(() => import('../features/warehouse/pages/StoreListPage'));
const StoreDetailPage = lazy(() => import('../features/warehouse/pages/StoreDetailPage'));
const OkcDeviceListPage = lazy(() => import('../features/warehouse/pages/OkcDeviceListPage'));
const OkcDeviceDetailPage = lazy(() => import('../features/warehouse/pages/OkcDeviceDetailPage'));

function SuspenseWrapper({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageSkeleton />}>{children}</Suspense>;
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <SuspenseWrapper>
        <LoginPage />
      </SuspenseWrapper>
    ),
  },
  {
    path: '/403',
    element: (
      <SuspenseWrapper>
        <ForbiddenPage />
      </SuspenseWrapper>
    ),
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <AppShell />,
        children: [
          {
            index: true,
            element: (
              <SuspenseWrapper>
                <DashboardPage />
              </SuspenseWrapper>
            ),
          },
          // Catalog routes
          {
            path: 'catalog/products',
            element: (
              <SuspenseWrapper>
                <ProductListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'catalog/products/new',
            element: (
              <SuspenseWrapper>
                <ProductCreatePage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'catalog/products/:id',
            element: (
              <SuspenseWrapper>
                <ProductDetailPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'catalog/products/:id/edit',
            element: (
              <SuspenseWrapper>
                <ProductEditPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'catalog/categories',
            element: (
              <SuspenseWrapper>
                <CategoryListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'catalog/brands',
            element: (
              <SuspenseWrapper>
                <BrandListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'catalog/units',
            element: (
              <SuspenseWrapper>
                <UnitListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'catalog/tax-profiles',
            element: (
              <SuspenseWrapper>
                <TaxProfileListPage />
              </SuspenseWrapper>
            ),
          },
          // Customer routes
          {
            path: 'customers',
            element: (
              <SuspenseWrapper>
                <CustomerListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'customers/new',
            element: (
              <SuspenseWrapper>
                <CustomerCreatePage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'customers/:id',
            element: (
              <SuspenseWrapper>
                <CustomerDetailPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'customers/card-categories',
            element: (
              <SuspenseWrapper>
                <CardCategoryListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'customers/cards',
            element: (
              <SuspenseWrapper>
                <CardListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'customers/cards/:id',
            element: (
              <SuspenseWrapper>
                <CardDetailPage />
              </SuspenseWrapper>
            ),
          },
          // Supplier routes
          {
            path: 'suppliers',
            element: (
              <SuspenseWrapper>
                <SupplierListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'suppliers/new',
            element: (
              <SuspenseWrapper>
                <SupplierCreatePage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'suppliers/ranking',
            element: (
              <SuspenseWrapper>
                <SupplierRankingPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'suppliers/:id',
            element: (
              <SuspenseWrapper>
                <SupplierDetailPage />
              </SuspenseWrapper>
            ),
          },
          // Inventory routes
          {
            path: 'inventory/stock',
            element: (
              <SuspenseWrapper>
                <StockBalancePage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'inventory/movements',
            element: (
              <SuspenseWrapper>
                <MovementHistoryPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'inventory/critical',
            element: (
              <SuspenseWrapper>
                <CriticalStockPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'inventory/lots',
            element: (
              <SuspenseWrapper>
                <LotTrackingPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'inventory/transit',
            element: (
              <SuspenseWrapper>
                <TransitStockPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'inventory/consignment',
            element: (
              <SuspenseWrapper>
                <ConsignmentStockPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'inventory/internal-transfers',
            element: (
              <SuspenseWrapper>
                <InternalTransferPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'inventory/reorder',
            element: (
              <SuspenseWrapper>
                <ReorderSuggestionsPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'inventory/alerts',
            element: (
              <SuspenseWrapper>
                <StockAlertsPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'inventory/opening-balance',
            element: (
              <SuspenseWrapper>
                <OpeningBalancePage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'inventory/valuation',
            element: (
              <SuspenseWrapper>
                <StockValuationPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'inventory/aging',
            element: (
              <SuspenseWrapper>
                <StockAgingPage />
              </SuspenseWrapper>
            ),
          },
          // Warehouse routes
          {
            path: 'locations/warehouses',
            element: (
              <SuspenseWrapper>
                <WarehouseListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'locations/warehouses/:id',
            element: (
              <SuspenseWrapper>
                <WarehouseDetailPage />
              </SuspenseWrapper>
            ),
          },
          // Store routes
          {
            path: 'locations/stores',
            element: (
              <SuspenseWrapper>
                <StoreListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'locations/stores/:id',
            element: (
              <SuspenseWrapper>
                <StoreDetailPage />
              </SuspenseWrapper>
            ),
          },
          // OKC Device routes
          {
            path: 'locations/pos-devices',
            element: (
              <SuspenseWrapper>
                <OkcDeviceListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'locations/pos-devices/:id',
            element: (
              <SuspenseWrapper>
                <OkcDeviceDetailPage />
              </SuspenseWrapper>
            ),
          },
          // Transfer routes
          {
            path: 'transfer/store-requests',
            element: (
              <SuspenseWrapper>
                <StoreRequestListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'transfer/store-requests/new',
            element: (
              <SuspenseWrapper>
                <StoreRequestFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'transfer/store-requests/:id',
            element: (
              <SuspenseWrapper>
                <StoreRequestFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'transfer/store-requests/:id/approve',
            element: (
              <SuspenseWrapper>
                <StoreRequestApprovalPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'transfer/orders',
            element: (
              <SuspenseWrapper>
                <TransferOrderListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'transfer/orders/new',
            element: (
              <SuspenseWrapper>
                <TransferOrderFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'transfer/orders/:id',
            element: (
              <SuspenseWrapper>
                <TransferOrderDetailPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'transfer/orders/:id/edit',
            element: (
              <SuspenseWrapper>
                <TransferOrderFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'transfer/shipments/new',
            element: (
              <SuspenseWrapper>
                <ShipmentFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'transfer/waybills',
            element: (
              <SuspenseWrapper>
                <WaybillListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'transfer/waybills/:id',
            element: (
              <SuspenseWrapper>
                <WaybillDetailPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'transfer/deliveries/new',
            element: (
              <SuspenseWrapper>
                <ReceiptFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'transfer/discrepancies',
            element: (
              <SuspenseWrapper>
                <DiscrepancyListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'transfer/discrepancies/:id',
            element: (
              <SuspenseWrapper>
                <DiscrepancyDetailPage />
              </SuspenseWrapper>
            ),
          },
          // Transfer additions
          {
            path: 'transfer/templates',
            element: (
              <SuspenseWrapper>
                <TemplateListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'transfer/templates/:id',
            element: (
              <SuspenseWrapper>
                <TemplateDetailPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'transfer/delivery-schedules',
            element: (
              <SuspenseWrapper>
                <DeliveryScheduleListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'transfer/delivery-schedules/new',
            element: (
              <SuspenseWrapper>
                <DeliveryScheduleFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'transfer/delivery-schedules/:id',
            element: (
              <SuspenseWrapper>
                <DeliveryScheduleFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'transfer/suggestions',
            element: (
              <SuspenseWrapper>
                <TransferSuggestionListPage />
              </SuspenseWrapper>
            ),
          },
          // Finance routes
          {
            path: 'finance/accounts',
            element: (
              <SuspenseWrapper>
                <CurrentAccountListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'finance/accounts/:id',
            element: (
              <SuspenseWrapper>
                <CurrentAccountDetailPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'finance/bank-accounts',
            element: (
              <SuspenseWrapper>
                <BankAccountListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'finance/bank-accounts/:id',
            element: (
              <SuspenseWrapper>
                <BankAccountDetailPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'finance/cash',
            element: (
              <SuspenseWrapper>
                <CashTransactionListPage />
              </SuspenseWrapper>
            ),
          },
          // Sales routes
          {
            path: 'sales',
            element: (
              <SuspenseWrapper>
                <SaleListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'sales/:id',
            element: (
              <SuspenseWrapper>
                <SaleDetailPage />
              </SuspenseWrapper>
            ),
          },
          // Pricing routes
          {
            path: 'sales/price-lists',
            element: (
              <SuspenseWrapper>
                <PriceListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'sales/price-lists/:id',
            element: (
              <SuspenseWrapper>
                <PriceListDetailPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'sales/store-overrides',
            element: (
              <SuspenseWrapper>
                <StoreOverrideListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'sales/promotions',
            element: (
              <SuspenseWrapper>
                <PromotionListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'sales/promotions/new',
            element: (
              <SuspenseWrapper>
                <PromotionFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'sales/promotions/:id',
            element: (
              <SuspenseWrapper>
                <PromotionFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'sales/price-history',
            element: (
              <SuspenseWrapper>
                <PriceHistoryPage />
              </SuspenseWrapper>
            ),
          },
          // Coupon routes
          {
            path: 'sales/coupons',
            element: (
              <SuspenseWrapper>
                <CouponListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'sales/coupons/new',
            element: (
              <SuspenseWrapper>
                <CouponCreatePage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'sales/coupons/:id',
            element: (
              <SuspenseWrapper>
                <CouponDetailPage />
              </SuspenseWrapper>
            ),
          },
          // Price Label routes
          {
            path: 'sales/price-labels',
            element: (
              <SuspenseWrapper>
                <PriceLabelListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'sales/price-labels/:id',
            element: (
              <SuspenseWrapper>
                <PriceLabelDetailPage />
              </SuspenseWrapper>
            ),
          },
          // Procurement routes
          {
            path: 'purchasing/requests',
            element: (
              <SuspenseWrapper>
                <PurchaseRequestListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'purchasing/requests/new',
            element: (
              <SuspenseWrapper>
                <PurchaseRequestFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'purchasing/requests/:id',
            element: (
              <SuspenseWrapper>
                <PurchaseRequestDetailPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'purchasing/requests/:id/edit',
            element: (
              <SuspenseWrapper>
                <PurchaseRequestFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'purchasing/rfq',
            element: (
              <SuspenseWrapper>
                <RfqListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'purchasing/rfq/new',
            element: (
              <SuspenseWrapper>
                <RfqCreatePage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'purchasing/rfq/:id',
            element: (
              <SuspenseWrapper>
                <RfqDetailPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'purchasing/rfq/:id/compare',
            element: (
              <SuspenseWrapper>
                <QuotationComparisonPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'purchasing/contracts',
            element: (
              <SuspenseWrapper>
                <ContractListPage2 />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'purchasing/contracts/:id',
            element: (
              <SuspenseWrapper>
                <ContractDetailPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'purchasing/orders',
            element: (
              <SuspenseWrapper>
                <PurchaseOrderListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'purchasing/orders/new',
            element: (
              <SuspenseWrapper>
                <PurchaseOrderFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'purchasing/orders/:id',
            element: (
              <SuspenseWrapper>
                <PurchaseOrderDetailPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'purchasing/orders/:id/edit',
            element: (
              <SuspenseWrapper>
                <PurchaseOrderFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'purchasing/receiving',
            element: (
              <SuspenseWrapper>
                <GoodsReceiptListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'purchasing/receiving/new',
            element: (
              <SuspenseWrapper>
                <GoodsReceiptFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'purchasing/receiving/:id',
            element: (
              <SuspenseWrapper>
                <GoodsReceiptDetailPage />
              </SuspenseWrapper>
            ),
          },
          // Counting (Sayım) routes
          {
            path: 'counting',
            element: (
              <SuspenseWrapper>
                <CountListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'counting/new',
            element: (
              <SuspenseWrapper>
                <CountFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'counting/:id',
            element: (
              <SuspenseWrapper>
                <CountDetailPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'counting/:id/edit',
            element: (
              <SuspenseWrapper>
                <CountFormPage />
              </SuspenseWrapper>
            ),
          },
          // Waste (Fire) routes
          {
            path: 'wastage',
            element: (
              <SuspenseWrapper>
                <WasteListPage2 />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'wastage/new',
            element: (
              <SuspenseWrapper>
                <WasteFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'wastage/:id',
            element: (
              <SuspenseWrapper>
                <WasteDetailPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'wastage/:id/edit',
            element: (
              <SuspenseWrapper>
                <WasteFormPage />
              </SuspenseWrapper>
            ),
          },
          // Report routes
          {
            path: 'reports/sales',
            element: (
              <SuspenseWrapper>
                <SalesReportsPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'reports/stock',
            element: (
              <SuspenseWrapper>
                <InventoryReportsPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'reports/purchasing',
            element: (
              <SuspenseWrapper>
                <ProcurementReportsPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'reports/transfer',
            element: (
              <SuspenseWrapper>
                <TransferReportsPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'reports/cards',
            element: (
              <SuspenseWrapper>
                <CardReportsPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'reports/wastage',
            element: (
              <SuspenseWrapper>
                <WasteReportsPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'reports/counting',
            element: (
              <SuspenseWrapper>
                <CountReportsPage />
              </SuspenseWrapper>
            ),
          },
          // Delegation routes
          {
            path: 'system/delegations',
            element: (
              <SuspenseWrapper>
                <DelegationListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'system/delegations/new',
            element: (
              <SuspenseWrapper>
                <DelegationCreatePage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'system/delegations/:id',
            element: (
              <SuspenseWrapper>
                <DelegationDetailPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'system/my-delegations',
            element: (
              <SuspenseWrapper>
                <MyDelegationsPage />
              </SuspenseWrapper>
            ),
          },
          // System routes
          {
            path: 'system/users',
            element: (
              <SuspenseWrapper>
                <UserListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'system/users/new',
            element: (
              <SuspenseWrapper>
                <UserFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'system/users/:id',
            element: (
              <SuspenseWrapper>
                <UserFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'system/roles',
            element: (
              <SuspenseWrapper>
                <RoleListPage2 />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'system/roles/new',
            element: (
              <SuspenseWrapper>
                <RoleFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'system/roles/:id',
            element: (
              <SuspenseWrapper>
                <RoleFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'system/settings',
            element: (
              <SuspenseWrapper>
                <SystemSettingsPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'system/audit-log',
            element: (
              <SuspenseWrapper>
                <AuditLogPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'system/notifications',
            element: (
              <SuspenseWrapper>
                <NotificationsPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'system/background-jobs',
            element: (
              <SuspenseWrapper>
                <BackgroundJobsPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: '404',
            element: (
              <SuspenseWrapper>
                <NotFoundPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: '*',
            element: <Navigate to="/404" replace />,
          },
        ],
      },
    ],
  },
]);
