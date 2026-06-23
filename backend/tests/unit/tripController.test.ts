import { Request, Response } from 'express';
import { createTrip, getTrips, getTripById, updateTrip, deleteTrip, regenerateDay } from '../../controllers/tripController';
import Trip from '../../models/Trip';
jest.mock('../../models/Trip');

var mockGenerateContent = jest.fn();
jest.mock('@google/genai', () => ({
  GoogleGenAI: jest.fn().mockImplementation(() => ({
    models: {
      generateContent: (...args: any[]) => mockGenerateContent(...args)
    }
  }))
}));

describe('tripController', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    mockGenerateContent.mockReset();
    jsonMock = jest.fn();
    statusMock = jest.fn(() => ({ json: jsonMock }));
    req = { user: { id: 'user123', iat: 1, exp: 1 } as any };
    res = { status: statusMock, json: jsonMock };
    jest.clearAllMocks();
  });

  describe('createTrip', () => {
    it('should return 400 if required fields are missing', async () => {
      req.body = { destination: 'Tokyo' }; // Missing durationDays, budgetTier
      await createTrip(req as Request, res as Response);
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({ message: 'Missing required fields' });
    });

    it('should successfully create a trip using AI and sanitize outputs', async () => {
      req.body = {
        destination: 'Tokyo',
        durationDays: 3,
        budgetTier: 'Medium',
        interests: ['Food']
      };

      const mockAiResponse = JSON.stringify({
        itinerary: [{
          dayNumber: 1,
          activities: [{ title: 'Eat', timeOfDay: 'morning' }]
        }],
        hotels: [],
        estimatedBudget: {},
        packingList: [{ item: 'Shirt', category: 'clothing' }]
      });

      mockGenerateContent.mockResolvedValue({ text: mockAiResponse });
      
      const mockSavedTrip = { _id: 'trip123', ...req.body };
      (Trip.create as jest.Mock).mockResolvedValue(mockSavedTrip);

      await createTrip(req as Request, res as Response);

      expect(mockGenerateContent).toHaveBeenCalled();
      
      // Check sanitation side-effects by checking what was passed to Trip.create
      const createArg = (Trip.create as jest.Mock).mock.calls[0][0];
      expect(createArg.itinerary[0].activities[0].timeOfDay).toBe('Morning');
      expect(createArg.packingList[0].category).toBe('Clothing');
      
      expect(statusMock).toHaveBeenCalledWith(201);
      expect(jsonMock).toHaveBeenCalledWith(mockSavedTrip);
    });

    it('should handle AI failure', async () => {
      req.body = { destination: 'Tokyo', durationDays: 3, budgetTier: 'Medium' };
      mockGenerateContent.mockRejectedValue(new Error('AI down'));
      
      // the controller retries 3 times, let's fast forward or just wait
      await createTrip(req as Request, res as Response);
      
      expect(statusMock).toHaveBeenCalledWith(500);
      expect(jsonMock).toHaveBeenCalledWith({ message: 'Failed to generate trip. Please try again.' });
    }, 15000); // increase timeout for retries
  });

  describe('getTrips', () => {
    it('should return user trips', async () => {
      const mockTrips = [{ id: 1 }, { id: 2 }];
      const sortMock = jest.fn().mockResolvedValue(mockTrips);
      (Trip.find as jest.Mock).mockReturnValue({ sort: sortMock });

      await getTrips(req as Request, res as Response);

      expect(Trip.find).toHaveBeenCalledWith({ userId: 'user123' });
      expect(jsonMock).toHaveBeenCalledWith(mockTrips);
    });
  });

  describe('getTripById', () => {
    it('should return trip if user owns it', async () => {
      req.params = { id: 'trip123' };
      const mockTrip = { _id: 'trip123', userId: { toString: () => 'user123' } };
      (Trip.findById as jest.Mock).mockResolvedValue(mockTrip);

      await getTripById(req as Request, res as Response);

      expect(jsonMock).toHaveBeenCalledWith(mockTrip);
    });

    it('should return 404 if trip not found or unauthorized', async () => {
      req.params = { id: 'trip123' };
      const mockTrip = { _id: 'trip123', userId: { toString: () => 'otherUser' } };
      (Trip.findById as jest.Mock).mockResolvedValue(mockTrip);

      await getTripById(req as Request, res as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({ message: 'Trip not found or unauthorized' });
    });
  });

  describe('deleteTrip', () => {
    it('should delete trip if owned by user', async () => {
      req.params = { id: 'trip123' };
      const deleteOneMock = jest.fn().mockResolvedValue({});
      const mockTrip = { 
        _id: 'trip123', 
        userId: { toString: () => 'user123' },
        deleteOne: deleteOneMock
      };
      (Trip.findById as jest.Mock).mockResolvedValue(mockTrip);

      await deleteTrip(req as Request, res as Response);

      expect(deleteOneMock).toHaveBeenCalled();
      expect(jsonMock).toHaveBeenCalledWith({ message: 'Trip removed' });
    });
  });

  describe('regenerateDay', () => {
    it('should replace target day activities and sanitize', async () => {
      req.params = { id: 'trip123' };
      req.body = { dayNumber: 1, instructions: 'relax' };
      
      const saveMock = jest.fn().mockResolvedValue({ updated: true });
      const mockTrip = {
        _id: 'trip123',
        destination: 'Bali',
        budgetTier: 'Medium',
        userId: { toString: () => 'user123' },
        itinerary: [{ dayNumber: 1, activities: [] }],
        save: saveMock,
        markModified: jest.fn()
      };
      (Trip.findById as jest.Mock).mockResolvedValue(mockTrip);

      const aiResponse = JSON.stringify([
        { title: 'Spa', timeOfDay: 'afternoon' }
      ]);
      mockGenerateContent.mockResolvedValue({ text: aiResponse });

      await regenerateDay(req as Request, res as Response);

      expect(mockGenerateContent).toHaveBeenCalled();
      expect((mockTrip.itinerary[0].activities[0] as any).timeOfDay).toBe('Afternoon');
      expect(saveMock).toHaveBeenCalled();
      expect(jsonMock).toHaveBeenCalledWith({ updated: true });
    });

    it('should return 400 if day not found', async () => {
      req.params = { id: 'trip123' };
      req.body = { dayNumber: 2, instructions: 'relax' }; // Day 2 missing
      
      const mockTrip = {
        _id: 'trip123',
        userId: { toString: () => 'user123' },
        itinerary: [{ dayNumber: 1, activities: [] }],
      };
      (Trip.findById as jest.Mock).mockResolvedValue(mockTrip);
      mockGenerateContent.mockResolvedValue({ text: "[]" });

      await regenerateDay(req as Request, res as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({ message: 'Day not found in itinerary' });
    });
  });
});
