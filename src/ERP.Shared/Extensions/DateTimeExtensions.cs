namespace ERP.Shared.Extensions;

public static class DateTimeExtensions
{
    private static readonly TimeZoneInfo TurkeyTz = TimeZoneInfo.FindSystemTimeZoneById("Europe/Istanbul");

    public static DateTime ToTurkeyTime(this DateTime utcDateTime)
        => TimeZoneInfo.ConvertTimeFromUtc(utcDateTime, TurkeyTz);

    public static DateTime StartOfDay(this DateTime date)
        => date.Date;

    public static DateTime EndOfDay(this DateTime date)
        => date.Date.AddDays(1).AddTicks(-1);

    public static bool IsExpired(this DateTime? expirationDate)
        => expirationDate.HasValue && expirationDate.Value < DateTime.UtcNow;
}
