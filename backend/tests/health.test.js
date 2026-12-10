import request from 'supertest';
import app from '../src/app.js';
import { disconnectDatabase } from '../src/config/database.js';

describe('Phase 1: Core App, Health & Error Handling', () => {
  afterAll(async () => {
    await disconnectDatabase();
  });

  describe('GET /api/health', () => {
    it('returns 200 with standard ApiResponse format and security headers', async () => {
      const response = await request(app).get('/api/health');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(
        expect.objectContaining({
          success: true,
          message: 'Service is healthy',
          data: expect.objectContaining({
            status: 'ok',
            environment: 'test',
            uptime: expect.any(Number),
            timestamp: expect.any(String),
            database: expect.objectContaining({
              status: expect.any(String),
            }),
          }),
        })
      );

      expect(response.headers['x-powered-by']).toBeUndefined();
      expect(response.headers['x-frame-options']).toBe('DENY');
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['content-security-policy']).toBeDefined();
      expect(response.headers['strict-transport-security']).toBeDefined();
    });
  });

  describe('404 & Malformed JSON Handling', () => {
    it('returns standardized 404 JSON for unknown routes', async () => {
      const response = await request(app).get('/api/unknown-endpoint');

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        success: false,
        message: 'Route not found: GET /api/unknown-endpoint',
        errors: [],
      });
    });

    it('returns 400 for malformed JSON body', async () => {
      const response = await request(app)
        .post('/api/health')
        .set('Content-Type', 'application/json')
        .send('{"invalidJson": ');

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        success: false,
        message: 'Malformed JSON request body',
        errors: [],
      });
    });

    it('blocks disallowed CORS origins', async () => {
      const response = await request(app)
        .get('/api/health')
        .set('Origin', 'https://malicious.example.com');

      expect(response.status).toBe(403);
      expect(response.body).toEqual({
        success: false,
        message: 'Origin not allowed by CORS',
        errors: [],
      });
    });
  });
});
