import { useLocation, useNavigate, Link } from "react-router";
import { useState } from "react";
import { ArrowRight, User, Mail, Phone, CreditCard, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import type { Flight, SearchParams } from "../utils/flightData";
import { api } from "../utils/api";

export function Booking() {
  const location = useLocation();
  const navigate = useNavigate();

  // Handle both one-way and round-trip data shapes
  const outboundFlight = location.state?.outboundFlight || location.state?.flight;
  const returnFlight = location.state?.returnFlight;
  const searchParams = location.state?.searchParams;
  const selectedSeats = location.state?.selectedSeats || [];
  const selectedOutboundSeats = location.state?.selectedOutboundSeats || [];
  const selectedReturnSeats = location.state?.selectedReturnSeats || [];

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passengers, setPassengers] = useState(
    Array.from({ length: searchParams?.passengers || 1 }, () => ({
      firstName: "", lastName: "", email: "", phone: "",
    }))
  );

  const [paymentInfo, setPaymentInfo] = useState({
    cardNumber: "", cardName: "", expiryDate: "", cvv: "",
  });

  if (!outboundFlight || !searchParams) return <div className="p-20 text-center"><Link to="/"><Button>Restart Search</Button></Link></div>;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Map legs using PascalCase to match .NET ReservationRequest model
      const reservationRequest: any = {
        OutboundLegs: outboundFlight.fullRoute.map((leg: any) => ({
          FlightNumber: leg.FlightNumber,
          DepartAirport: leg.DepartAirport,
          ArriveAirport: leg.ArriveAirport,
          DepartDateTime: leg.DepartDateTime,
          ArriveDateTime: leg.ArriveDateTime
        }))
      };

      if (returnFlight) {
        reservationRequest.ReturnLegs = returnFlight.fullRoute.map((leg: any) => ({
          FlightNumber: leg.FlightNumber,
          DepartAirport: leg.DepartAirport,
          ArriveAirport: leg.ArriveAirport,
          DepartDateTime: leg.DepartDateTime,
          ArriveDateTime: leg.ArriveDateTime
        }));
      }

      const result = await api.createReservation(reservationRequest);

      navigate("/confirmation", {
        state: {
          flight: outboundFlight,
          outboundFlight,
          returnFlight,
          searchParams,
          passengers,
          selectedSeats,
          selectedOutboundSeats,
          selectedReturnSeats,
          bookingReference: result.confirmationCode, 
        },
      });

    } catch (error) {
      alert("Database error. Is MySQL running on port 3333?");
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalPrice = (outboundFlight.price + (returnFlight?.price || 0)) * searchParams.passengers;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-slate-900">Passenger Details</h1>
      <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><User className="size-5"/> Passenger Info</h2>
            {passengers.map((p, i) => (
              <div key={i} className="grid grid-cols-2 gap-4 mb-4 pt-4 border-t first:border-0 first:pt-0">
                <div className="col-span-2 text-sm font-bold text-slate-500">Passenger {i+1}</div>
                <Input placeholder="First Name" required onChange={(e) => {
                  const p2 = [...passengers]; p2[i].firstName = e.target.value; setPassengers(p2);
                }} />
                <Input placeholder="Last Name" required onChange={(e) => {
                  const p2 = [...passengers]; p2[i].lastName = e.target.value; setPassengers(p2);
                }} />
                <Input placeholder="Email" type="email" required onChange={(e) => {
                  const p2 = [...passengers]; p2[i].email = e.target.value; setPassengers(p2);
                }} />
                <Input placeholder="Phone" type="tel" required onChange={(e) => {
                  const p2 = [...passengers]; p2[i].phone = e.target.value; setPassengers(p2);
                }} />
              </div>
            ))}
          </Card>
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><CreditCard className="size-5"/> Payment</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2"><Input placeholder="Card Number" required onChange={(e) => setPaymentInfo({...paymentInfo, cardNumber: e.target.value})} /></div>
              <Input placeholder="MM/YY" required />
              <Input placeholder="CVV" type="password" required />
              <div className="col-span-2"><Input placeholder="Name on Card" required onChange={(e) => setPaymentInfo({...paymentInfo, cardName: e.target.value})} /></div>
            </div>
          </Card>
          <Button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 h-12 text-lg">
            {isSubmitting ? <Loader2 className="animate-spin" /> : `Confirm & Pay $${totalPrice}`}
          </Button>
        </div>
        <div className="lg:col-span-1">
          <Card className="p-6 sticky top-24">
            <h2 className="text-xl font-bold mb-4">Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span>Passengers</span><span>{searchParams.passengers}</span></div>
              <div className="flex justify-between font-bold text-lg border-t pt-2"><span>Total</span><span>${totalPrice}</span></div>
            </div>
          </Card>
        </div>
      </form>
    </div>
  );
}