namespace model;
using System.Data;
using dal;

public class ReservationRequest {
    public List<FlightLeg> OutboundLegs { get; set; } = new();
    public List<FlightLeg>? ReturnLegs { get; set; }
}

public class FlightLeg {
    public string FlightNumber { get; set; } = "";
    public string DepartAirport { get; set; } = "";
    public string ArriveAirport { get; set; } = "";
    public DateTime DepartDateTime { get; set; }
    public DateTime ArriveDateTime { get; set; }
}

public static class ReservationModel {
    public static string Create(ReservationRequest req) {
        var dt = new DataTable();
        dt.Columns.Add("FlightNumber"); dt.Columns.Add("DepartAirport");
        dt.Columns.Add("ArriveAirport"); dt.Columns.Add("DepartDateTime", typeof(DateTime));
        dt.Columns.Add("ArriveDateTime", typeof(DateTime)); dt.Columns.Add("LegDirection");
        dt.Columns.Add("LegOrder", typeof(int));

        for (int i = 0; i < req.OutboundLegs.Count; i++) {
            var l = req.OutboundLegs[i];
            dt.Rows.Add(l.FlightNumber, l.DepartAirport, l.ArriveAirport, l.DepartDateTime, l.ArriveDateTime, "outbound", i + 1);
        }
        return ReservationDal.Create(dt, req.ReturnLegs?.Count > 0 ? "round_trip" : "one_way");
    }

    public static object? GetByConfirmationCode(string code) => ReservationDal.GetByConfirmationCode(code);
}
