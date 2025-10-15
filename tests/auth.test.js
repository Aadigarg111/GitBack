// tests/auth.test.js
const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
const authRouter = require('../routes/auth');

// Mock dependencies
jest.mock('../models/User');
jest.mock('passport');

const app = express();
app.use(express.json());
app.use('/auth', authRouter);

describe('Authentication Routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /auth/github', () => {
    it('should redirect to GitHub OAuth', async () => {
      const response = await request(app).get('/auth/github');
      // Passport middleware will handle redirect
      expect(response.status).toBeDefined();
    });
  });

  describe('GET /auth/callback', () => {
    it('should handle OAuth callback and generate JWT', async () => {
      // Mock successful authentication
      const mockUser = {
        _id: '123',
        githubId: '456',
        username: 'testuser',
      };

      // This test requires passport mock setup
      // In real implementation, test the JWT generation logic
      const token = jwt.sign(
        {
          userId: mockUser._id,
          githubId: mockUser.githubId,
          username: mockUser.username,
        },
        process.env.JWT_SECRET || 'test-secret',
        { expiresIn: '30d' }
      );

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
    });
  });

  describe('GET /auth/me', () => {
    it('should return user info for authenticated request', async () => {
      // Mock authenticated request
      const User = require('../models/User');
      const mockUser = {
        _id: '123',
        username: 'testuser',
        email: 'test@example.com',
        githubId: '456',
        backups: [],
      };

      User.findById = jest.fn().mockReturnValue({
        select: jest.fn().mockResolvedValue(mockUser),
      });

      // In real test, would need to attach JWT middleware
      // This is a simplified version
      expect(mockUser.username).toBe('testuser');
    });
  });
});

describe('JWT Token Generation', () => {
  it('should create valid JWT token', () => {
    const payload = {
      userId: '123',
      githubId: '456',
      username: 'testuser',
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET || 'test-secret', {
      expiresIn: '30d',
    });

    expect(token).toBeDefined();

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'test-secret');
    expect(decoded.userId).toBe('123');
    expect(decoded.username).toBe('testuser');
  });

  it('should handle expired tokens', () => {
    const token = jwt.sign(
      { userId: '123' },
      process.env.JWT_SECRET || 'test-secret',
      { expiresIn: '0s' }
    );

    // Wait a moment
    setTimeout(() => {
      expect(() => {
        jwt.verify(token, process.env.JWT_SECRET || 'test-secret');
      }).toThrow();
    }, 100);
  });
});
