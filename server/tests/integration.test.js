const mongoose = require('mongoose');
const request = require('supertest');
require('dotenv').config();
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret_key';
const app = require('../app');
const User = require('../models/User');
const Property = require('../models/Property');
const Favorite = require('../models/Favorite');
const Inquiry = require('../models/Inquiry');
const Category = require('../models/Category');
const ContactMessage = require('../models/ContactMessage');

// These tests exercise real database reads/writes — registration, property
// CRUD, favorites, inquiries, admin moderation — end to end against
// MONGO_URI. They require an actual reachable MongoDB (or MongoDB-compatible)
// instance, unlike tests/app.test.js and tests/validation.test.js which run
// without one. Run via `npm run test:integration` (separate from the default
// `npm test`, which only runs the DB-independent suites).
//
// If MONGO_URI isn't reachable, this fails loudly with a clear message
// rather than silently skipping — a silent skip could look like "tests
// passed" when nothing was actually verified.
beforeAll(async () => {
  let guardTimer;
  const connectWithTimeout = Promise.race([
    mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 4000 }),
    new Promise((_, reject) => {
      guardTimer = setTimeout(() => reject(new Error('Manual 6000ms guard timeout')), 6000);
    }),
  ]);
  try {
    await connectWithTimeout;
  } catch (err) {
    throw new Error(
      `Could not reach MongoDB at MONGO_URI="${process.env.MONGO_URI}". ` +
        'These integration tests require a real, reachable database (see README → Setup). ' +
        `Original error: ${err.name}: ${err.message}`
    );
  } finally {
    clearTimeout(guardTimer);
  }
}, 8000);

afterAll(async () => {
  await mongoose.disconnect().catch(() => {});
});

const RUN_ID = Date.now();
const email = (label) => `it-${RUN_ID}-${label}@example.test`;

describe('Full auth lifecycle', () => {
  const creds = { name: 'Integration User', email: email('auth'), phone: '9000000001', password: 'TestPass1', confirmPassword: 'TestPass1' };
  let cookie;

  afterAll(async () => {
    await User.deleteOne({ email: creds.email });
  });

  it('rejects an attempt to register as ADMIN (422 — role is restricted at the validation layer)', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...creds, role: 'ADMIN' });
    expect(res.statusCode).toBe(422);
    const existing = await User.findOne({ email: creds.email });
    expect(existing).toBeNull();
  });

  it('registers a new USER successfully', async () => {
    const res = await request(app).post('/api/auth/register').send(creds);
    expect(res.statusCode).toBe(201);
    expect(res.body.data.user.role).toBe('USER');
    cookie = res.headers['set-cookie'];
  });

  it('rejects a duplicate email on register', async () => {
    const res = await request(app).post('/api/auth/register').send(creds);
    expect(res.statusCode).toBe(409);
  });

  it('logs in with the same credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: creds.email, password: creds.password });
    expect(res.statusCode).toBe(200);
    cookie = res.headers['set-cookie'];
  });

  it('rejects the wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: creds.email, password: 'WrongPass1' });
    expect(res.statusCode).toBe(401);
  });

  it('returns the current user from /me with a valid session', async () => {
    const res = await request(app).get('/api/auth/me').set('Cookie', cookie);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.email).toBe(creds.email);
  });

  it('logs out and invalidates the cookie', async () => {
    const res = await request(app).post('/api/auth/logout').set('Cookie', cookie);
    expect(res.statusCode).toBe(200);
    const me = await request(app).get('/api/auth/me').set('Cookie', res.headers['set-cookie']);
    expect(me.statusCode).toBe(401);
  });
});

describe('Password reset flow', () => {
  const creds = { name: 'Reset User', email: email('reset'), phone: '9000000002', password: 'TestPass1', confirmPassword: 'TestPass1' };

  beforeAll(async () => {
    await request(app).post('/api/auth/register').send(creds);
  });
  afterAll(async () => {
    await User.deleteOne({ email: creds.email });
  });

  it('issues a reset token and allows setting a new password with it', async () => {
    const forgot = await request(app).post('/api/auth/forgot-password').send({ email: creds.email });
    expect(forgot.statusCode).toBe(200);
    const token = forgot.body.data.resetToken;
    expect(typeof token).toBe('string');

    const reset = await request(app).put(`/api/auth/reset-password/${token}`).send({ password: 'NewPass1' });
    expect(reset.statusCode).toBe(200);

    const login = await request(app).post('/api/auth/login').send({ email: creds.email, password: 'NewPass1' });
    expect(login.statusCode).toBe(200);
  });

  it('does not reveal whether an email exists for an unknown address', async () => {
    const res = await request(app).post('/api/auth/forgot-password').send({ email: email('doesnotexist') });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.resetToken).toBeUndefined();
  });

  it('rejects an invalid/expired reset token', async () => {
    const res = await request(app).put('/api/auth/reset-password/not-a-real-token').send({ password: 'NewPass1' });
    expect(res.statusCode).toBe(400);
  });
});

