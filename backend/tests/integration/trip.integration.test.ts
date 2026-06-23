import request from 'supertest';
import app from '../../app';
import { connectDBForTesting, disconnectDBForTesting, clearDBForTesting } from './setup';

// Mock GoogleGenAI for integration tests so we don't make real API calls
jest.mock('@google/genai', () => ({
  GoogleGenAI: jest.fn().mockImplementation(() => ({
    models: {
      generateContent: jest.fn().mockResolvedValue({
        text: JSON.stringify({
          itinerary: [{ dayNumber: 1, activities: [{ title: 'Mock AI Activity', timeOfDay: 'morning' }] }],
          hotels: [],
          estimatedBudget: { total: 100 },
          packingList: [{ item: 'Mock Item', category: 'gear', isPacked: false }]
        })
      })
    }
  }))
}));

jest.setTimeout(60000);

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret';
  process.env.GEMINI_API_KEY = 'mock-key';
  await connectDBForTesting();
});

afterAll(async () => {
  await disconnectDBForTesting();
});

afterEach(async () => {
  await clearDBForTesting();
});

describe('Trip Integration', () => {
  let token: string;

  beforeEach(async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'T', email: 'test@example.com', password: 'p' });
    token = res.body.token;
  });

  it('should reject requests without token', async () => {
    const res = await request(app).get('/api/trips');
    expect(res.status).toBe(401);
  });

  it('should create a trip and retrieve it', async () => {
    // Create
    const createRes = await request(app)
      .post('/api/trips')
      .set('Authorization', `Bearer ${token}`)
      .send({
        destination: 'Tokyo',
        durationDays: 3,
        budgetTier: 'Medium',
        interests: ['Food']
      });

    expect(createRes.status).toBe(201);
    const tripId = createRes.body._id;
    expect(tripId).toBeDefined();
    
    // Check sanitization on integration level
    expect(createRes.body.itinerary[0].activities[0].timeOfDay).toBe('Morning');

    // Retrieve
    const getRes = await request(app)
      .get(`/api/trips/${tripId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(getRes.status).toBe(200);
    expect(getRes.body.destination).toBe('Tokyo');
  });

  it('should return 404 for another users trip', async () => {
    // User 1 creates trip
    const createRes = await request(app)
      .post('/api/trips')
      .set('Authorization', `Bearer ${token}`)
      .send({ destination: 'Tokyo', durationDays: 3, budgetTier: 'Low' });
    const tripId = createRes.body._id;

    // User 2 logs in
    const user2Res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'User 2', email: 'u2@example.com', password: 'p' });
    const token2 = user2Res.body.token;

    // User 2 tries to access User 1's trip
    const getRes = await request(app)
      .get(`/api/trips/${tripId}`)
      .set('Authorization', `Bearer ${token2}`);

    expect(getRes.status).toBe(404);
  });

  it('should delete a trip', async () => {
    const createRes = await request(app)
      .post('/api/trips')
      .set('Authorization', `Bearer ${token}`)
      .send({ destination: 'Tokyo', durationDays: 3, budgetTier: 'Low' });
    
    const tripId = createRes.body._id;

    const deleteRes = await request(app)
      .delete(`/api/trips/${tripId}`)
      .set('Authorization', `Bearer ${token}`);
    
    expect(deleteRes.status).toBe(200);

    const getRes = await request(app)
      .get(`/api/trips/${tripId}`)
      .set('Authorization', `Bearer ${token}`);
    
    expect(getRes.status).toBe(404);
  });
});
