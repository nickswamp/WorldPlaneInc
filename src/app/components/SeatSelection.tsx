import { useLocation, useNavigate, Link } from "react-router";
import { useState, useEffect } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import type { Flight, SearchParams } from "../utils/flightData";

export function SeatSelection() {
  const location = useLocation();
  const navigate = useNavigate();
  const [flight] = useState(location.state?.flight || location.state?.outboundFlight || null);
  const [searchParams] = useState(location.state?.searchParams || null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

  const handleFinalNavigation = () => {
    navigate("/booking", {
      state: { flight, searchParams, selectedSeats },
    });
  };

  const handleSeatClick = (id: string) => {
    setSelectedSeats(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  if (!searchParams) return <div className="p-20 text-center">No flight data found.</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-slate-900">Select Your Seat</h1>
      <div className="grid lg:grid-cols-[1fr_350px] gap-8">
        <Card className="p-6">
          <div className="grid grid-cols-6 gap-2">
            {Array.from({ length: 60 }, (_, i) => {
              const id = `${Math.floor(i/6)+1}${["A","B","C","D","E","F"][i%6]}`;
              const isSel = selectedSeats.includes(id);
              return (
                <button key={id} onClick={() => handleSeatClick(id)} className={`h-10 border rounded ${isSel ? "bg-blue-600 text-white" : "bg-white"}`}>
                  {id}
                </button>
              );
            })}
          </div>
        </Card>
        <Card className="p-6 h-fit border-4 border-orange-500">
          <h2 className="text-xl font-bold mb-4">Selection Summary</h2>
          <Button onClick={handleFinalNavigation} className="w-full bg-orange-600 hover:bg-orange-700 text-white h-14 font-bold">
            CONTINUE TO PASSENGER INFO
            <ArrowRight className="ml-2 size-5" />
          </Button>
          <p className="text-xs text-orange-600 mt-2 text-center font-bold">IF THIS IS NOT ORANGE, WRONG FOLDER</p>
        </Card>
      </div>
    </div>
  );
}