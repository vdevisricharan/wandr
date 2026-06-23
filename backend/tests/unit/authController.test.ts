import { Request, Response } from 'express';
import { registerUser, loginUser } from '../../controllers/authController';
import User from '../../models/User';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

jest.mock('../../models/User');
jest.mock('bcryptjs');
jest.mock('jsonwebtoken');

const mockUser = {
  id: '12345',
  name: 'Test User',
  email: 'test@example.com',
  password: 'hashedpassword',
};

describe('authController', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    jsonMock = jest.fn();
    statusMock = jest.fn(() => ({ json: jsonMock }));
    req = { body: {} };
    res = {
      status: statusMock,
      json: jsonMock,
    };
    jest.clearAllMocks();
  });

  describe('registerUser', () => {
    it('should return 400 if fields are missing', async () => {
      req.body = { name: 'Test' };
      await registerUser(req as Request, res as Response);
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({ message: 'Please add all fields' });
    });

    it('should return 400 if user exists', async () => {
      req.body = { name: 'Test', email: 'test@example.com', password: 'password123' };
      (User.findOne as jest.Mock).mockResolvedValue(mockUser);
      await registerUser(req as Request, res as Response);
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({ message: 'User already exists' });
    });

    it('should create user and return token on success', async () => {
      req.body = { name: 'Test', email: 'test@example.com', password: 'password123' };
      (User.findOne as jest.Mock).mockResolvedValue(null);
      (bcrypt.genSalt as jest.Mock).mockResolvedValue('salt');
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedpassword');
      (User.create as jest.Mock).mockResolvedValue(mockUser);
      (jwt.sign as jest.Mock).mockReturnValue('fake-token');

      process.env.JWT_SECRET = 'test-secret';
      await registerUser(req as Request, res as Response);

      expect(statusMock).toHaveBeenCalledWith(201);
      expect(jsonMock).toHaveBeenCalledWith({
        _id: mockUser.id,
        name: mockUser.name,
        email: mockUser.email,
        token: 'fake-token',
      });
    });

    it('should handle server errors', async () => {
      req.body = { name: 'Test', email: 'test@example.com', password: 'password123' };
      (User.findOne as jest.Mock).mockRejectedValue(new Error('DB error'));
      await registerUser(req as Request, res as Response);
      expect(statusMock).toHaveBeenCalledWith(500);
    });
  });

  describe('loginUser', () => {
    it('should login and return token with valid credentials', async () => {
      req.body = { email: 'test@example.com', password: 'password123' };
      (User.findOne as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (jwt.sign as jest.Mock).mockReturnValue('fake-token');

      await loginUser(req as Request, res as Response);

      expect(jsonMock).toHaveBeenCalledWith({
        _id: mockUser.id,
        name: mockUser.name,
        email: mockUser.email,
        token: 'fake-token',
      });
    });

    it('should return 400 for invalid email', async () => {
      req.body = { email: 'wrong@example.com', password: 'password123' };
      (User.findOne as jest.Mock).mockResolvedValue(null);
      
      await loginUser(req as Request, res as Response);
      
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({ message: 'Invalid credentials' });
    });

    it('should return 400 for wrong password', async () => {
      req.body = { email: 'test@example.com', password: 'wrongpassword' };
      (User.findOne as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);
      
      await loginUser(req as Request, res as Response);
      
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({ message: 'Invalid credentials' });
    });
  });
});
