"use client";

import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import api from "@/utils/api";
import { Trip } from "@/types";
import { LogOut, PlusCircle, MapPin, Calendar, Wallet , PlaneTakeoff} from "lucide-react";
import CreateTripForm from "@/components/CreateTripForm";
import ItineraryBoard from "@/components/ItineraryBoard";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);

  const fetchTrips = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/trips");
      setTrips(data);
    } catch (error) {
      console.error("Failed to fetch trips", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchTrips();
    }
  }, [user]);

  if (!user) {
    return <div className="min-h-screen flex items-center justify-center">Redirecting to login...</div>;
  }

  const handleTripCreated = (newTrip: Trip) => {
    setTrips([newTrip, ...trips]);
    setShowCreateForm(false);
    setSelectedTrip(newTrip);
  };

  const handleTripUpdate = (updatedTrip: Trip) => {
    setSelectedTrip(updatedTrip);
    setTrips(trips.map(t => t._id === updatedTrip._id ? updatedTrip : t));
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white pb-12">
      <nav className="bg-white dark:bg-zinc-800 shadow-sm border-b border-gray-200 dark:border-zinc-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-3">
              <img src="/logo.svg" alt="Wandr logo" className="h-8 w-8" />
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Wandr</span>
              <div className="hidden md:block text-sm text-gray-500">| Welcome back, {user.name}</div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowCreateForm(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
              >
                <PlusCircle className="h-4 w-4 mr-2" /> New Trip
              </button>
              <button
                onClick={logout}
                className="inline-flex items-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {showCreateForm ? (
          <div>
            <button
              onClick={() => setShowCreateForm(false)}
              className="mb-4 text-sm text-blue-600 hover:underline"
            >
              &larr; Back to Dashboard
            </button>
            <CreateTripForm onTripCreated={handleTripCreated} />
          </div>
        ) : selectedTrip ? (
          <div>
            <button
              onClick={() => setSelectedTrip(null)}
              className="mb-4 text-sm text-blue-600 hover:underline"
            >
              &larr; Back to Dashboard
            </button>
            <ItineraryBoard trip={selectedTrip} onTripUpdate={handleTripUpdate} />
          </div>
        ) : (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold">Your Trips</h1>
            {loading ? (
              <div className="flex justify-center p-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : trips.length === 0 ? (
              <div className="text-center bg-white dark:bg-zinc-800 rounded-xl p-12 border border-gray-100 dark:border-zinc-700">
                <PlaneTakeoff className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium">No trips yet</h3>
                <p className="mt-1 text-gray-500">Get started by creating a new AI-generated itinerary.</p>
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="mt-6 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  <PlusCircle className="h-4 w-4 mr-2" /> Create First Trip
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {trips.map((trip) => (
                  <div
                    key={trip._id}
                    onClick={() => setSelectedTrip(trip)}
                    className="bg-white dark:bg-zinc-800 overflow-hidden shadow rounded-xl border border-gray-100 dark:border-zinc-700 cursor-pointer hover:shadow-md transition-shadow"
                  >
                    <div className="p-5">
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-5 w-5 text-blue-500" />
                        <h3 className="text-lg font-bold truncate">{trip.destination}</h3>
                      </div>
                      <div className="mt-4 flex flex-col space-y-2 text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2" />
                          {trip.durationDays} Days
                        </div>
                        <div className="flex items-center">
                          <Wallet className="h-4 w-4 mr-2" />
                          {trip.budgetTier} Budget
                        </div>
                      </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-zinc-700/50 px-5 py-3 border-t border-gray-100 dark:border-zinc-700 text-sm">
                      <span className="text-blue-600 hover:text-blue-500 font-medium">View Itinerary &rarr;</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}