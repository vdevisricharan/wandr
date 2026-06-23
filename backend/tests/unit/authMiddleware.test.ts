import { Request, Response } from 'express';
import { protect } from '../../middleware/auth';
import jwt from 'jsonwebtoken';

jest.mock('jsonwebtoken');

describe('authMiddleware protect', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: jest.Mock;
  let statusMock: jest.Mock;
  let jsonMock: jest.Mock;

  beforeEach(() => {
    jsonMock = jest.fn();
    statusMock = jest.fn(() => ({ json: jsonMock }));
    req = { headers: {} };
    res = {
      status: statusMock,
      json: jsonMock,
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  it('should return 401 if no token provided', () => {
    protect(req as Request, res as Response, next);
    expect(statusMock).toHaveBeenCalledWith(401);
    expect(jsonMock).toHaveBeenCalledWith({ message: 'Not authorized, no token' });
    expect(next).not.toHaveBeenCalled();
  });

  it('should return 401 if token is invalid', () => {
    req.headers = { authorization: 'Bearer invalid-token' };
    (jwt.verify as jest.Mock).mockImplementation(() => {
      throw new Error('Invalid token');
    });

    protect(req as Request, res as Response, next);
    
    expect(statusMock).toHaveBeenCalledWith(401);
    expect(jsonMock).toHaveBeenCalledWith({ message: 'Not authorized, token failed' });
    expect(next).not.toHaveBeenCalled();
  });

  it('should set req.user and call next if token is valid', () => {
    req.headers = { authorization: 'Bearer valid-token' };
    const decodedToken = { id: 'user123', iat: 123, exp: 456 };
    (jwt.verify as jest.Mock).mockReturnValue(decodedToken);

    protect(req as Request, res as Response, next);
    
    expect(req.user).toEqual(decodedToken);
    expect(next).toHaveBeenCalled();
  });
});
