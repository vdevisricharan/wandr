import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IActivity {
  title: string;
  description?: string;
  estimatedCostUSD?: number;
  timeOfDay?: string;
}

export interface IItineraryDay {
  dayNumber: number;
  activities: IActivity[];
}

export interface IHotel {
  name: string;
  tier?: string;
  estimatedCostNightUSD?: number;
  rating?: string;
}

export interface IEstimatedBudget {
  transport?: number;
  accommodation?: number;
  food?: number;
  activities?: number;
  total?: number;
}

export interface IPackingItem {
  item: string;
  category: string;
  isPacked: boolean;
}

export interface ITrip extends Document {
  userId: mongoose.Types.ObjectId;
  destination: string;
  durationDays: number;
  budgetTier: 'Low' | 'Medium' | 'High';
  interests: string[];
  itinerary: IItineraryDay[];
  hotels: IHotel[];
  estimatedBudget: IEstimatedBudget;
  packingList: IPackingItem[];
  createdAt: Date;
  updatedAt: Date;
}

const ActivitySchema = new Schema<IActivity>({
  title: { type: String, required: true },
  description: { type: String },
  estimatedCostUSD: { type: Number, default: 0 },
  timeOfDay: { type: String },
});

const TripSchema = new Schema<ITrip>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    destination: { type: String, required: true },
    durationDays: { type: Number, required: true },
    budgetTier: { type: String, enum: ['Low', 'Medium', 'High'], required: true },
    interests: [{ type: String }],
    itinerary: [
      {
        dayNumber: { type: Number, required: true },
        activities: [ActivitySchema],
      },
    ],
    hotels: [
      {
        name: { type: String, required: true },
        tier: { type: String },
        estimatedCostNightUSD: { type: Number },
        rating: { type: String },
      },
    ],
    estimatedBudget: {
      transport: { type: Number, default: 0 },
      accommodation: { type: Number, default: 0 },
      food: { type: Number, default: 0 },
      activities: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
    },
    packingList: [
      {
        item: { type: String, required: true },
        category: { type: String },
        isPacked: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

const Trip: Model<ITrip> = mongoose.model('Trip', TripSchema);

export default Trip;
