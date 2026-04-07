using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ERP.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddDelegationSupplierPerfTemplateScheduleCouponLabel : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<List<int>>(
                name: "ApplicableDaysOfWeek",
                table: "promotions",
                type: "jsonb",
                nullable: true);

            migrationBuilder.AddColumn<TimeOnly>(
                name: "EndTime",
                table: "promotions",
                type: "time without time zone",
                nullable: true);

            migrationBuilder.AddColumn<TimeOnly>(
                name: "StartTime",
                table: "promotions",
                type: "time without time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TargetAudience",
                table: "promotions",
                type: "character varying(30)",
                maxLength: 30,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<Guid>(
                name: "TargetCardCategoryId",
                table: "promotions",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "TargetMinLoyaltyPoints",
                table: "promotions",
                type: "numeric(18,4)",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "TargetMinPurchaseHistory",
                table: "promotions",
                type: "numeric(18,4)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "TimeRestrictionEnabled",
                table: "promotions",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<decimal>(
                name: "Quantity",
                table: "product_barcodes",
                type: "numeric(18,4)",
                precision: 18,
                scale: 4,
                nullable: false,
                defaultValue: 1m);

            migrationBuilder.CreateTable(
                name: "coupons",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    Description = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    CouponType = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    DiscountValue = table.Column<decimal>(type: "numeric(18,4)", nullable: false),
                    MaxDiscountAmount = table.Column<decimal>(type: "numeric(18,4)", nullable: true),
                    MinCartTotal = table.Column<decimal>(type: "numeric(18,4)", nullable: true),
                    ApplicableProductIds = table.Column<List<Guid>>(type: "jsonb", nullable: true),
                    ApplicableCategoryIds = table.Column<List<Guid>>(type: "jsonb", nullable: true),
                    ApplicableStoreIds = table.Column<List<Guid>>(type: "jsonb", nullable: true),
                    UsageType = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    MaxUsageCount = table.Column<int>(type: "integer", nullable: true),
                    MaxUsagePerCustomer = table.Column<int>(type: "integer", nullable: true),
                    CurrentUsageCount = table.Column<int>(type: "integer", nullable: false, defaultValue: 0),
                    StartDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    EndDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    IsActive = table.Column<bool>(type: "boolean", nullable: false, defaultValue: true),
                    IsDeleted = table.Column<bool>(type: "boolean", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    DeletedBy = table.Column<string>(type: "text", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CreatedBy = table.Column<string>(type: "text", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    UpdatedBy = table.Column<string>(type: "text", nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_coupons", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "delivery_schedules",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    StoreId = table.Column<Guid>(type: "uuid", nullable: false),
                    WarehouseId = table.Column<Guid>(type: "uuid", nullable: false),
                    DayOfWeek = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    CutoffTime = table.Column<TimeOnly>(type: "time", nullable: false),
                    DeliveryTime = table.Column<TimeOnly>(type: "time", nullable: false),
                    IsActive = table.Column<bool>(type: "boolean", nullable: false),
                    Notes = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CreatedBy = table.Column<string>(type: "text", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    UpdatedBy = table.Column<string>(type: "text", nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_delivery_schedules", x => x.Id);
                    table.ForeignKey(
                        name: "FK_delivery_schedules_stores_StoreId",
                        column: x => x.StoreId,
                        principalTable: "stores",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_delivery_schedules_warehouses_WarehouseId",
                        column: x => x.WarehouseId,
                        principalTable: "warehouses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "price_label_batches",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    BatchNumber = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    StoreId = table.Column<Guid>(type: "uuid", nullable: false),
                    Status = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    TotalLabels = table.Column<int>(type: "integer", nullable: false, defaultValue: 0),
                    PrintedLabels = table.Column<int>(type: "integer", nullable: false, defaultValue: 0),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CreatedBy = table.Column<string>(type: "text", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    UpdatedBy = table.Column<string>(type: "text", nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_price_label_batches", x => x.Id);
                    table.ForeignKey(
                        name: "FK_price_label_batches_stores_StoreId",
                        column: x => x.StoreId,
                        principalTable: "stores",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "requisition_templates",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    StoreId = table.Column<Guid>(type: "uuid", nullable: false),
                    Description = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    IsActive = table.Column<bool>(type: "boolean", nullable: false),
                    UsageCount = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CreatedBy = table.Column<string>(type: "text", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    UpdatedBy = table.Column<string>(type: "text", nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_requisition_templates", x => x.Id);
                    table.ForeignKey(
                        name: "FK_requisition_templates_stores_StoreId",
                        column: x => x.StoreId,
                        principalTable: "stores",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "supplier_performance_logs",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    SupplierId = table.Column<Guid>(type: "uuid", nullable: false),
                    EventType = table.Column<int>(type: "integer", nullable: false),
                    ReferenceDocumentType = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    ReferenceDocumentId = table.Column<Guid>(type: "uuid", nullable: true),
                    Notes = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_supplier_performance_logs", x => x.Id);
                    table.ForeignKey(
                        name: "FK_supplier_performance_logs_suppliers_SupplierId",
                        column: x => x.SupplierId,
                        principalTable: "suppliers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "supplier_performance_scores",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    SupplierId = table.Column<Guid>(type: "uuid", nullable: false),
                    Period = table.Column<string>(type: "character varying(7)", maxLength: 7, nullable: false),
                    DeliveryOnTimeRate = table.Column<decimal>(type: "numeric(5,2)", nullable: false),
                    QuantityAccuracyRate = table.Column<decimal>(type: "numeric(5,2)", nullable: false),
                    QualityScore = table.Column<decimal>(type: "numeric(3,1)", nullable: false),
                    PriceCompetitivenessScore = table.Column<decimal>(type: "numeric(3,1)", nullable: false),
                    OverallScore = table.Column<decimal>(type: "numeric(5,2)", nullable: false),
                    EvaluatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    EvaluatedBy = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CreatedBy = table.Column<string>(type: "text", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    UpdatedBy = table.Column<string>(type: "text", nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_supplier_performance_scores", x => x.Id);
                    table.ForeignKey(
                        name: "FK_supplier_performance_scores_suppliers_SupplierId",
                        column: x => x.SupplierId,
                        principalTable: "suppliers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "transfer_suggestions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    SourceLocationType = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    SourceLocationId = table.Column<Guid>(type: "uuid", nullable: false),
                    DestLocationType = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    DestLocationId = table.Column<Guid>(type: "uuid", nullable: false),
                    ProductId = table.Column<Guid>(type: "uuid", nullable: false),
                    ProductVariantId = table.Column<Guid>(type: "uuid", nullable: true),
                    SuggestedQuantity = table.Column<decimal>(type: "numeric(18,4)", nullable: false),
                    SourceCurrentStock = table.Column<decimal>(type: "numeric(18,4)", nullable: false),
                    DestCurrentStock = table.Column<decimal>(type: "numeric(18,4)", nullable: false),
                    Status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    ProcessedBy = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    ProcessedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CreatedBy = table.Column<string>(type: "text", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    UpdatedBy = table.Column<string>(type: "text", nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_transfer_suggestions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_transfer_suggestions_product_variants_ProductVariantId",
                        column: x => x.ProductVariantId,
                        principalTable: "product_variants",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_transfer_suggestions_products_ProductId",
                        column: x => x.ProductId,
                        principalTable: "products",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "user_delegations",
                schema: "identity",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    DelegatorUserId = table.Column<Guid>(type: "uuid", nullable: false),
                    DelegateUserId = table.Column<Guid>(type: "uuid", nullable: false),
                    StartDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    EndDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Reason = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    Status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    RevokedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    RevokedBy = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CreatedBy = table.Column<string>(type: "text", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    UpdatedBy = table.Column<string>(type: "text", nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_user_delegations", x => x.Id);
                    table.CheckConstraint("ck_user_delegations_no_self_delegation", "\"delegator_user_id\" != \"delegate_user_id\"");
                    table.ForeignKey(
                        name: "FK_user_delegations_users_DelegateUserId",
                        column: x => x.DelegateUserId,
                        principalSchema: "identity",
                        principalTable: "users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_user_delegations_users_DelegatorUserId",
                        column: x => x.DelegatorUserId,
                        principalSchema: "identity",
                        principalTable: "users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "coupon_usages",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    CouponId = table.Column<Guid>(type: "uuid", nullable: false),
                    SaleId = table.Column<Guid>(type: "uuid", nullable: false),
                    CustomerId = table.Column<Guid>(type: "uuid", nullable: true),
                    StoreId = table.Column<Guid>(type: "uuid", nullable: false),
                    DiscountApplied = table.Column<decimal>(type: "numeric(18,4)", nullable: false),
                    UsedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CreatedBy = table.Column<string>(type: "text", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    UpdatedBy = table.Column<string>(type: "text", nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_coupon_usages", x => x.Id);
                    table.ForeignKey(
                        name: "FK_coupon_usages_coupons_CouponId",
                        column: x => x.CouponId,
                        principalTable: "coupons",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "delivery_schedule_exceptions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    DeliveryScheduleId = table.Column<Guid>(type: "uuid", nullable: false),
                    ExceptionDate = table.Column<DateOnly>(type: "date", nullable: false),
                    ExceptionType = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    NewDeliveryDate = table.Column<DateOnly>(type: "date", nullable: true),
                    Reason = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CreatedBy = table.Column<string>(type: "text", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    UpdatedBy = table.Column<string>(type: "text", nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_delivery_schedule_exceptions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_delivery_schedule_exceptions_delivery_schedules_DeliverySch~",
                        column: x => x.DeliveryScheduleId,
                        principalTable: "delivery_schedules",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "price_label_items",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    PriceLabelBatchId = table.Column<Guid>(type: "uuid", nullable: false),
                    ProductId = table.Column<Guid>(type: "uuid", nullable: false),
                    ProductVariantId = table.Column<Guid>(type: "uuid", nullable: true),
                    OldPrice = table.Column<decimal>(type: "numeric(18,4)", nullable: true),
                    NewPrice = table.Column<decimal>(type: "numeric(18,4)", nullable: false),
                    LabelSize = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    IsPrinted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    PrintedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CreatedBy = table.Column<string>(type: "text", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    UpdatedBy = table.Column<string>(type: "text", nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_price_label_items", x => x.Id);
                    table.ForeignKey(
                        name: "FK_price_label_items_price_label_batches_PriceLabelBatchId",
                        column: x => x.PriceLabelBatchId,
                        principalTable: "price_label_batches",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_price_label_items_products_ProductId",
                        column: x => x.ProductId,
                        principalTable: "products",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "requisition_template_lines",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    RequisitionTemplateId = table.Column<Guid>(type: "uuid", nullable: false),
                    ProductId = table.Column<Guid>(type: "uuid", nullable: false),
                    ProductVariantId = table.Column<Guid>(type: "uuid", nullable: true),
                    UnitId = table.Column<Guid>(type: "uuid", nullable: false),
                    DefaultQuantity = table.Column<decimal>(type: "numeric(18,4)", nullable: false),
                    SortOrder = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CreatedBy = table.Column<string>(type: "text", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    UpdatedBy = table.Column<string>(type: "text", nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_requisition_template_lines", x => x.Id);
                    table.ForeignKey(
                        name: "FK_requisition_template_lines_product_units_UnitId",
                        column: x => x.UnitId,
                        principalTable: "product_units",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_requisition_template_lines_product_variants_ProductVariantId",
                        column: x => x.ProductVariantId,
                        principalTable: "product_variants",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_requisition_template_lines_products_ProductId",
                        column: x => x.ProductId,
                        principalTable: "products",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_requisition_template_lines_requisition_templates_Requisitio~",
                        column: x => x.RequisitionTemplateId,
                        principalTable: "requisition_templates",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "user_delegation_roles",
                schema: "identity",
                columns: table => new
                {
                    UserDelegationId = table.Column<Guid>(type: "uuid", nullable: false),
                    RoleId = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_user_delegation_roles", x => new { x.UserDelegationId, x.RoleId });
                    table.ForeignKey(
                        name: "FK_user_delegation_roles_roles_RoleId",
                        column: x => x.RoleId,
                        principalSchema: "identity",
                        principalTable: "roles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_user_delegation_roles_user_delegations_UserDelegationId",
                        column: x => x.UserDelegationId,
                        principalSchema: "identity",
                        principalTable: "user_delegations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_purchase_order_lines_ProductId",
                table: "purchase_order_lines",
                column: "ProductId");

            migrationBuilder.CreateIndex(
                name: "IX_purchase_order_lines_UnitId",
                table: "purchase_order_lines",
                column: "UnitId");

            migrationBuilder.CreateIndex(
                name: "IX_coupon_usages_CouponId",
                table: "coupon_usages",
                column: "CouponId");

            migrationBuilder.CreateIndex(
                name: "IX_coupon_usages_CustomerId",
                table: "coupon_usages",
                column: "CustomerId");

            migrationBuilder.CreateIndex(
                name: "IX_coupon_usages_SaleId",
                table: "coupon_usages",
                column: "SaleId");

            migrationBuilder.CreateIndex(
                name: "IX_coupons_Code",
                table: "coupons",
                column: "Code",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_coupons_IsActive",
                table: "coupons",
                column: "IsActive");

            migrationBuilder.CreateIndex(
                name: "IX_coupons_StartDate_EndDate",
                table: "coupons",
                columns: new[] { "StartDate", "EndDate" });

            migrationBuilder.CreateIndex(
                name: "IX_delivery_schedule_exceptions_DeliveryScheduleId",
                table: "delivery_schedule_exceptions",
                column: "DeliveryScheduleId");

            migrationBuilder.CreateIndex(
                name: "IX_delivery_schedules_StoreId_WarehouseId_DayOfWeek",
                table: "delivery_schedules",
                columns: new[] { "StoreId", "WarehouseId", "DayOfWeek" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_delivery_schedules_WarehouseId",
                table: "delivery_schedules",
                column: "WarehouseId");

            migrationBuilder.CreateIndex(
                name: "IX_price_label_batches_BatchNumber",
                table: "price_label_batches",
                column: "BatchNumber",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_price_label_batches_Status",
                table: "price_label_batches",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_price_label_batches_StoreId",
                table: "price_label_batches",
                column: "StoreId");

            migrationBuilder.CreateIndex(
                name: "IX_price_label_items_PriceLabelBatchId",
                table: "price_label_items",
                column: "PriceLabelBatchId");

            migrationBuilder.CreateIndex(
                name: "IX_price_label_items_ProductId",
                table: "price_label_items",
                column: "ProductId");

            migrationBuilder.CreateIndex(
                name: "IX_requisition_template_lines_ProductId",
                table: "requisition_template_lines",
                column: "ProductId");

            migrationBuilder.CreateIndex(
                name: "IX_requisition_template_lines_ProductVariantId",
                table: "requisition_template_lines",
                column: "ProductVariantId");

            migrationBuilder.CreateIndex(
                name: "IX_requisition_template_lines_RequisitionTemplateId",
                table: "requisition_template_lines",
                column: "RequisitionTemplateId");

            migrationBuilder.CreateIndex(
                name: "IX_requisition_template_lines_UnitId",
                table: "requisition_template_lines",
                column: "UnitId");

            migrationBuilder.CreateIndex(
                name: "IX_requisition_templates_StoreId_Name",
                table: "requisition_templates",
                columns: new[] { "StoreId", "Name" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_supplier_performance_logs_SupplierId_CreatedAt",
                table: "supplier_performance_logs",
                columns: new[] { "SupplierId", "CreatedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_supplier_performance_scores_SupplierId_Period",
                table: "supplier_performance_scores",
                columns: new[] { "SupplierId", "Period" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_transfer_suggestions_DestLocationId",
                table: "transfer_suggestions",
                column: "DestLocationId");

            migrationBuilder.CreateIndex(
                name: "IX_transfer_suggestions_ProductId",
                table: "transfer_suggestions",
                column: "ProductId");

            migrationBuilder.CreateIndex(
                name: "IX_transfer_suggestions_ProductVariantId",
                table: "transfer_suggestions",
                column: "ProductVariantId");

            migrationBuilder.CreateIndex(
                name: "IX_transfer_suggestions_Status",
                table: "transfer_suggestions",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_user_delegation_roles_RoleId",
                schema: "identity",
                table: "user_delegation_roles",
                column: "RoleId");

            migrationBuilder.CreateIndex(
                name: "IX_user_delegations_DelegateUserId_Status",
                schema: "identity",
                table: "user_delegations",
                columns: new[] { "DelegateUserId", "Status" });

            migrationBuilder.CreateIndex(
                name: "IX_user_delegations_DelegatorUserId",
                schema: "identity",
                table: "user_delegations",
                column: "DelegatorUserId");

            migrationBuilder.AddForeignKey(
                name: "FK_inventory_movement_lines_products_ProductId",
                table: "inventory_movement_lines",
                column: "ProductId",
                principalTable: "products",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_purchase_order_lines_product_units_UnitId",
                table: "purchase_order_lines",
                column: "UnitId",
                principalTable: "product_units",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_purchase_order_lines_products_ProductId",
                table: "purchase_order_lines",
                column: "ProductId",
                principalTable: "products",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_inventory_movement_lines_products_ProductId",
                table: "inventory_movement_lines");

            migrationBuilder.DropForeignKey(
                name: "FK_purchase_order_lines_product_units_UnitId",
                table: "purchase_order_lines");

            migrationBuilder.DropForeignKey(
                name: "FK_purchase_order_lines_products_ProductId",
                table: "purchase_order_lines");

            migrationBuilder.DropTable(
                name: "coupon_usages");

            migrationBuilder.DropTable(
                name: "delivery_schedule_exceptions");

            migrationBuilder.DropTable(
                name: "price_label_items");

            migrationBuilder.DropTable(
                name: "requisition_template_lines");

            migrationBuilder.DropTable(
                name: "supplier_performance_logs");

            migrationBuilder.DropTable(
                name: "supplier_performance_scores");

            migrationBuilder.DropTable(
                name: "transfer_suggestions");

            migrationBuilder.DropTable(
                name: "user_delegation_roles",
                schema: "identity");

            migrationBuilder.DropTable(
                name: "coupons");

            migrationBuilder.DropTable(
                name: "delivery_schedules");

            migrationBuilder.DropTable(
                name: "price_label_batches");

            migrationBuilder.DropTable(
                name: "requisition_templates");

            migrationBuilder.DropTable(
                name: "user_delegations",
                schema: "identity");

            migrationBuilder.DropIndex(
                name: "IX_purchase_order_lines_ProductId",
                table: "purchase_order_lines");

            migrationBuilder.DropIndex(
                name: "IX_purchase_order_lines_UnitId",
                table: "purchase_order_lines");

            migrationBuilder.DropColumn(
                name: "ApplicableDaysOfWeek",
                table: "promotions");

            migrationBuilder.DropColumn(
                name: "EndTime",
                table: "promotions");

            migrationBuilder.DropColumn(
                name: "StartTime",
                table: "promotions");

            migrationBuilder.DropColumn(
                name: "TargetAudience",
                table: "promotions");

            migrationBuilder.DropColumn(
                name: "TargetCardCategoryId",
                table: "promotions");

            migrationBuilder.DropColumn(
                name: "TargetMinLoyaltyPoints",
                table: "promotions");

            migrationBuilder.DropColumn(
                name: "TargetMinPurchaseHistory",
                table: "promotions");

            migrationBuilder.DropColumn(
                name: "TimeRestrictionEnabled",
                table: "promotions");

            migrationBuilder.DropColumn(
                name: "Quantity",
                table: "product_barcodes");
        }
    }
}
