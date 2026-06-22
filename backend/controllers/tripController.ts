import { Request, Response } from 'express';
import Trip from '../models/Trip';
import { GoogleGenAI } from "@google/genai";

// Initialize Gemini API
const genAI = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});

const sanitizeTimeOfDay = (time?: string): 'Morning' | 'Afternoon' | 'Evening' => {
  if (!time) return 'Morning';
  const lower = time.toLowerCase().trim();
  if (lower.includes('morn')) return 'Morning';
  if (lower.includes('afternoon') || lower.includes('noon') || lower.includes('lunch') || lower.includes('day')) return 'Afternoon';
  if (lower.includes('even') || lower.includes('night') || lower.includes('dark') || lower.includes('late') || lower.includes('dinner')) return 'Evening';
  return 'Morning'; // default fallback
};

const sanitizePackingCategory = (category?: string): 'Documents' | 'Clothing' | 'Gear' | 'Other' => {
  if (!category) return 'Other';
  const lower = category.toLowerCase().trim();
  if (lower.includes('document') || lower.includes('ticket') || lower.includes('paper') || lower.includes('pass') || lower.includes('id') || lower.includes('card') || lower.includes('money')) return 'Documents';
  if (lower.includes('cloth') || lower.includes('wear') || lower.includes('shoe') || lower.includes('pant') || lower.includes('shirt') || lower.includes('jacket') || lower.includes('sock')) return 'Clothing';
  if (lower.includes('gear') || lower.includes('tech') || lower.includes('device') || lower.includes('phone') || lower.includes('camera') || lower.includes('charger') || lower.includes('electronic') || lower.includes('tool')) return 'Gear';
  return 'Other'; // default fallback for 'Personal Care', 'Essentials', etc.
};

