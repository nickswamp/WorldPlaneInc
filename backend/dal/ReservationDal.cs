namespace dal;
using System.Data;
using MySql.Data.MySqlClient;

public static class ReservationDal {
    private const string connStr = "server=localhost;port=3333;uid=root;pwd=pass;database=FlightData";

    public static string Create(DataTable legs, string type) {
        using var conn = new MySqlConnection(connStr);
        conn.Open();
        using var trans = conn.BeginTransaction();
        try {
            var code = "WP-" + Guid.NewGuid().ToString().Substring(0, 6).ToUpper();
            var cmd = new MySqlCommand("INSERT INTO reservation (confirmation_code, trip_type) VALUES (@c,@t); SELECT LAST_INSERT_ID();", conn, trans);
            cmd.Parameters.AddWithValue("@c", code); cmd.Parameters.AddWithValue("@t", type);
            long id = Convert.ToInt64(cmd.ExecuteScalar());

            foreach (DataRow r in legs.Rows) {
                var lCmd = new MySqlCommand("INSERT INTO reservation_flight (reservation_id, flight_number, depart_airport, arrive_airport, depart_datetime, arrive_datetime, leg_direction, leg_order) VALUES (@id,@f,@da,@aa,@dd,@ad,@dir,@o)", conn, trans);
                lCmd.Parameters.AddWithValue("@id", id);
                lCmd.Parameters.AddWithValue("@f", r["FlightNumber"]);
                lCmd.Parameters.AddWithValue("@da", r["DepartAirport"]);
                lCmd.Parameters.AddWithValue("@aa", r["ArriveAirport"]);
                lCmd.Parameters.AddWithValue("@dd", r["DepartDateTime"]);
                lCmd.Parameters.AddWithValue("@ad", r["ArriveDateTime"]);
                lCmd.Parameters.AddWithValue("@dir", r["LegDirection"]);
                lCmd.Parameters.AddWithValue("@o", r["LegOrder"]);
                lCmd.ExecuteNonQuery();
            }
            trans.Commit();
            return code;
        } catch { trans.Rollback(); throw; }
    }

    public static DataTable GetByConfirmationCode(string code) {
        var dt = new DataTable();
        using var conn = new MySqlConnection(connStr);
        using var da = new MySqlDataAdapter(@"
            SELECT r.*, rf.* FROM reservation r
            JOIN reservation_flight rf ON rf.reservation_id = r.id
            WHERE r.confirmation_code = @c", conn);
        da.SelectCommand.Parameters.AddWithValue("@c", code);
        da.Fill(dt);
        return dt;
    }
}
