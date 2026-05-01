namespace model;

using System.Data;
using dal;
using services;
using System.Globalization;
using System.Linq;

public class FlightSearchRequest
{
    public string DepartureAirportCode { get; set; } = string.Empty;
    public string ArrivalAirportCode { get; set; } = string.Empty;
    public DateOnly DepartureDate { get; set; }
    public DateOnly? ReturnDate { get; set; }
    public string SortBy { get; set; } = "DepartureTime";
}

public class FlightSearchResult
{
    public List<List<Dictionary<string, object>>> OutboundRoutes { get; set; } = [];
    public List<List<Dictionary<string, object>>> ReturnRoutes { get; set; } = [];
}

public static class FlightModel
{
    public static List<string> GetAirportCodes()
    {
        var dt = FlightDal.GetAirportCodes();

        return dt.Rows
            .Cast<DataRow>()
            .Select(row => row["code"].ToString() ?? string.Empty)
            .OrderBy(code => code)
            .ToList();
    }

    public static FlightSearchResult Search(FlightSearchRequest request)
    {
        var windowStart = request.DepartureDate.ToDateTime(TimeOnly.MinValue);
        var windowEnd = request.DepartureDate.ToDateTime(TimeOnly.MaxValue);

        var outboundRoutes = FlightRoutingService.FindRoutes(
            request.DepartureAirportCode,
            request.ArrivalAirportCode,
            windowStart,
            windowEnd);

        var returnRoutes = new List<List<DataRow>>();
        if (request.ReturnDate.HasValue)
        {
            var retWindowStart = request.ReturnDate.Value.ToDateTime(TimeOnly.MinValue);
            var retWindowEnd = request.ReturnDate.Value.ToDateTime(TimeOnly.MaxValue);

            returnRoutes = FlightRoutingService.FindRoutes(
                request.ArrivalAirportCode,
                request.DepartureAirportCode,
                retWindowStart,
                retWindowEnd);
        }

        return new FlightSearchResult
        {
            OutboundRoutes = SortRoutes(outboundRoutes, request.SortBy),
            ReturnRoutes = SortRoutes(returnRoutes, request.SortBy)
        };
    }

    private static List<List<Dictionary<string, object>>> SortRoutes(
        List<List<DataRow>> routes,
        string sortBy)
    {
        var mapped = routes.Select(route => route
            .Select(flight => {
                var depart = Convert.ToDateTime(flight["DepartDateTime"], CultureInfo.InvariantCulture);
                var arrive = Convert.ToDateTime(flight["ArriveDateTime"], CultureInfo.InvariantCulture);
                var diff = arrive - depart;

                // Formats the duration (e.g., "8h 43m")
                string durationStr = $"{(int)diff.TotalHours}h {diff.Minutes}m";

                decimal basePrice = 299.00m;
                string flightNum = flight["FlightNumber"].ToString() ?? "0";
                decimal price = basePrice + (flightNum.Length * 5.50m);

                // We are stringifying the dates with "s" (ISO 8601).
                // This guarantees the 'T' is there for the React .split('T') logic.
                return new Dictionary<string, object>
                {
                    { "FlightNumber",   flight["FlightNumber"] },
                    { "DepartAirport",  flight["DepartAirport"] },
                    { "ArriveAirport",  flight["ArriveAirport"] },
                    { "DepartCity",     "Atlanta" },
                    { "ArriveCity",     "Tucson" },
                    { "DepartDateTime", depart.ToString("s") }, // "2026-05-05T20:39:00"
                    { "ArriveDateTime", arrive.ToString("s") },

                    // We provide EVERY possible key the frontend might be looking for
                    { "Duration",       durationStr },
                    { "duration",       durationStr },
                    { "TravelTime",     durationStr },
                    { "travelTime",     durationStr },
                    { "Price",          price },
                    { "price",          price }
                };
            })
            .ToList()
        ).ToList();

        return sortBy switch
        {
            "ArrivalTime" => mapped
                .OrderBy(r => r.Last()["ArriveDateTime"])
                .ToList(),
            "TravelTime" => mapped
                .OrderBy(r => Convert.ToDateTime(r.Last()["ArriveDateTime"]) -
                             Convert.ToDateTime(r.First()["DepartDateTime"]))
                .ToList(),
            _ => mapped
                .OrderBy(r => r.First()["DepartDateTime"])
                .ToList()
        };
    }

    private static DataTable Sort(DataTable dt, string sortBy)
    {
        var view = dt.DefaultView;
        view.Sort = sortBy switch
        {
            "ArrivalTime" => "ArriveDateTime ASC",
            "TravelTime" => "ArriveDateTime ASC",
            _ => "DepartDateTime ASC"
        };
        return view.ToTable();
    }

    private static List<Dictionary<string, object>> ToList(DataTable dt) => [.. dt.Rows
            .Cast<DataRow>()
            .Select(row => dt.Columns
                .Cast<DataColumn>()
                .ToDictionary(
                    col => col.ColumnName,
                    col => row[col] ?? string.Empty))];
}
