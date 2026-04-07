namespace ERP.Shared.Constants;

public static class AppConstants
{
    public const string DefaultCurrency = "TRY";
    public const int MaxPageSize = 100;
    public const int DefaultPageSize = 20;
    public const string CorrelationIdHeader = "X-Correlation-Id";
    public const string ApiVersionHeader = "X-Api-Version";

    public static class Roles
    {
        public const string Admin = "Admin";
        public const string Manager = "Manager";
        public const string Cashier = "Cashier";
        public const string WarehouseWorker = "WarehouseWorker";
        public const string Viewer = "Viewer";
    }

    public static class Cache
    {
        public const int DefaultExpirationMinutes = 30;
        public const string ProductPrefix = "product:";
        public const string CategoryPrefix = "category:";
        public const string PricePrefix = "price:";
    }
}
