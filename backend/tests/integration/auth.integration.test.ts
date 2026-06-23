import request from 'supertest';
import app from '../../app';
import { connectDBForTesting, disconnectDBForTesting, clearDBForTesting } from './setup';

jest.setTimeout(60000);

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret';
  await connectDBForTesting();
});

afterAll(async () => {
  await disconnectDBForTesting();
});

afterEach(async () => {
  await clearDBForTesting();
});

describe('Auth Integration', () => {
  const userData = {
    name: 'Integration User',
    email: 'int@example.com',
    password: 'password123'
  };

  it('should register a new user and return token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(userData);

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.email).toBe(userData.email);
  });

  it('should not register duplicate email', async () => {
    await request(app).post('/api/auth/register').send(userData);
    
    const res = await request(app)
      .post('/api/auth/register')
      .send(userData);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('User already exists');
  });

  it('should login and return token', async () => {
    await request(app).post('/api/auth/register').send(userData);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: userData.email, password: userData.password });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('should reject login with wrong password', async () => {
    await request(app).post('/api/auth/register').send(userData);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: userData.email, password: 'wrongpassword' });

    expect(res.status).toBe(400);
  });
});
