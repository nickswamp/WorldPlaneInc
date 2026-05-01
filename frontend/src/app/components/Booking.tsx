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
  const flight = location.state?.flight;
  const searchParams = location.state?.searchParams;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passengers, setPassengers] = useState(
    Array.from({ length: searchParams?.passengers || 1 }, () => ({
      firstName: "", lastName: "", email: "", phone: "",
    }))
  );

  const [paymentInfo, setPaymentInfo] = useState({
    cardNumber: "", cardName: "", expiryDate: "", cvv: "",
  });

  if (!flight || !searchParams) return <div className="p-20 text-center"><Link to="/"><Button>Restart Search</Button></Link></div>;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const reservationRequest = {
        outboundLegs: flight.fullRoute.map((leg: any) => ({
          flightNumber: leg.FlightNumber,
          departAirport: leg.DepartAirport,
          arriveAirport: leg.ArriveAirport,
          departDateTime: leg.DepartDateTime,
          arriveDateTime: leg.ArriveDateTime
        }))
      };

      const result = await api.createReservation(reservationRequest);

      navigate("/confirmation", {
        state: {
          flight,
          searchParams,
          passengers,
          bookingReference: result.confirmationCode, 
        },
      });

    } catch (error) {
      alert("Database error. Is MySQL running on port 3333?");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">Passenger Info</h2>
            {passengers.map((p, i) => (
              <div key={i} className="grid grid-cols-2 gap-4 mb-4">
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
            <h2 className="text-xl font-bold mb-4">Payment</h2>
            <div className="space-y-4">
              <Input placeholder="Card Number" required onChange={(e) => setPaymentInfo({...paymentInfo, cardNumber: e.target.value})} />
              <Input placeholder="Name on Card" required onChange={(e) => setPaymentInfo({...paymentInfo, cardName: e.target.value})} />
            </div>
          </Card>
          <Button type="submit" disabled={isSubmitting} className="w-full bg-blue-600">
            {isSubmitting ? <Loader2 className="animate-spin" /> : `Pay $${flight.price * searchParams.passengers}`}
          </Button>
        </div>
      </form>
    </div>
  );
}