describe('Property CRUD, ownership, favorites and inquiries', () => {
  let ownerA;
  let ownerB;
  let user;
  let admin;
  let propertyId;

  const registerAndLogin = async (payload) => {
    const res = await request(app).post('/api/auth/register').send(payload);
    return { id: res.body.data.user.id, cookie: res.headers['set-cookie'] };
  };

  beforeAll(async () => {
    ownerA = await registerAndLogin({ name: 'Owner A', email: email('ownerA'), phone: '9000000010', password: 'TestPass1', confirmPassword: 'TestPass1', role: 'OWNER' });
    ownerB = await registerAndLogin({ name: 'Owner B', email: email('ownerB'), phone: '9000000011', password: 'TestPass1', confirmPassword: 'TestPass1', role: 'OWNER' });
    user = await registerAndLogin({ name: 'Buyer', email: email('buyer'), phone: '9000000012', password: 'TestPass1', confirmPassword: 'TestPass1', role: 'USER' });

    // Promote a real admin directly via the DB (mirrors "admin created via
    // seed/controlled backend config", exactly as registration forbids it)
    const adminUser = await User.create({ name: 'Test Admin', email: email('admin'), phone: '9000000013', password: 'TestPass1', role: 'ADMIN' });
    const adminLogin = await request(app).post('/api/auth/login').send({ email: adminUser.email, password: 'TestPass1' });
    admin = { id: adminUser._id.toString(), cookie: adminLogin.headers['set-cookie'] };
  });

  afterAll(async () => {
    const ids = [email('ownerA'), email('ownerB'), email('buyer'), email('admin')];
    await User.deleteMany({ email: { $in: ids } });
    await Property.deleteMany({ title: /^Integration Suite/ });
    await Favorite.deleteMany({});
    await Inquiry.deleteMany({ $or: [{ message: /integration test/i }, { email: email('guest-inquiry') }] });
  });

  it('creates a property as OWNER (starts Pending, requires at least one image)', async () => {
    const noImage = await request(app)
      .post('/api/properties')
      .set('Cookie', ownerA.cookie)
      .field('title', 'Integration Suite Villa')
      .field('description', 'Created by the automated integration test suite.')
      .field('price', '5000000')
      .field('area', '1500')
      .field('city', 'Jaipur')
      .field('state', 'Rajasthan')
      .field('propertyType', 'Villa')
      .field('listingType', 'For Sale');
    expect(noImage.statusCode).toBe(422);

    const tinyJpeg = Buffer.from(
      '/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/2wBDAQMDAwQDBAgEBAgQCwkLEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBD/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAj/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=',
      'base64'
    );

    const res = await request(app)
      .post('/api/properties')
      .set('Cookie', ownerA.cookie)
      .field('title', 'Integration Suite Villa')
      .field('description', 'Created by the automated integration test suite.')
      .field('price', '5000000')
      .field('area', '1500')
      .field('city', 'Jaipur')
      .field('state', 'Rajasthan')
      .field('address', '1 Test Lane')
      .field('propertyType', 'Villa')
      .field('listingType', 'For Sale')
      .field('amenities', JSON.stringify(['Parking', 'Gym']))
      .attach('images', tinyJpeg, { filename: 'test.jpg', contentType: 'image/jpeg' });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.property.status).toBe('Pending');
    expect(res.body.data.property.images.length).toBe(1);
    propertyId = res.body.data.property._id;
  });

  it('does NOT show the property in public search while Pending', async () => {
    const res = await request(app).get('/api/properties').query({ search: 'Integration Suite' });
    expect(res.body.data.properties.find((p) => p._id === propertyId)).toBeUndefined();
  });

  it('blocks a different owner from editing or deleting it (403)', async () => {
    const editRes = await request(app).put(`/api/properties/${propertyId}`).set('Cookie', ownerB.cookie).field('title', 'Hijacked');
    expect(editRes.statusCode).toBe(403);
    const deleteRes = await request(app).delete(`/api/properties/${propertyId}`).set('Cookie', ownerB.cookie);
    expect(deleteRes.statusCode).toBe(403);
  });

  it('lets the real owner update their own property', async () => {
    const res = await request(app)
      .put(`/api/properties/${propertyId}`)
      .set('Cookie', ownerA.cookie)
      .field('title', 'Integration Suite Villa (Updated)')
      .field('price', '5500000');
    expect(res.statusCode).toBe(200);
    expect(res.body.data.property.title).toBe('Integration Suite Villa (Updated)');
    expect(res.body.data.property.price).toBe(5500000);
  });

  it('admin approves it, and it now appears in public search', async () => {
    const approve = await request(app).put(`/api/admin/properties/${propertyId}/approve`).set('Cookie', admin.cookie);
    expect(approve.statusCode).toBe(200);
    expect(approve.body.data.property.status).toBe('Approved');

    const search = await request(app).get('/api/properties').query({ search: 'Integration Suite' });
    expect(search.body.data.properties.some((p) => p._id === propertyId)).toBe(true);
  });

  it('a non-admin cannot approve/reject properties (403)', async () => {
    const res = await request(app).put(`/api/admin/properties/${propertyId}/reject`).set('Cookie', ownerB.cookie);
    expect(res.statusCode).toBe(403);
  });

  it('increments the view count on fetch', async () => {
    const before = (await request(app).get(`/api/properties/${propertyId}`)).body.data.property.views;
    const after = (await request(app).get(`/api/properties/${propertyId}`)).body.data.property.views;
    expect(after).toBe(before + 1);
  });

  it('favorites: add, block duplicate, list, remove, re-remove 404s', async () => {
    const add = await request(app).post(`/api/favorites/${propertyId}`).set('Cookie', user.cookie);
    expect(add.statusCode).toBe(201);

    const dup = await request(app).post(`/api/favorites/${propertyId}`).set('Cookie', user.cookie);
    expect(dup.statusCode).toBe(409);

    const list = await request(app).get('/api/favorites').set('Cookie', user.cookie);
    expect(list.body.data.favorites.some((f) => f.property._id === propertyId)).toBe(true);

    const remove = await request(app).delete(`/api/favorites/${propertyId}`).set('Cookie', user.cookie);
    expect(remove.statusCode).toBe(200);

    const removeAgain = await request(app).delete(`/api/favorites/${propertyId}`).set('Cookie', user.cookie);
    expect(removeAgain.statusCode).toBe(404);
  });

  it('inquiries: create, owner sees it, owner updates status, other users cannot', async () => {
    const create = await request(app)
      .post('/api/inquiries')
      .set('Cookie', user.cookie)
      .send({ propertyId, name: 'Buyer', email: email('buyer'), phone: '9000000012', message: 'Sent from the integration test suite, is this available?' });
    expect(create.statusCode).toBe(201);
    const inquiryId = create.body.data.inquiry._id;

    const ownerList = await request(app).get('/api/inquiries').set('Cookie', ownerA.cookie);
    expect(ownerList.body.data.inquiries.some((i) => i._id === inquiryId)).toBe(true);

    const wrongOwnerUpdate = await request(app).put(`/api/inquiries/${inquiryId}`).set('Cookie', ownerB.cookie).send({ status: 'Closed' });
    expect(wrongOwnerUpdate.statusCode).toBe(403);

    const update = await request(app).put(`/api/inquiries/${inquiryId}`).set('Cookie', ownerA.cookie).send({ status: 'Contacted' });
    expect(update.statusCode).toBe(200);
    expect(update.body.data.inquiry.status).toBe('Contacted');
  });

  it('inquiries: an anonymous visitor (no cookie, no auth header at all) can also send one', async () => {
    const guestEmail = email('guest-inquiry');
    const create = await request(app)
      .post('/api/inquiries')
      .send({ propertyId, name: 'Guest Visitor', email: guestEmail, phone: '9000000099', message: 'Sent with no session at all — is this property still available?' });
    expect(create.statusCode).toBe(201);
    expect(create.body.data.inquiry.user).toBeUndefined();
    const inquiryId = create.body.data.inquiry._id;

    // The real owner still receives it, exactly like a logged-in sender's inquiry
    const ownerList = await request(app).get('/api/inquiries').set('Cookie', ownerA.cookie);
    const found = ownerList.body.data.inquiries.find((i) => i._id === inquiryId);
    expect(found).toBeDefined();
    expect(found.name).toBe('Guest Visitor');
    expect(found.user).toBeFalsy();

    // But an anonymous sender has no session to list "their" inquiries from —
    // confirm this doesn't require auth in a way that would 500 or hang
    const listAsGuest = await request(app).get('/api/inquiries');
    expect(listAsGuest.statusCode).toBe(401);
  });

  it('admin can delete any property regardless of owner', async () => {
    const res = await request(app).delete(`/api/properties/${propertyId}`).set('Cookie', admin.cookie);
    expect(res.statusCode).toBe(200);
    const getRes = await request(app).get(`/api/properties/${propertyId}`);
    expect(getRes.statusCode).toBe(404);
  });
});

