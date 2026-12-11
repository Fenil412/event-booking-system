import request from 'supertest';
import app from '../../src/app.js';
import { disconnectDatabase } from '../../src/config/database.js';

describe('Phase 11 (Integration): Swagger / OpenAPI Documentation', () => {
  afterAll(async () => {
    await disconnectDatabase();
  });

  it('serves complete OpenAPI JSON specification at /api-docs.json with cookie auth & all endpoints', async () => {
    const res = await request(app).get('/api-docs.json');

    expect(res.status).toBe(200);
    expect(res.body.openapi).toMatch(/^3\.0\./);
    expect(res.body.components?.securitySchemes?.cookieAuth).toEqual(
      expect.objectContaining({
        type: 'apiKey',
        in: 'cookie',
        name: 'accessToken',
      })
    );
    expect(res.body.components?.securitySchemes?.csrfToken).toEqual(
      expect.objectContaining({
        type: 'apiKey',
        in: 'header',
        name: 'X-CSRF-Token',
      })
    );

    const requiredPaths = [
      '/api/health',
      '/api/auth/csrf-token',
      '/api/auth/register',
      '/api/auth/login',
      '/api/auth/logout',
      '/api/auth/refresh',
      '/api/auth/me',
      '/api/users/me',
      '/api/admin/users',
      '/api/admin/users/{id}',
      '/api/admin/users/{id}/status',
      '/api/admin/users/{id}/role',
      '/api/events',
      '/api/events/search',
      '/api/events/{id}',
      '/api/events/{id}/add-seats',
      '/api/events/{id}/book',
      '/api/bookings/me',
      '/api/bookings/{id}',
      '/api/bookings/{id}/cancel',
      '/api/admin/bookings',
      '/api/admin/dashboard/stats',
      '/api/admin/dashboard/revenue',
      '/api/admin/dashboard/events',
      '/api/admin/audit-logs',
    ];

    for (const apiPath of requiredPaths) {
      expect(res.body.paths[apiPath]).toBeDefined();
    }
  });

  it('serves Swagger UI HTML at /api-docs/', async () => {
    const res = await request(app).get('/api-docs/');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/html');
    expect(res.text).toContain('id="swagger-ui"');
    expect(res.text).toContain('Event Ticket Booking System API Docs');
  });
});
