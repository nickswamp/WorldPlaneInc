const BASE_URL = "http://localhost:5282/api/v1"; 

interface ReservationResponse {
  confirmationCode: string;
}

export const api = {
  getAirports: async () => {
    const res = await fetch(`${BASE_URL}/Flight/airports`);
    if (!res.ok) throw new Error("Failed to fetch airports.");
    return res.json();
  },

  searchFlights: async (params: any) => {
    const query = new URLSearchParams({
      DepartureAirportCode: params.from,
      ArrivalAirportCode: params.to,
      DepartureDate: params.departDate,
    });
    
    if (params.returnDate) query.append("ReturnDate", params.returnDate);

    const res = await fetch(`${BASE_URL}/Flight/search?${query}`);
    if (!res.ok) throw new Error("Search failed.");
    return res.json(); 
  },

  createReservation: async (reservationData: any): Promise<ReservationResponse> => {
    const res = await fetch(`${BASE_URL}/Reservation`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reservationData),
    });
    
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Reservation failed.");
    }
    
    return res.json(); 
  }
};