export const getTrips = async (req: Request, res: Response): Promise<void> => {
  try {
    const trips = await Trip.find({ userId: req.user?.id }).sort({ createdAt: -1 });
    res.json(trips);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

export const getTripById = async (req: Request, res: Response): Promise<void> => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (trip && trip.userId.toString() === req.user?.id) {
      res.json(trip);
    } else {
      res.status(404).json({ message: 'Trip not found or unauthorized' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

export const createTrip = async (req: Request, res: Response): Promise<void> => {
  const { destination, durationDays, budgetTier, interests } = req.body;

  if (!destination || !durationDays || !budgetTier) {
    res.status(400).json({ message: 'Missing required fields' });
    return;
  }

  const prompt = `
    Create a detailed travel plan for a ${durationDays}-day trip to ${destination}.
    Budget preference is ${budgetTier}. Interests are: ${interests ? interests.join(', ') : 'General'}.

    For "timeOfDay" inside activities, you MUST strictly choose one of: "Morning", "Afternoon", "Evening".
    For "category" in "packingList", you MUST strictly choose one of: "Documents", "Clothing", "Gear", "Other".

    You must output ONLY a valid JSON object matching this exact structure, with no markdown code blocks or extra text:
    {
      "itinerary": [
        {
          "dayNumber": 1,
          "activities": [
            { "title": "Activity name", "description": "Brief text details", "estimatedCostUSD": 20, "timeOfDay": "Morning" }
          ]
        }
      ],
      "hotels": [
        { "name": "Recommended Hotel", "tier": "Budget", "estimatedCostNightUSD": 85, "rating": "4.5/5" }
      ],
      "estimatedBudget": {
        "transport": 120,
        "accommodation": 300,
        "food": 150,
        "activities": 100,
        "total": 670
      },
      "packingList": [
        { "item": "Passport", "category": "Documents", "isPacked": false }
      ]
    }
    Make sure estimates match typical realistic local rates for the specified budgetTier.
  `;

  try {
    // Simple retry mechanism
    let resultText = '';
    let retries = 3;
    while (retries > 0) {
      try {
        const result = await genAI.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });
        resultText = result.text || '';
        break;
      } catch (err) {
        retries--;
        if (retries === 0) throw err;
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    // Clean potential markdown from response
    let cleanJson = resultText.trim();
    if (cleanJson.startsWith('\`\`\`json')) {
      cleanJson = cleanJson.substring(7, cleanJson.length - 3).trim();
    } else if (cleanJson.startsWith('\`\`\`')) {
      cleanJson = cleanJson.substring(3, cleanJson.length - 3).trim();
    }

    const cleanResult = JSON.parse(cleanJson);

    // Sanitize generated itinerary days and activities to match Mongoose schemas
    if (cleanResult.itinerary && Array.isArray(cleanResult.itinerary)) {
      cleanResult.itinerary.forEach((day: any) => {
        if (day.activities && Array.isArray(day.activities)) {
          day.activities.forEach((activity: any) => {
            activity.timeOfDay = sanitizeTimeOfDay(activity.timeOfDay);
          });
        }
      });
    }

    // Sanitize generated packing list to match Mongoose schemas
    if (cleanResult.packingList && Array.isArray(cleanResult.packingList)) {
      cleanResult.packingList.forEach((item: any) => {
        item.category = sanitizePackingCategory(item.category);
      });
    }

    const trip = await Trip.create({
      userId: req.user?.id,
      destination,
      durationDays,
      budgetTier,
      interests: interests || [],
      itinerary: cleanResult.itinerary,
      hotels: cleanResult.hotels,
      estimatedBudget: cleanResult.estimatedBudget,
      packingList: cleanResult.packingList,
    });

    res.status(201).json(trip);
  } catch (error) {
    console.error('AI Generation Error:', error);
    res.status(500).json({ message: 'Failed to generate trip. Please try again.' });
  }
};

export const updateTrip = async (req: Request, res: Response): Promise<void> => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (trip && trip.userId.toString() === req.user?.id) {
      // Update allowed fields
      if (req.body.itinerary) {
        trip.itinerary = req.body.itinerary;
        trip.markModified('itinerary');
      }
      
      if (req.body.packingList) {
        trip.packingList = req.body.packingList;
        trip.markModified('packingList');
      }

      const updatedTrip = await trip.save();
      res.json(updatedTrip);
    } else {
      res.status(404).json({ message: 'Trip not found or unauthorized' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

export const deleteTrip = async (req: Request, res: Response): Promise<void> => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (trip && trip.userId.toString() === req.user?.id) {
      await trip.deleteOne();
      res.json({ message: 'Trip removed' });
    } else {
      res.status(404).json({ message: 'Trip not found or unauthorized' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

export const regenerateDay = async (req: Request, res: Response): Promise<void> => {
  const { dayNumber, instructions } = req.body;
  const tripId = req.params.id;

  try {
    const trip = await Trip.findById(tripId);

    if (!trip || trip.userId.toString() !== req.user?.id) {
      res.status(404).json({ message: 'Trip not found or unauthorized' });
      return;
    }

    const prompt = `
      You are modifying an existing travel itinerary ${trip.itinerary} for a trip to ${trip.destination}.
      Regenerate Day ${dayNumber} based on these instructions: ${instructions || "Make it different"}.
      
      The budget tier is ${trip.budgetTier}.
      
      For "timeOfDay", you MUST strictly choose one of: "Morning", "Afternoon", "Evening".

      Output ONLY a JSON array of activities for this day matching this exact structure:
      [
        { "title": "Activity name", "description": "Brief text details", "estimatedCostUSD": 20, "timeOfDay": "Morning" }
      ]
      No markdown, no extra text.
    `;

    const result = await genAI.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let cleanJson = (result.text || '').trim();
    if (cleanJson.startsWith('\`\`\`json')) {
      cleanJson = cleanJson.substring(7, cleanJson.length - 3).trim();
    } else if (cleanJson.startsWith('\`\`\`')) {
      cleanJson = cleanJson.substring(3, cleanJson.length - 3).trim();
    }

    const newActivities = JSON.parse(cleanJson);

    // Sanitize generated activities to match Mongoose schemas
    if (Array.isArray(newActivities)) {
      newActivities.forEach((activity: any) => {
        activity.timeOfDay = sanitizeTimeOfDay(activity.timeOfDay);
      });
    }

    const dayIndex = trip.itinerary.findIndex((day) => day.dayNumber === dayNumber);
    if (dayIndex !== -1) {
      trip.itinerary[dayIndex].activities = newActivities;
      trip.markModified('itinerary');
      const updatedTrip = await trip.save();
      res.json(updatedTrip);
    } else {
      res.status(400).json({ message: 'Day not found in itinerary' });
    }

  } catch (error) {
    console.error('AI Regeneration Error:', error);
    res.status(500).json({ message: 'Failed to regenerate day. Please try again.' });
  }
};
