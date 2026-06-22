import { Trip, Activity } from "@/types";
import { MapPin, Calendar, Wallet, Edit3, Trash2, RotateCcw, Clock, Coffee, Moon, Sun as SunIcon } from "lucide-react";
import PackingList from "./PackingList";
import { useState } from "react";
import api from "@/utils/api";

interface ItineraryBoardProps {
  trip: Trip;
  onTripUpdate: (trip: Trip) => void;
}

export default function ItineraryBoard({ trip, onTripUpdate }: ItineraryBoardProps) {
  const [regeneratingDay, setRegeneratingDay] = useState<number | null>(null);
  const [regenInstructions, setRegenInstructions] = useState("");
  const [showRegenInput, setShowRegenInput] = useState<number | null>(null);

  const handleTogglePackingItem = async (index: number) => {
    const updatedPackingList = [...trip.packingList];
    updatedPackingList[index].isPacked = !updatedPackingList[index].isPacked;
    
    const updatedTrip = { ...trip, packingList: updatedPackingList };
    onTripUpdate(updatedTrip);
    
    try {
      await api.put(`/trips/${trip._id}`, { packingList: updatedPackingList });
    } catch (error) {
      console.error("Failed to update packing list", error);
    }
  };

  const handleRegenerateDay = async (dayNumber: number) => {
    setRegeneratingDay(dayNumber);
    try {
      const { data } = await api.post(`/trips/${trip._id}/regenerate-day`, {
        dayNumber,
        instructions: regenInstructions
      });
      onTripUpdate(data);
      setShowRegenInput(null);
      setRegenInstructions("");
    } catch (error) {
      console.error("Failed to regenerate day", error);
      alert("Failed to regenerate day. Please try again.");
    } finally {
      setRegeneratingDay(null);
    }
  };

  const removeActivity = async (dayIndex: number, activityIndex: number) => {
    const updatedItinerary = [...trip.itinerary];
    updatedItinerary[dayIndex].activities.splice(activityIndex, 1);
    
    const updatedTrip = { ...trip, itinerary: updatedItinerary };
    onTripUpdate(updatedTrip);

    try {
      await api.put(`/trips/${trip._id}`, { itinerary: updatedItinerary });
    } catch (error) {
      console.error("Failed to remove activity", error);
    }
  };

  const getTimeIcon = (time?: string) => {
    switch (time) {
      case 'Morning': return <Coffee className="h-4 w-4 mr-1" />;
      case 'Afternoon': return <SunIcon className="h-4 w-4 mr-1" />;
      case 'Evening': return <Moon className="h-4 w-4 mr-1" />;
      default: return <Clock className="h-4 w-4 mr-1" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Info */}
      <div className="bg-white dark:bg-zinc-800 rounded-xl shadow-sm border border-gray-100 dark:border-zinc-700 p-6 md:p-8">
        <h1 className="text-3xl font-bold flex items-center mb-4">
          <MapPin className="h-8 w-8 text-blue-500 mr-3" />
          Trip to {trip.destination}
        </h1>
        <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-300">
          <div className="flex items-center bg-gray-50 dark:bg-zinc-700 px-3 py-1.5 rounded-full">
            <Calendar className="h-4 w-4 mr-2 text-gray-400" />
            {trip.durationDays} Days
          </div>
          <div className="flex items-center bg-gray-50 dark:bg-zinc-700 px-3 py-1.5 rounded-full">
            <Wallet className="h-4 w-4 mr-2 text-gray-400" />
            {trip.budgetTier} Budget
          </div>
          {trip.interests.map((interest, i) => (
            <div key={i} className="flex items-center bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 px-3 py-1.5 rounded-full">
              {interest}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Itinerary */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-bold border-b border-gray-200 dark:border-zinc-700 pb-2">Your Itinerary</h2>
          
          {trip.itinerary.map((day, dayIndex) => (
            <div key={day.dayNumber} className="bg-white dark:bg-zinc-800 rounded-xl shadow-sm border border-gray-100 dark:border-zinc-700 overflow-hidden">
              <div className="bg-gray-50 dark:bg-zinc-700/50 px-6 py-4 border-b border-gray-100 dark:border-zinc-700 flex justify-between items-center">
                <h3 className="text-lg font-bold">Day {day.dayNumber}</h3>
                <button 
                  onClick={() => setShowRegenInput(showRegenInput === day.dayNumber ? null : day.dayNumber)}
                  className="text-sm flex items-center text-blue-600 hover:text-blue-700 dark:text-blue-400"
                >
                  <RotateCcw className="h-4 w-4 mr-1" /> Regenerate Day
                </button>
              </div>

              {showRegenInput === day.dayNumber && (
                <div className="px-6 py-4 bg-blue-50/50 dark:bg-blue-900/10 border-b border-blue-100 dark:border-blue-900/30">
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">Want to change something? Give the AI instructions:</p>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="e.g., Make it more relaxing, add a museum visit" 
                      className="flex-grow text-sm px-3 py-2 border border-gray-300 dark:border-zinc-600 rounded-md focus:ring-blue-500 focus:border-blue-500 dark:bg-zinc-700"
                      value={regenInstructions}
                      onChange={(e) => setRegenInstructions(e.target.value)}
                    />
                    <button 
                      onClick={() => handleRegenerateDay(day.dayNumber)}
                      disabled={regeneratingDay === day.dayNumber}
                      className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50"
                    >
                      {regeneratingDay === day.dayNumber ? "Generating..." : "Go"}
                    </button>
                  </div>
                </div>
              )}

              <div className="p-6">
                {regeneratingDay === day.dayNumber ? (
                  <div className="flex items-center justify-center py-8 text-gray-500">
                    <RotateCcw className="h-6 w-6 mr-3 animate-spin text-blue-500" /> 
                    AI is regenerating day {day.dayNumber}...
                  </div>
                ) : (
                  <div className="space-y-6">
                    {day.activities.map((activity, actIndex) => (
                      <div key={actIndex} className="relative pl-6 border-l-2 border-blue-200 dark:border-blue-800 last:border-l-0 last:pb-0">
                        <div className="absolute w-3 h-3 bg-blue-500 rounded-full -left-[7px] top-1.5"></div>
                        <div className="flex justify-between items-start mb-1">
                          <h4 className="text-base font-bold text-gray-900 dark:text-white pr-8">{activity.title}</h4>
                          <button 
                            onClick={() => removeActivity(dayIndex, actIndex)}
                            className="text-gray-400 hover:text-red-500 transition-colors"
                            title="Remove activity"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-3 text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium">
                          {activity.timeOfDay && (
                            <span className="flex items-center">{getTimeIcon(activity.timeOfDay)} {activity.timeOfDay}</span>
                          )}
                          {activity.estimatedCostUSD !== undefined && (
                            <span className="flex items-center text-green-600 dark:text-green-400"><Wallet className="h-3.5 w-3.5 mr-1" /> ~${activity.estimatedCostUSD}</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300">{activity.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Right Column: Hotels, Budget, Packing */}
        <div className="space-y-6">
          <PackingList items={trip.packingList} onToggleItem={handleTogglePackingItem} />

          <div className="bg-white dark:bg-zinc-800 rounded-xl shadow-sm border border-gray-100 dark:border-zinc-700 p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center">
              <Wallet className="h-5 w-5 text-green-500 mr-2" />
              Estimated Budget
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Transport</span>
                <span className="font-medium">${trip.estimatedBudget?.transport || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Accommodation</span>
                <span className="font-medium">${trip.estimatedBudget?.accommodation || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Food</span>
                <span className="font-medium">${trip.estimatedBudget?.food || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Activities</span>
                <span className="font-medium">${trip.estimatedBudget?.activities || 0}</span>
              </div>
              <div className="pt-3 mt-3 border-t border-gray-200 dark:border-zinc-700 flex justify-between font-bold text-base">
                <span>Total</span>
                <span className="text-green-600 dark:text-green-400">${trip.estimatedBudget?.total || 0}</span>
              </div>
            </div>
          </div>

          {trip.hotels && trip.hotels.length > 0 && (
            <div className="bg-white dark:bg-zinc-800 rounded-xl shadow-sm border border-gray-100 dark:border-zinc-700 p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center">
                <SunIcon className="h-5 w-5 text-yellow-500 mr-2" />
                Recommended Hotels
              </h3>
              <div className="space-y-4">
                {trip.hotels.map((hotel, i) => (
                  <div key={i} className="bg-gray-50 dark:bg-zinc-700/50 p-3 rounded-lg border border-gray-100 dark:border-zinc-600">
                    <h4 className="font-semibold text-sm">{hotel.name}</h4>
                    <div className="mt-1 flex justify-between text-xs text-gray-500 dark:text-gray-400">
                      <span>{hotel.tier}</span>
                      <span className="font-medium text-green-600 dark:text-green-400">~${hotel.estimatedCostNightUSD}/night</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
