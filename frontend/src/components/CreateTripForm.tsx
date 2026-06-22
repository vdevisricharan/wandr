import { useState } from "react";
import api from "@/utils/api";
import { Trip } from "@/types";
import { Sparkles, MapPin, Calendar, Wallet, Tags } from "lucide-react";

interface CreateTripFormProps {
  onTripCreated: (trip: Trip) => void;
}

export default function CreateTripForm({ onTripCreated }: CreateTripFormProps) {
  const [destination, setDestination] = useState("");
  const [durationDays, setDurationDays] = useState(3);
  const [budgetTier, setBudgetTier] = useState<"Low" | "Medium" | "High">("Medium");
  const [interests, setInterests] = useState<string[]>([]);
  const [currentInterest, setCurrentInterest] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAddInterest = () => {
    if (currentInterest.trim() && !interests.includes(currentInterest.trim())) {
      setInterests([...interests, currentInterest.trim()]);
      setCurrentInterest("");
    }
  };

  const handleRemoveInterest = (interest: string) => {
    setInterests(interests.filter((i) => i !== interest));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination) return;
    
    setLoading(true);
    setError("");

    try {
      const { data } = await api.post("/trips", {
        destination,
        durationDays,
        budgetTier,
        interests,
      });
      onTripCreated(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to generate trip. The AI might be taking too long.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-800 rounded-xl shadow-sm border border-gray-100 dark:border-zinc-700 p-6 md:p-8 max-w-2xl mx-auto">
      <div className="flex items-center mb-6">
        <Sparkles className="h-6 w-6 text-blue-500 mr-2" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Plan a New Trip</h2>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 text-red-600 p-4 rounded-lg text-sm border border-red-100">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
            <MapPin className="h-4 w-4 mr-1 text-gray-400" /> Destination
          </label>
          <input
            type="text"
            required
            className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-zinc-700 dark:text-white"
            placeholder="e.g., Tokyo, Japan"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
              <Calendar className="h-4 w-4 mr-1 text-gray-400" /> Duration (Days)
            </label>
            <input
              type="number"
              min="1"
              max="14"
              required
              className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-zinc-700 dark:text-white"
              value={durationDays}
              onChange={(e) => setDurationDays(parseInt(e.target.value))}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
              <Wallet className="h-4 w-4 mr-1 text-gray-400" /> Budget Tier
            </label>
            <select
              className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-zinc-700 dark:text-white"
              value={budgetTier}
              onChange={(e) => setBudgetTier(e.target.value as any)}
            >
              <option value="Low">Low / Backpacker</option>
              <option value="Medium">Medium / Standard</option>
              <option value="High">High / Luxury</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
            <Tags className="h-4 w-4 mr-1 text-gray-400" /> Interests & Vibes
          </label>
          <div className="flex">
            <input
              type="text"
              className="flex-grow px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-l-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-zinc-700 dark:text-white"
              placeholder="e.g., Food, Hiking, Museums"
              value={currentInterest}
              onChange={(e) => setCurrentInterest(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddInterest())}
            />
            <button
              type="button"
              onClick={handleAddInterest}
              className="px-4 py-2 bg-gray-100 dark:bg-zinc-600 border border-l-0 border-gray-300 dark:border-zinc-600 text-gray-700 dark:text-gray-200 rounded-r-md hover:bg-gray-200 dark:hover:bg-zinc-500"
            >
              Add
            </button>
          </div>
          
          <div className="mt-3 flex flex-wrap gap-2">
            {interests.map((interest, idx) => (
              <span key={idx} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                {interest}
                <button
                  type="button"
                  onClick={() => handleRemoveInterest(interest)}
                  className="ml-2 flex-shrink-0 text-blue-400 hover:text-blue-600 dark:text-blue-300 dark:hover:text-blue-100"
                >
                  &times;
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 transition-colors"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                AI is generating your itinerary...
              </>
            ) : (
              "Generate Trip Itinerary"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
