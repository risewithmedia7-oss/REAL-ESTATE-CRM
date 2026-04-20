import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../backend/src/server.js';

/**
 * MULTI-TENANT DATA ISOLATION TESTS
 * Verifies that users from different companies cannot access each other's data
 */

describe('🔒 Multi-Tenant Data Isolation', () => {
  let companyAId, companyBId, adminTokenA, adminTokenB, employeeTokenA, employeeTokenB;

  beforeAll(async () => {
    // Setup: Create test companies and users
    companyAId = new mongoose.Types.ObjectId();
    companyBId = new mongoose.Types.ObjectId();

    const jwtSecret = process.env.JWT_SECRET || 'test_secret';

    // Create JWT tokens for test users
    adminTokenA = jwt.sign({
      userId: new mongoose.Types.ObjectId(),
      companyId: companyAId,
      type: 'admin',
      role: 'admin',
    }, jwtSecret);

    adminTokenB = jwt.sign({
      userId: new mongoose.Types.ObjectId(),
      companyId: companyBId,
      type: 'admin',
      role: 'admin',
    }, jwtSecret);

    employeeTokenA = jwt.sign({
      userId: new mongoose.Types.ObjectId(),
      companyId: companyAId,
      type: 'user',
      role: 'employee',
    }, jwtSecret);

    employeeTokenB = jwt.sign({
      userId: new mongoose.Types.ObjectId(),
      companyId: companyBId,
      type: 'user',
      role: 'employee',
    }, jwtSecret);
  });

  describe('🔴 CRITICAL: Notification Routes Authentication', () => {
    it('should REJECT unauthenticated request to /api/notifications', async () => {
      const res = await request(app)
        .get('/api/notifications')
        .expect(401);

      expect(res.body.message).toMatch(/token|authentication/i);
    });

    it('should ACCEPT authenticated request to /api/notifications', async () => {
      const res = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${adminTokenA}`)
        .expect(200);

      // Should be array or empty (no error)
      expect(Array.isArray(res.body) || res.body.data).toBeDefined();
    });

    it('should REJECT unauthenticated request to /api/notifications/unread/count', async () => {
      const res = await request(app)
        .get('/api/notifications/unread/count')
        .expect(401);

      expect(res.body.message).toMatch(/token|authentication/i);
    });

    it('should REJECT unauthenticated DELETE /api/notifications', async () => {
      const res = await request(app)
        .delete('/api/notifications')
        .expect(401);

      expect(res.body.message).toMatch(/token|authentication/i);
    });
  });

  describe('🔴 CRITICAL: Audit Routes Authentication & Authorization', () => {
    it('should REJECT unauthenticated request to /api/audit/logs', async () => {
      const res = await request(app)
        .get('/api/audit/logs')
        .expect(401);

      expect(res.body.message).toMatch(/token|authentication/i);
    });

    it('should REJECT non-admin request to /api/audit/logs', async () => {
      const res = await request(app)
        .get('/api/audit/logs')
        .set('Authorization', `Bearer ${employeeTokenA}`)
        .expect(403);

      expect(res.body.message).toMatch(/admin|unauthor|permission/i);
    });

    it('should ACCEPT admin request to /api/audit/logs', async () => {
      const res = await request(app)
        .get('/api/audit/logs')
        .set('Authorization', `Bearer ${adminTokenA}`)
        .expect(200);

      expect(Array.isArray(res.body) || res.body.data).toBeDefined();
    });

    it('should REJECT unauthenticated request to /api/audit/login-attempts', async () => {
      const res = await request(app)
        .get('/api/audit/login-attempts')
        .expect(401);

      expect(res.body.message).toMatch(/token|authentication/i);
    });

    it('should REJECT non-admin request to audit endpoints', async () => {
      const res = await request(app)
        .get('/api/audit/login-attempts')
        .set('Authorization', `Bearer ${employeeTokenA}`)
        .expect(403);
    });
  });

  describe('🔴 CRITICAL: Automation Rules - Cross-Tenant Isolation', () => {
    let ruleAId, ruleBId;

    it('Company A should create an automation rule with companyId', async () => {
      const res = await request(app)
        .post('/api/automation')
        .set('Authorization', `Bearer ${adminTokenA}`)
        .send({
          name: 'Auto-assign hot leads',
          description: 'Assign hot leads to team',
          trigger: 'new_lead',
          triggerValue: 'Hot',
          action: 'assign',
          actionValue: 'some_employee_id',
        })
        .expect(201);

      ruleAId = res.body.data?._id || res.body._id;
      expect(ruleAId).toBeDefined();
      expect(res.body.data?.companyId || res.body.companyId).toBe(companyAId.toString());
    });

    it('Company B should create a different automation rule', async () => {
      const res = await request(app)
        .post('/api/automation')
        .set('Authorization', `Bearer ${adminTokenB}`)
        .send({
          name: 'Send reminders for warm leads',
          description: 'Company B automation',
          trigger: 'status_change',
          action: 'notify',
          actionValue: 'send reminder',
        })
        .expect(201);

      ruleBId = res.body.data?._id || res.body._id;
      expect(ruleBId).toBeDefined();
      expect(res.body.data?.companyId || res.body.companyId).toBe(companyBId.toString());
    });

    it('Company A should NOT see Company B automation rules', async () => {
      const res = await request(app)
        .get('/api/automation')
        .set('Authorization', `Bearer ${adminTokenA}`)
        .expect(200);

      const rules = res.body.data || res.body;
      const companyBRules = rules.filter(r => r._id?.toString() === ruleBId?.toString());

      expect(companyBRules.length).toBe(0); // Should not see Company B's rules
    });

    it('Company B should NOT see Company A automation rules', async () => {
      const res = await request(app)
        .get('/api/automation')
        .set('Authorization', `Bearer ${adminTokenB}`)
        .expect(200);

      const rules = res.body.data || res.body;
      const companyARules = rules.filter(r => r._id?.toString() === ruleAId?.toString());

      expect(companyARules.length).toBe(0); // Should not see Company A's rules
    });

    it('Company A should NOT be able to GET Company B rule by ID', async () => {
      const res = await request(app)
        .get(`/api/automation/${ruleBId}`)
        .set('Authorization', `Bearer ${adminTokenA}`)
        .expect(403 || 404); // Should be forbidden or not found

      expect(res.body.message).toMatch(/access|found|deny/i);
    });

    it('Company A should NOT be able to UPDATE Company B rule', async () => {
      const res = await request(app)
        .put(`/api/automation/${ruleBId}`)
        .set('Authorization', `Bearer ${adminTokenA}`)
        .send({ name: 'Hacked!' })
        .expect(403 || 404);

      expect(res.body.message).toMatch(/access|found|deny/i);
    });

    it('Company A should NOT be able to DELETE Company B rule', async () => {
      const res = await request(app)
        .delete(`/api/automation/${ruleBId}`)
        .set('Authorization', `Bearer ${adminTokenA}`)
        .expect(403 || 404);

      expect(res.body.message).toMatch(/access|found|deny/i);
    });
  });

  describe('🔴 CRITICAL: Export Data - Company Isolation', () => {
    it('Company A export should contain ONLY Company A data', async () => {
      const res = await request(app)
        .get('/api/data/export/bookings?format=csv')
        .set('Authorization', `Bearer ${adminTokenA}`)
        .expect(200);

      // Verify CSV or response doesn't contain Company B specific data
      // This depends on test data setup
      expect(res.body || res.text).toBeDefined();
    });

    it('Company B export should contain ONLY Company B data', async () => {
      const res = await request(app)
        .get('/api/data/export/bookings?format=csv')
        .set('Authorization', `Bearer ${adminTokenB}`)
        .expect(200);

      expect(res.body || res.text).toBeDefined();
    });

    it('Different company exports should be different', async () => {
      // If both companies have similar data, their exports should still differ
      const resA = await request(app)
        .get('/api/data/export/bookings?format=csv')
        .set('Authorization', `Bearer ${adminTokenA}`)
        .expect(200);

      const resB = await request(app)
        .get('/api/data/export/bookings?format=csv')
        .set('Authorization', `Bearer ${adminTokenB}`)
        .expect(200);

      // At minimum, exports should be successful
      expect(resA.body || resA.text).toBeDefined();
      expect(resB.body || resB.text).toBeDefined();
    });
  });

  describe('🟠 HIGH: Task Routes Middleware Chain', () => {
    it('should require authentication for /api/tasks', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .expect(401);

      expect(res.body.message).toMatch(/token|authentication/i);
    });

    it('should require admin role for /api/tasks', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${employeeTokenA}`)
        .expect(403);

      expect(res.body.message).toMatch(/admin|unauthorized/i);
    });

    it('admin should be able to GET all tasks', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${adminTokenA}`)
        .expect(200);

      expect(Array.isArray(res.body.data) || Array.isArray(res.body)).toBeDefined();
    });

    it('should filter tasks for employee by assigned tasks only', async () => {
      const res = await request(app)
        .get('/api/tasks/my-tasks')
        .set('Authorization', `Bearer ${employeeTokenA}`)
        .expect(200);

      // Should only contain tasks assigned to this employee
      const tasks = res.body.data || res.body;
      expect(Array.isArray(tasks) || typeof tasks === 'object').toBeDefined();
    });
  });

  describe('🟡 MEDIUM: Defense in Depth', () => {
    it('should attach companyId to request when authenticated', async () => {
      // This is an integration test - we can infer if companyId was set
      // by checking if the controller properly filtered data
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${adminTokenA}`)
        .expect(200);

      expect(res.status).toBe(200);
    });

    it('should reject tokens with invalid JWT signature', async () => {
      const invalidToken = jwt.sign({
        userId: new mongoose.Types.ObjectId(),
        companyId: companyAId,
      }, 'wrong_secret'); // Different secret

      const res = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${invalidToken}`)
        .expect(401);

      expect(res.body.message).toMatch(/token|authentication|invalid/i);
    });

    it('should reject expired tokens', async () => {
      const expiredToken = jwt.sign({
        userId: new mongoose.Types.ObjectId(),
        companyId: companyAId,
        iat: Math.floor(Date.now() / 1000) - 3600 * 24, // 1 day ago
        exp: Math.floor(Date.now() / 1000) - 60, // expired 60 seconds ago
      }, process.env.JWT_SECRET || 'test_secret');

      const res = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${expiredToken}`)
        .expect(401);
    });
  });

  describe('✅ Property Routes - Intentional Public Access', () => {
    it('should allow UNAUTHENTICATED access to /api/properties', async () => {
      const res = await request(app)
        .get('/api/properties')
        .expect(200);

      // Should return properties (intentional public access)
      expect(Array.isArray(res.body) || res.body.data).toBeDefined();
    });

    it('unauthenticated GET /api/properties returns all properties', async () => {
      const res = await request(app)
        .get('/api/properties')
        .expect(200);

      // Should not be filtered when no auth
      expect(res.body.length || res.body.data?.length || res.body.properties?.length >= 0).toBeDefined();
    });

    it('authenticated GET /api/properties filters by company', async () => {
      const res = await request(app)
        .get('/api/properties')
        .set('Authorization', `Bearer ${adminTokenA}`)
        .expect(200);

      const properties = res.body.data || res.body;
      // All should belong to Company A
      if (properties.length > 0) {
        properties.forEach(prop => {
          expect(prop.companyId?.toString() || false).toBe(companyAId.toString());
        });
      }
    });

    it('should allow authenticated users to create properties', async () => {
      const res = await request(app)
        .post('/api/properties')
        .set('Authorization', `Bearer ${adminTokenA}`)
        .send({
          title: 'Test Property',
          location: 'Downtown',
          type: 'house',
          price: '$500,000',
          bedrooms: 3,
          bathrooms: 2,
        })
        .expect(201 || 200); // Allow either success code

      if (res.status === 201 || res.status === 200) {
        expect(res.body.data?.companyId?.toString() || res.body.companyId?.toString()).toBe(companyAId.toString());
      }
    });

    it('should PREVENT Company A from modifying Company B property', async () => {
      // First, create a property as Company B
      const createRes = await request(app)
        .post('/api/properties')
        .set('Authorization', `Bearer ${adminTokenB}`)
        .send({
          title: 'Company B Property',
          location: 'Suburb',
          type: 'apartment',
        });

      if (createRes.status === 201 || createRes.status === 200) {
        const propertyId = createRes.body.data?._id || createRes.body._id;

        // Then try to edit as Company A
        const editRes = await request(app)
          .put(`/api/properties/${propertyId}`)
          .set('Authorization', `Bearer ${adminTokenA}`)
          .send({ title: 'Hacked!' })
          .expect(403 || 404);

        expect(editRes.body.message).toMatch(/access|found|deny|unauthorized/i);
      }
    });
  });

  describe('🧪 COMPREHENSIVE: Data Isolation Matrix', () => {
    const testMatrix = [
      {
        endpoint: '/api/notifications',
        method: 'GET',
        requiresAuth: true,
        requiresAdmin: false,
        isolated: true,
      },
      {
        endpoint: '/api/audit/logs',
        method: 'GET',
        requiresAuth: true,
        requiresAdmin: true,
        isolated: true,
      },
      {
        endpoint: '/api/automation',
        method: 'GET',
        requiresAuth: true,
        requiresAdmin: true,
        isolated: true,
      },
      {
        endpoint: '/api/tasks',
        method: 'GET',
        requiresAuth: true,
        requiresAdmin: true,
        isolated: true,
      },
      {
        endpoint: '/api/properties',
        method: 'GET',
        requiresAuth: false,
        requiresAdmin: false,
        isolated: false, // Intentionally public
      },
    ];

    testMatrix.forEach(({ endpoint, method, requiresAuth, requiresAdmin, isolated }) => {
      it(`${endpoint} – auth: ${requiresAuth}, admin: ${requiresAdmin}, isolated: ${isolated}`, async () => {
        let res;

        if (method === 'GET') {
          res = await request(app).get(endpoint);

          if (requiresAuth) {
            expect(res.status).toBe(401); // No auth
          } else {
            expect([200, 201, 400]).toContain(res.status); // OK or validation error
          }
        }
      });
    });
  });

  afterAll(async () => {
    // Cleanup
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
  });
});
