process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret_key';

const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../app');

// No live MongoDB is reachable in this sandbox, so DB-backed queries would
// otherwise hang for mongoose's default 10s buffering window before timing
// out. Failing fast here keeps the one test that touches the DB layer quick;
// it does not change production behavior in app.js/server.js.
mongoose.set('bufferTimeoutMS', 1500);

describe('Health & routing', () => {
  it('GET /api/health returns 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('unknown route returns a JSON 404', async () => {
    const res = await request(app).get('/api/this-route-does-not-exist');
    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
  });
});

describe('Auth guards on protected routes (no DB required — rejected before any query)', () => {
  const cases = [
    ['get', '/api/auth/me'],
    ['get', '/api/favorites'],
    ['post', '/api/favorites/507f1f77bcf86cd799439011'],
    ['get', '/api/inquiries'],
    ['get', '/api/admin/dashboard'],
    ['get', '/api/admin/users'],
    ['post', '/api/properties'],
    ['put', '/api/users/profile'],
  ];

  test.each(cases)('%s %s without a token returns 401', async (method, url) => {
    const res = await request(app)[method](url);
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/inquiries deliberately does NOT require a token (anonymous "Contact owner" is allowed by design) — an empty body still fails on validation, not auth', async () => {
    const res = await request(app).post('/api/inquiries').send({});
    expect(res.statusCode).toBe(422);
    expect(res.body.success).toBe(false);
  });

  it('a garbage/invalid JWT is rejected with 401, not a 500', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not-a-real-token');
    expect(res.statusCode).toBe(401);
  });
});

describe('Role-based authorization', () => {
  it('a validly-signed but non-admin/nonexistent-user token fails safely on admin routes, whether or not a DB is reachable', async () => {
    const jwt = require('jsonwebtoken');
    const fakeUserToken = jwt.sign({ id: '507f1f77bcf86cd799439011', role: 'USER' }, process.env.JWT_SECRET, { expiresIn: '1h' });
    const res = await request(app).get('/api/admin/dashboard').set('Authorization', `Bearer ${fakeUserToken}`);
    // protect() looks the user up in Mongo before authorize() runs. This
    // suite (tests/app.test.js) intentionally doesn't require a database —
    // so the outcome legitimately depends on whether MONGO_URI happens to be
    // configured and reachable wherever `npm test` runs: 401 if reachable
    // (the user genuinely doesn't exist), 500 if unreachable (the lookup
    // times out). Either way the global error handler must return a clean
    // JSON error, never a crash or an HTML stack dump — that's what this
    // test actually verifies. tests/integration.test.js separately proves
    // the real 401/403 paths against a live database with real users.
    expect([401, 500]).toContain(res.statusCode);
    expect(res.body).toHaveProperty('success', false);
    expect(typeof res.body.message).toBe('string');
  });
});

describe('errorHandler never leaks stack traces in production (unit-tested directly, no DB/network involved)', () => {
  const { errorHandler } = require('../middleware/errorHandler');

  const mockRes = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
  };

  it('hides the stack when NODE_ENV=production', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    const res = mockRes();
    errorHandler(new Error('boom'), {}, res, () => {});
    const payload = res.json.mock.calls[0][0];
    expect(payload.success).toBe(false);
    expect(payload.error).toEqual({});
    process.env.NODE_ENV = originalEnv;
  });

  it('includes the stack outside production, to aid local debugging', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';
    const res = mockRes();
    errorHandler(new Error('boom'), {}, res, () => {});
    const payload = res.json.mock.calls[0][0];
    expect(payload.error.stack).toContain('boom');
    process.env.NODE_ENV = originalEnv;
  });
});

describe('Request validation (express-validator runs before any DB access)', () => {
  it('register rejects a weak password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'test@example.com',
      phone: '9999999999',
      password: 'weak',
      confirmPassword: 'weak',
    });
    expect(res.statusCode).toBe(422);
    expect(res.body.success).toBe(false);
  });

  it('register rejects mismatched passwords', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'test2@example.com',
      phone: '9999999999',
      password: 'StrongPass1',
      confirmPassword: 'Different1',
    });
    expect(res.statusCode).toBe(422);
  });

  it('register rejects an invalid email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'not-an-email',
      phone: '9999999999',
      password: 'StrongPass1',
      confirmPassword: 'StrongPass1',
    });
    expect(res.statusCode).toBe(422);
  });

  it('login rejects a missing password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'test@example.com' });
    expect(res.statusCode).toBe(422);
  });

  it('property routes authenticate before validating the body (protect() runs first in the middleware chain)', async () => {
    const jwt = require('jsonwebtoken');
    const ownerToken = jwt.sign({ id: '507f1f77bcf86cd799439012', role: 'OWNER' }, process.env.JWT_SECRET, { expiresIn: '1h' });
    const res = await request(app)
      .post('/api/properties')
      .set('Authorization', `Bearer ${ownerToken}`)
      .field('title', 'Test property')
      .field('description', 'A test description')
      .field('price', '-100')
      .field('area', '1000')
      .field('city', 'Jaipur')
      .field('state', 'Rajasthan')
      .field('propertyType', 'Apartment')
      .field('listingType', 'For Sale');
    // protect()'s user lookup runs first, by design (see propertyRoutes.js) —
    // before propertyValidation ever sees the negative price. This suite
    // doesn't require a database, so the outcome depends on whether
    // MONGO_URI happens to be reachable: 401 if reachable (id
    // 507f1f77bcf86cd799439012 genuinely doesn't exist), 500 if unreachable
    // (the lookup times out). Either way it must be a graceful JSON error,
    // never a crash or a hang — that's what this test verifies. The real
    // 422-from-a-negative-price path, with a genuine authenticated owner, is
    // covered directly in tests/validation.test.js (no DB needed there) and
    // implicitly in tests/integration.test.js's property-creation flow.
    expect([401, 500]).toContain(res.statusCode);
    expect(res.body.success).toBe(false);
  });
});

afterAll(async () => {
  await mongoose.disconnect().catch(() => {});
});
