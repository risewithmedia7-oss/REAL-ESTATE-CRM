import jwt from 'jsonwebtoken';
import { describe, expect, it } from 'vitest';
import { authenticate, checkCompanyAccess } from '../middleware/auth.js';
import { normalizeDealStage } from '../constants/saas.js';
import { buildAuthPayload } from '../utils/authToken.js';
import { assertTenantAccess, buildTenantQuery, idsEqual } from '../utils/tenant.js';

describe('auth payload and tenant helpers', () => {
  it('builds JWT payloads with userId role and companyId', () => {
    const payload = buildAuthPayload(
      {
        _id: '507f1f77bcf86cd799439011',
        email: 'admin@example.com',
        role: 'admin',
        companyId: '507f1f77bcf86cd799439012',
      },
      'admin'
    );

    expect(payload.userId).toBe('507f1f77bcf86cd799439011');
    expect(payload.role).toBe('admin');
    expect(payload.companyId).toBe('507f1f77bcf86cd799439012');
    expect(payload.type).toBe('admin');
  });

  it('authenticate attaches normalized user and company context', () => {
    process.env.JWT_SECRET = 'test-secret';
    const token = jwt.sign(
      {
        id: '507f1f77bcf86cd799439011',
        email: 'admin@example.com',
        role: 'admin',
        type: 'admin',
        companyId: '507f1f77bcf86cd799439012',
      },
      process.env.JWT_SECRET
    );

    const req = {
      headers: { authorization: `Bearer ${token}` },
    };
    const res = {
      status: () => ({ json: () => undefined }),
    };
    let nextCalled = false;

    authenticate(req, res, () => {
      nextCalled = true;
    });

    expect(nextCalled).toBe(true);
    expect(req.user.userId).toBe('507f1f77bcf86cd799439011');
    expect(req.companyId).toBe('507f1f77bcf86cd799439012');
    expect(req.admin.id).toBe('507f1f77bcf86cd799439011');
  });

  it('enforces tenant isolation helpers', () => {
    const resource = { companyId: 'company-a' };

    expect(idsEqual('company-a', 'company-a')).toBe(true);
    expect(checkCompanyAccess(resource, 'company-a')).toBe(true);
    expect(buildTenantQuery('company-a', { status: 'Active' })).toEqual({
      status: 'Active',
      companyId: 'company-a',
    });
    expect(() => assertTenantAccess(resource, 'company-b')).toThrow('Access denied');
  });

  it('normalizes deal stage aliases to the production pipeline stages', () => {
    expect(normalizeDealStage('visited')).toBe('Visit');
    expect(normalizeDealStage('site visit scheduled')).toBe('Visit');
    expect(normalizeDealStage('closed')).toBe('Closed');
  });
});
