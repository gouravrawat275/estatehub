process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret_key';

const express = require('express');
const request = require('supertest');
const { body } = require('express-validator');
const validate = require('../middleware/validate');

// These tests exercise the exact validator chains used in propertyRoutes.js
// and authRoutes.js, mounted on a throwaway app with no auth/DB layer in
// front of them — a true unit test of the validation rules themselves.

const propertyValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('price').isFloat({ gt: 0 }).withMessage('Price must be a positive number'),
  body('bedrooms').optional().isInt({ min: 0 }).withMessage('Bedrooms cannot be negative'),
  body('area').isFloat({ gt: 0 }).withMessage('Area must be a positive number'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('state').trim().notEmpty().withMessage('State is required'),
];

const buildApp = (validators) => {
  const app = express();
  app.use(express.json());
  app.post('/test', validators, validate, (req, res) => res.status(200).json({ success: true }));
  return app;
};

describe('Property validation rules', () => {
  const app = buildApp(propertyValidation);
  const validPayload = {
    title: 'Nice flat', description: 'A nice flat', price: 5000000, area: 1200, city: 'Jaipur', state: 'Rajasthan',
  };

  it('accepts a fully valid payload', async () => {
    const res = await request(app).post('/test').send(validPayload);
    expect(res.statusCode).toBe(200);
  });

  it('rejects a negative price', async () => {
    const res = await request(app).post('/test').send({ ...validPayload, price: -100 });
    expect(res.statusCode).toBe(422);
    expect(res.body.message).toMatch(/price/i);
  });

  it('rejects a zero price', async () => {
    const res = await request(app).post('/test').send({ ...validPayload, price: 0 });
    expect(res.statusCode).toBe(422);
  });

  it('rejects a negative bedroom count', async () => {
    const res = await request(app).post('/test').send({ ...validPayload, bedrooms: -1 });
    expect(res.statusCode).toBe(422);
  });

  it('rejects a missing city', async () => {
    const res = await request(app).post('/test').send({ ...validPayload, city: '' });
    expect(res.statusCode).toBe(422);
  });

  it('rejects a non-positive area', async () => {
    const res = await request(app).post('/test').send({ ...validPayload, area: -5 });
    expect(res.statusCode).toBe(422);
  });
});

describe('Password strength rule (mirrors authRoutes.js)', () => {
  const strongPassword = body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
    .matches(/[a-z]/).withMessage('Password must contain at least one lowercase letter')
    .matches(/[0-9]/).withMessage('Password must contain at least one number');
  const app = buildApp([strongPassword]);

  it.each([
    ['short1A', false],
    ['alllowercase1', false],
    ['ALLUPPERCASE1', false],
    ['NoDigitsHere', false],
    ['GoodPass1', true],
    ['Str0ngerPassw0rd', true],
  ])('password "%s" -> valid: %s', async (password, shouldPass) => {
    const res = await request(app).post('/test').send({ password });
    expect(res.statusCode).toBe(shouldPass ? 200 : 422);
  });
});
