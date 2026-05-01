import { useLocation, useNavigate, Link } from "react-router";
import { useState, useEffect } from "react";
import { ArrowRight, Plane, MapPin, Circle } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { generateFlights, type Flight, type SearchParams } from "../utils/flightData";
import { api } from "../utils/api";

// 1. Fixes the TypeScript error by defining what we expect in the navigation state
interface LocationState {
  searchParams?: SearchParams;
}

export function SearchResults() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Cast the state so TypeScript knows searchParams exists
  const state = location.state as LocationState;

  const [flights, setFlights] = useState<Flight[]>([]);
  const [returnFlights, setReturnFlights] = useState<Flight[]>([]);
  const [outboundFlight, setOutboundFlight] = useState<Flight | null>(null);
  const [showingReturn, setShowingReturn] = useState(false);
  
  const [searchParams, setSearchParams] = useState<SearchParams | null>(
    state?.searchParams || null
  );

  useEffect(() => {
    if (state?.searchParams && !searchParams) {
      setSearchParams(state.searchParams);
      return;
    }
    
    if (!searchParams) {
      navigate("/");
      return;
    }
    
    const fetchRealFlights = async () => {
      try {
        console.log("Fetching real flights from backend:", searchParams);
        const data = await api.searchFlights(searchParams);
        
        // Handle both PascalCase and camelCase from backend
        const rawOutbound = data.OutboundRoutes || data.outboundRoutes || [];

        const mappedFlights = rawOutbound.map((route: any[], index: number) => {
           const firstLeg = route[0];
           const lastLeg = route[route.length - 1];
           
           return {
             id: `FL-${index}`,
             airline: "World Plane", 
             flightNumber: firstLeg.FlightNumber,
             departure: {
               city: firstLeg.DepartCity || firstLeg.DepartAirport,
               airport: firstLeg.DepartAirport,
               time: new Date(firstLeg.DepartDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
               date: new Date(firstLeg.DepartDateTime).toLocaleDateString()
             },
             arrival: {
               city: lastLeg.ArriveCity || lastLeg.ArriveAirport,
               airport: lastLeg.ArriveAirport,
               time: new Date(lastLeg.ArriveDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
               date: new Date(lastLeg.ArriveDateTime).toLocaleDateString()
             },
             price: firstLeg.Price || 350, 
             duration: firstLeg.Duration || "TBD", 
             stops: route.length - 1,
             available: 10,
             fullRoute: route 
           };
        });

        setFlights(mappedFlights);

      } catch (error) {
        console.error("Error fetching flights:", error);
      }
    };

    fetchRealFlights();
    
  }, [searchParams, state, navigate]);

  if (!searchParams) return null;

  const handleSelectFlight = (flight: Flight) => {
    if (searchParams.tripType === "one-way") {
      navigate("/seat-selection", {
        state: { flight, searchParams },
      });
    } else {
      setOutboundFlight(flight);
      const returnSearchParams: SearchParams = {
        ...searchParams,
        from: searchParams.to,
        to: searchParams.from,
        departDate: searchParams.returnDate || searchParams.departDate,
      };
      
      const returnResults = generateFlights(returnSearchParams);
      setReturnFlights(returnResults);
      setShowingReturn(true);
      
      setTimeout(() => {
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
      }, 100);
    }
  };

  const handleSelectReturnFlight = (flight: Flight) => {
    navigate("/seat-selection", {
      state: {
        outboundFlight,
        returnFlight: flight,
        searchParams,
      },
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Search Summary */}
      <div className="bg-white rounded-lg p-6 shadow-sm mb-8 border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-2xl text-slate-900">{searchParams.from}</div>
              <div className="text-sm text-slate-500">{searchParams.departDate}</div>
            </div>
            <ArrowRight className="size-6 text-slate-400" />
            <div className="text-center">
              <div className="text-2xl text-slate-900">{searchParams.to}</div>
              <div className="text-sm text-slate-500">
                {searchParams.returnDate || searchParams.departDate}
              </div>
            </div>
          </div>
          <div className="text-slate-600">
            {searchParams.passengers} Passenger(s) • {searchParams.tripType === "round-trip" ? "Round Trip" : "One Way"}
          </div>
          <Link to="/">
            <Button variant="outline">Modify Search</Button>
          </Link>
        </div>
      </div>

      <div className="mb-6">
        <h1 className="text-3xl text-slate-900 mb-2">
          {showingReturn ? "Select Return Flight" : "Available Flights"}
        </h1>
        <p className="text-slate-600">
          {showingReturn ? returnFlights.length : flights.length} flights found
        </p>
      </div>

      <div className="space-y-4">
        {(showingReturn ? returnFlights : flights).map((flight) => (
          <Card key={flight.id} className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex flex-col lg:flex-row lg:items-center gap-6">
              <div className="lg:w-32">
                <div className="flex items-center gap-2 mb-1">
                  <div className="bg-blue-600 p-2 rounded">
                    <Plane className="size-4 text-white" />
                  </div>
                  <div>
                    <div className="text-sm text-slate-900">{flight.airline}</div>
                    <div className="text-xs text-slate-500">{flight.flightNumber}</div>
                  </div>
                </div>
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between gap-8">
                  <div className="text-center">
                    <div className="text-3xl text-slate-900 mb-1">{flight.departure.time}</div>
                    <div className="text-xs text-slate-500">{flight.departure.airport}</div>
                  </div>

                  <div className="flex-1 max-w-xs">
                    <div className="text-center mb-2 text-sm text-slate-600">{flight.duration}</div>
                    <div className="relative">
                      <div className="border-t-2 border-slate-300"></div>
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex gap-1">
                        {Array.from({ length: Math.max(1, flight.stops) }).map((_, i) => (
                          <Circle key={i} className={`size-2 ${flight.stops === 0 ? 'invisible' : 'fill-slate-300 text-slate-300'}`} />
                        ))}
                      </div>
                    </div>
                    <div className="text-center mt-2">
                      <Badge variant={flight.stops === 0 ? "default" : "secondary"}>
                        {flight.stops === 0 ? "Non-stop" : `${flight.stops} stop(s)`}
                      </Badge>
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="text-3xl text-slate-900 mb-1">{flight.arrival.time}</div>
                    <div className="text-xs text-slate-500">{flight.arrival.airport}</div>
                  </div>
                </div>
              </div>

              <div className="lg:w-48 text-center lg:text-right">
                <div className="text-2xl font-bold text-slate-900 mb-2">${flight.price}</div>
                <Button
                  onClick={() => showingReturn ? handleSelectReturnFlight(flight) : handleSelectFlight(flight)}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  Select Flight
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}