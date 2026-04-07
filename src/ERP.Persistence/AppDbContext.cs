using ERP.Domain.Catalog.Entities;
using ERP.Domain.Entities;
using ERP.Domain.Features.Counting.Entities;
using ERP.Domain.Features.Finance.Entities;
using ERP.Domain.Features.Integration.Entities;
using ERP.Domain.Features.Pricing.Entities;
using ERP.Domain.Features.Procurement.Entities;
using ERP.Domain.Features.SystemAudit.Entities;
using ERP.Domain.Features.Transfer.Entities;
using ERP.Domain.Features.Waste.Entities;
using ERP.Domain.Identity;
using ERP.Domain.Inventory.Entities;
using ERP.Domain.Sales.Entities;
using ERP.Persistence.Extensions;
using Microsoft.EntityFrameworkCore;

namespace ERP.Persistence;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    // Identity
    public DbSet<User> Users => Set<User>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<Permission> Permissions => Set<Permission>();
    public DbSet<UserRole> UserRoles => Set<UserRole>();
    public DbSet<RolePermission> RolePermissions => Set<RolePermission>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<UserStoreScope> UserStoreScopes => Set<UserStoreScope>();
    public DbSet<UserWarehouseScope> UserWarehouseScopes => Set<UserWarehouseScope>();
    public DbSet<UserDelegation> UserDelegations => Set<UserDelegation>();
    public DbSet<UserDelegationRole> UserDelegationRoles => Set<UserDelegationRole>();

    // Customer
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<CustomerAddress> CustomerAddresses => Set<CustomerAddress>();
    public DbSet<CardCategory> CardCategories => Set<CardCategory>();
    public DbSet<CustomerCard> CustomerCards => Set<CustomerCard>();
    public DbSet<CardTransaction> CardTransactions => Set<CardTransaction>();
    public DbSet<LoyaltyPoint> LoyaltyPoints => Set<LoyaltyPoint>();

    // Supplier
    public DbSet<Supplier> Suppliers => Set<Supplier>();
    public DbSet<SupplierContact> SupplierContacts => Set<SupplierContact>();
    public DbSet<SupplierAddress> SupplierAddresses => Set<SupplierAddress>();
    public DbSet<SupplierPaymentTerm> SupplierPaymentTerms => Set<SupplierPaymentTerm>();
    public DbSet<SupplierPerformanceScore> SupplierPerformanceScores => Set<SupplierPerformanceScore>();
    public DbSet<SupplierPerformanceLog> SupplierPerformanceLogs => Set<SupplierPerformanceLog>();

    // Warehouse
    public DbSet<Warehouse> Warehouses => Set<Warehouse>();
    public DbSet<WarehouseZone> WarehouseZones => Set<WarehouseZone>();
    public DbSet<WarehouseLocation> WarehouseLocations => Set<WarehouseLocation>();

    // Store
    public DbSet<Store> Stores => Set<Store>();
    public DbSet<StoreCashRegister> StoreCashRegisters => Set<StoreCashRegister>();
    public DbSet<StoreSection> StoreSections => Set<StoreSection>();
    public DbSet<OkcDevice> OkcDevices => Set<OkcDevice>();
    public DbSet<ZReport> ZReports => Set<ZReport>();

    // Catalog
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Brand> Brands => Set<Brand>();
    public DbSet<ProductUnit> ProductUnits => Set<ProductUnit>();
    public DbSet<ProductTaxProfile> ProductTaxProfiles => Set<ProductTaxProfile>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductBarcode> ProductBarcodes => Set<ProductBarcode>();
    public DbSet<ProductUnitConversion> ProductUnitConversions => Set<ProductUnitConversion>();
    public DbSet<ProductStockPolicy> ProductStockPolicies => Set<ProductStockPolicy>();
    public DbSet<ProductSupplier> ProductSuppliers => Set<ProductSupplier>();
    public DbSet<ProductVariantAttribute> ProductVariantAttributes => Set<ProductVariantAttribute>();
    public DbSet<ProductVariantAttributeValue> ProductVariantAttributeValues => Set<ProductVariantAttributeValue>();
    public DbSet<ProductVariant> ProductVariants => Set<ProductVariant>();
    public DbSet<ProductVariantValue> ProductVariantValues => Set<ProductVariantValue>();
    public DbSet<ProductVariantBarcode> ProductVariantBarcodes => Set<ProductVariantBarcode>();
    public DbSet<ProductBundle> ProductBundles => Set<ProductBundle>();
    public DbSet<ProductBundleLine> ProductBundleLines => Set<ProductBundleLine>();
    public DbSet<ProductStorageRule> ProductStorageRules => Set<ProductStorageRule>();
    public DbSet<ProductTag> ProductTags => Set<ProductTag>();
    public DbSet<ProductTagMapping> ProductTagMappings => Set<ProductTagMapping>();
    public DbSet<ProductImage> ProductImages => Set<ProductImage>();

    // Inventory
    public DbSet<InventoryMovement> InventoryMovements => Set<InventoryMovement>();
    public DbSet<InventoryMovementLine> InventoryMovementLines => Set<InventoryMovementLine>();
    public DbSet<InventoryBalance> InventoryBalances => Set<InventoryBalance>();
    public DbSet<InventoryCostHistory> InventoryCostHistories => Set<InventoryCostHistory>();
    public DbSet<InventoryFIFOLayer> InventoryFIFOLayers => Set<InventoryFIFOLayer>();
    public DbSet<InventoryLot> InventoryLots => Set<InventoryLot>();
    public DbSet<InventoryReservation> InventoryReservations => Set<InventoryReservation>();
    public DbSet<InventorySnapshot> InventorySnapshots => Set<InventorySnapshot>();
    public DbSet<InventoryTransit> InventoryTransits => Set<InventoryTransit>();
    public DbSet<InternalTransfer> InternalTransfers => Set<InternalTransfer>();
    public DbSet<InternalTransferLine> InternalTransferLines => Set<InternalTransferLine>();
    public DbSet<StockAlert> StockAlerts => Set<StockAlert>();
    public DbSet<ReorderSuggestion> ReorderSuggestions => Set<ReorderSuggestion>();
    public DbSet<ConsignmentStock> ConsignmentStocks => Set<ConsignmentStock>();
    public DbSet<ConsignmentStockMovement> ConsignmentStockMovements => Set<ConsignmentStockMovement>();

    // Procurement
    public DbSet<PurchaseRequest> PurchaseRequests => Set<PurchaseRequest>();
    public DbSet<PurchaseRequestLine> PurchaseRequestLines => Set<PurchaseRequestLine>();
    public DbSet<RequestForQuotation> RequestForQuotations => Set<RequestForQuotation>();
    public DbSet<RfqLine> RfqLines => Set<RfqLine>();
    public DbSet<RfqSupplier> RfqSuppliers => Set<RfqSupplier>();
    public DbSet<QuotationResponse> QuotationResponses => Set<QuotationResponse>();
    public DbSet<QuotationResponseLine> QuotationResponseLines => Set<QuotationResponseLine>();
    public DbSet<QuotationEvaluation> QuotationEvaluations => Set<QuotationEvaluation>();
    public DbSet<QuotationEvaluationLine> QuotationEvaluationLines => Set<QuotationEvaluationLine>();
    public DbSet<PurchaseContract> PurchaseContracts => Set<PurchaseContract>();
    public DbSet<PurchaseContractLine> PurchaseContractLines => Set<PurchaseContractLine>();
    public DbSet<PurchaseOrder> PurchaseOrders => Set<PurchaseOrder>();
    public DbSet<PurchaseOrderLine> PurchaseOrderLines => Set<PurchaseOrderLine>();
    public DbSet<GoodsReceipt> GoodsReceipts => Set<GoodsReceipt>();
    public DbSet<GoodsReceiptLine> GoodsReceiptLines => Set<GoodsReceiptLine>();
    public DbSet<SupplierInvoiceReference> SupplierInvoiceReferences => Set<SupplierInvoiceReference>();

    // Transfer
    public DbSet<StoreRequisition> StoreRequisitions => Set<StoreRequisition>();
    public DbSet<StoreRequisitionLine> StoreRequisitionLines => Set<StoreRequisitionLine>();
    public DbSet<TransferOrder> TransferOrders => Set<TransferOrder>();
    public DbSet<TransferOrderLine> TransferOrderLines => Set<TransferOrderLine>();
    public DbSet<TransferShipment> TransferShipments => Set<TransferShipment>();
    public DbSet<TransferShipmentLine> TransferShipmentLines => Set<TransferShipmentLine>();
    public DbSet<Waybill> Waybills => Set<Waybill>();
    public DbSet<WaybillLine> WaybillLines => Set<WaybillLine>();
    public DbSet<TransferReceipt> TransferReceipts => Set<TransferReceipt>();
    public DbSet<TransferReceiptLine> TransferReceiptLines => Set<TransferReceiptLine>();
    public DbSet<TransferDiscrepancy> TransferDiscrepancies => Set<TransferDiscrepancy>();
    public DbSet<TransferDiscrepancyLine> TransferDiscrepancyLines => Set<TransferDiscrepancyLine>();
    public DbSet<TransferDiscrepancyAction> TransferDiscrepancyActions => Set<TransferDiscrepancyAction>();
    public DbSet<RequisitionTemplate> RequisitionTemplates => Set<RequisitionTemplate>();
    public DbSet<RequisitionTemplateLine> RequisitionTemplateLines => Set<RequisitionTemplateLine>();
    public DbSet<DeliverySchedule> DeliverySchedules => Set<DeliverySchedule>();
    public DbSet<DeliveryScheduleException> DeliveryScheduleExceptions => Set<DeliveryScheduleException>();
    public DbSet<TransferSuggestion> TransferSuggestions => Set<TransferSuggestion>();

    // Sales
    public DbSet<CashSession> CashSessions => Set<CashSession>();
    public DbSet<Sale> Sales => Set<Sale>();
    public DbSet<SaleItem> SaleItems => Set<SaleItem>();
    public DbSet<SaleItemBundleDetail> SaleItemBundleDetails => Set<SaleItemBundleDetail>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<PaymentTransaction> PaymentTransactions => Set<PaymentTransaction>();
    public DbSet<FiscalReceipt> FiscalReceipts => Set<FiscalReceipt>();
    public DbSet<FiscalZReport> FiscalZReports => Set<FiscalZReport>();
    public DbSet<SaleReturn> SaleReturns => Set<SaleReturn>();
    public DbSet<SaleReturnItem> SaleReturnItems => Set<SaleReturnItem>();

    // Pricing
    public DbSet<PriceList> PriceLists => Set<PriceList>();
    public DbSet<PriceListItem> PriceListItems => Set<PriceListItem>();
    public DbSet<StorePriceOverride> StorePriceOverrides => Set<StorePriceOverride>();
    public DbSet<Promotion> Promotions => Set<Promotion>();
    public DbSet<PromotionRule> PromotionRules => Set<PromotionRule>();
    public DbSet<PriceHistory> PriceHistories => Set<PriceHistory>();
    public DbSet<Coupon> Coupons => Set<Coupon>();
    public DbSet<CouponUsage> CouponUsages => Set<CouponUsage>();
    public DbSet<PriceLabelBatch> PriceLabelBatches => Set<PriceLabelBatch>();
    public DbSet<PriceLabelItem> PriceLabelItems => Set<PriceLabelItem>();

    // Counting
    public DbSet<StockCount> StockCounts => Set<StockCount>();
    public DbSet<StockCountItem> StockCountItems => Set<StockCountItem>();

    // Waste
    public DbSet<WasteRecord> WasteRecords => Set<WasteRecord>();
    public DbSet<WasteRecordItem> WasteRecordItems => Set<WasteRecordItem>();

    // Finance
    public DbSet<CurrentAccount> CurrentAccounts => Set<CurrentAccount>();
    public DbSet<CurrentAccountTransaction> CurrentAccountTransactions => Set<CurrentAccountTransaction>();
    public DbSet<BankAccount> BankAccounts => Set<BankAccount>();
    public DbSet<BankTransaction> BankTransactions => Set<BankTransaction>();
    public DbSet<CashTransaction> CashTransactions => Set<CashTransaction>();

    // Integration
    public DbSet<OutboxMessage> OutboxMessages => Set<OutboxMessage>();
    public DbSet<Webhook> Webhooks => Set<Webhook>();
    public DbSet<WebhookDelivery> WebhookDeliveries => Set<WebhookDelivery>();
    public DbSet<IntegrationLog> IntegrationLogs => Set<IntegrationLog>();

    // System Audit
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<SystemSetting> SystemSettings => Set<SystemSetting>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<BackgroundJobInfo> BackgroundJobs => Set<BackgroundJobInfo>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Apply all IEntityTypeConfiguration from Persistence assembly
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);

        // Global soft delete filter
        modelBuilder.ApplySoftDeleteFilter();

        // xmin concurrency token for all BaseEntity derivatives
        modelBuilder.ApplyXminConcurrency();
    }
}
