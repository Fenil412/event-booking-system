import {
  auditLogsQuerySchema,
  dashboardEventsQuerySchema,
  dashboardRevenueQuerySchema,
} from '../../src/modules/admin/admin.validation.js';

describe('Phase 8 (Unit): Admin Dashboard Validation Schemas', () => {
  it('parses dashboard revenue query defaults and rejects invalid date range', () => {
    expect(dashboardRevenueQuerySchema.parse({})).toEqual({
      page: 1,
      limit: 20,
      sortBy: 'revenue',
      sortOrder: 'desc',
    });

    expect(
      dashboardRevenueQuerySchema.safeParse({
        startDate: '2026-12-10T00:00:00.000Z',
        endDate: '2026-12-01T00:00:00.000Z',
      }).success
    ).toBe(false);
  });

  it('parses dashboard events query defaults and filters', () => {
    expect(
      dashboardEventsQuerySchema.parse({
        page: '2',
        limit: '10',
        upcoming: 'true',
      })
    ).toEqual({
      page: 2,
      limit: 10,
      upcoming: true,
      sortBy: 'date',
      sortOrder: 'asc',
    });
  });

  it('parses audit log query filters and validates actorId UUID', () => {
    expect(auditLogsQuerySchema.parse({})).toEqual({
      page: 1,
      limit: 20,
      sortOrder: 'desc',
    });

    expect(
      auditLogsQuerySchema.safeParse({ actorId: 'not-a-uuid' }).success
    ).toBe(false);
  });
});