describe('Admin: dashboard, user moderation, categories', () => {
  let admin;
  let targetUser;

  beforeAll(async () => {
    const adminUser = await User.create({ name: 'Dash Admin', email: email('dashadmin'), phone: '9000000020', password: 'TestPass1', role: 'ADMIN' });
    const login = await request(app).post('/api/auth/login').send({ email: adminUser.email, password: 'TestPass1' });
    admin = { cookie: login.headers['set-cookie'] };

    const targetReg = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Moderation Target', email: email('modtarget'), phone: '9000000021', password: 'TestPass1', confirmPassword: 'TestPass1' });
    targetUser = { id: targetReg.body.data.user.id, email: email('modtarget') };
  });

  afterAll(async () => {
    await User.deleteMany({ email: { $in: [email('dashadmin'), email('modtarget')] } });
    await Category.deleteMany({ name: 'Integration Suite Category' });
  });

  it('dashboard returns real stats and all expected chart shapes', async () => {
    const res = await request(app).get('/api/admin/dashboard').set('Cookie', admin.cookie);
    expect(res.statusCode).toBe(200);
    const { stats, charts } = res.body.data;
    ['totalUsers', 'totalOwners', 'totalProperties', 'approvedProperties', 'pendingProperties', 'soldProperties', 'rentedProperties', 'totalInquiries'].forEach((key) => {
      expect(typeof stats[key]).toBe('number');
    });
    expect(Array.isArray(charts.propertiesByType)).toBe(true);
    expect(Array.isArray(charts.propertiesByCity)).toBe(true);
    expect(Array.isArray(charts.listingsByMonth)).toBe(true);
    expect(Array.isArray(charts.userRegistrations)).toBe(true);
    expect(Array.isArray(charts.approvedVsPending)).toBe(true);
  });

  it('blocks a user, who can then no longer log in, then unblocks them', async () => {
    const block = await request(app).put(`/api/admin/users/${targetUser.id}/block`).set('Cookie', admin.cookie);
    expect(block.statusCode).toBe(200);

    const blockedLogin = await request(app).post('/api/auth/login').send({ email: targetUser.email, password: 'TestPass1' });
    expect(blockedLogin.statusCode).toBe(403);

    const unblock = await request(app).put(`/api/admin/users/${targetUser.id}/unblock`).set('Cookie', admin.cookie);
    expect(unblock.statusCode).toBe(200);

    const okLogin = await request(app).post('/api/auth/login').send({ email: targetUser.email, password: 'TestPass1' });
    expect(okLogin.statusCode).toBe(200);
  });

  it('categories: create, update, delete (admin only)', async () => {
    const create = await request(app).post('/api/categories').set('Cookie', admin.cookie).send({ name: 'Integration Suite Category', description: 'x' });
    expect(create.statusCode).toBe(201);
    const id = create.body.data.category._id;

    const update = await request(app).put(`/api/categories/${id}`).set('Cookie', admin.cookie).send({ isActive: false });
    expect(update.statusCode).toBe(200);
    expect(update.body.data.category.isActive).toBe(false);

    const del = await request(app).delete(`/api/categories/${id}`).set('Cookie', admin.cookie);
    expect(del.statusCode).toBe(200);
  });

  it('admin accounts cannot be blocked or deleted through the API', async () => {
    const adminUser = await User.findOne({ email: email('dashadmin') });
    const block = await request(app).put(`/api/admin/users/${adminUser._id}/block`).set('Cookie', admin.cookie);
    expect(block.statusCode).toBe(400);
  });
});

describe('General contact form', () => {
  const contactEmail = email('contact');

  afterAll(async () => {
    await ContactMessage.deleteMany({ email: contactEmail });
  });

  it('accepts a valid submission and actually persists it', async () => {
    const res = await request(app)
      .post('/api/contact')
      .send({ name: 'Test Visitor', email: contactEmail, subject: 'Question', message: 'This message is definitely long enough to pass validation.' });
    expect(res.statusCode).toBe(201);

    const saved = await ContactMessage.findOne({ email: contactEmail });
    expect(saved).not.toBeNull();
    expect(saved.subject).toBe('Question');
  });

  it('rejects an invalid email and a too-short message', async () => {
    const res = await request(app).post('/api/contact').send({ name: 'X', email: 'not-an-email', subject: 'Hi', message: 'short' });
    expect(res.statusCode).toBe(422);
  });
});
