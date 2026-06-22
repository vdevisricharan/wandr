export interface User {
  _id: string;
  name: string;
  email: string;
  token?: string;
}

export interface Activity {
  _id?: string;
  title: string;
  description?: string;
  estimatedCostUSD?: number;
  timeOfDay?: string;
}

export interface ItineraryDay {
  _id?: string;
  dayNumber: number;
  activities: Activity[];
}

export interface Hotel {
  _id?: string;
  name: string;
  tier?: string;
  estimatedCostNightUSD?: number;
  rating?: string;
}

export interface EstimatedBudget {
  transport?: number;
  accommodation?: number;
  food?: number;
  activities?: number;
  total?: number;
}

export interface PackingItem {
  _id?: string;
  item: string;
  category: string;
  isPacked: boolean;
}

export interface Trip {
  _id: string;
  userId: string;
  destination: string;
  durationDays: number;
  budgetTier: 'Low' | 'Medium' | 'High';
  interests: string[];
  itinerary: ItineraryDay[];
  hotels: Hotel[];
  estimatedBudget: EstimatedBudget;
  packingList: PackingItem[];
  createdAt: string;
  updatedAt: string;
}
