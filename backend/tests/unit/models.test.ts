import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import User from '../../models/User';
import Trip from '../../models/Trip';

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany({});
  }
});

describe('Mongoose Models', () => {
  describe('User Model', () => {
    it('should create a valid user', async () => {
      const userData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };
      const user = new User(userData);
      const savedUser = await user.save();
      expect(savedUser._id).toBeDefined();
      expect(savedUser.name).toBe(userData.name);
      expect(savedUser.email).toBe(userData.email);
    });

    it('should fail validation without required fields', async () => {
      const user = new User({});
      let err: any;
      try {
        await user.save();
      } catch (error) {
        err = error;
      }
      expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
      expect(err.errors.name).toBeDefined();
      expect(err.errors.email).toBeDefined();
      expect(err.errors.password).toBeDefined();
    });
  });

  describe('Trip Model', () => {
    it('should create a valid trip', async () => {
      const user = await User.create({ name: 'T', email: 't@t.com', password: 'p' });
      const tripData = {
        userId: user._id,
        destination: 'Paris',
        durationDays: 5,
        budgetTier: 'Medium',
        interests: ['Art'],
        itinerary: [{
          dayNumber: 1,
          activities: [{ title: 'Louvre', estimatedCostUSD: 20 }]
        }],
        hotels: [],
        estimatedBudget: { total: 1000 },
        packingList: [{ item: 'Passport', isPacked: false }]
      };
      
      const trip = new Trip(tripData);
      const savedTrip = await trip.save();
      
      expect(savedTrip._id).toBeDefined();
      expect(savedTrip.destination).toBe('Paris');
      expect(savedTrip.itinerary[0].dayNumber).toBe(1);
    });

    it('should fail validation with invalid budgetTier', async () => {
      const trip = new Trip({
        userId: new mongoose.Types.ObjectId(),
        destination: 'London',
        durationDays: 3,
        budgetTier: 'Super High', // Invalid enum
      });
      let err: any;
      try {
        await trip.save();
      } catch (error) {
        err = error;
      }
      expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
      expect(err.errors.budgetTier).toBeDefined();
    });
  });
});
