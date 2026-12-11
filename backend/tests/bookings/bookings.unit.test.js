import {
  bookEventSchema,
  bookingIdParamSchema,
  calculateBookingTotal,
  listBookingsQuerySchema,
} from '../../src/modules/bookings/bookings.validation.js';

describe('Phase 6 (Unit): Bookings Validation & Decimal Math', () => {
  it('validates positive integer ticket quantity and rejects zero, negative, float, and extra fields', () => {
    expect(bookEventSchema.parse({ tickets: 3 })).toEqual({ tickets: 3 });

    expect(bookEventSchema.safeParse({ tickets: 0 }).success).toBe(false);
    expect(bookEventSchema.safeParse({ tickets: -2 }).success).toBe(false);
    expect(bookEventSchema.safeParse({ tickets: 1.5 }).success).toBe(false);
    expect(bookEventSchema.safeParse({ tickets: '2' }).success).toBe(false);
    expect(
      bookEventSchema.safeParse({ tickets: 2, totalPrice: '1.00' }).success
    ).toBe(false);
  });

  it('validates bookingId UUID param and listing query defaults', () => {
    expect(
      bookingIdParamSchema.safeParse({
        id: '11111111-1111-4111-8111-111111111111',
      }).success
    ).toBe(true);
    expect(bookingIdParamSchema.safeParse({ id: 'invalid' }).success).toBe(false);

    expect(listBookingsQuerySchema.parse({})).toEqual({
      page: 1,
      limit: 20,
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
  });

  it('calculates exact fixed-precision total price without floating-point drift', () => {
    // Classic JS float trap: 0.1 + 0.2 = 0.30000000000000004; 19.99 * 3 = 59.97
    expect(calculateBookingTotal('19.99', 3)).toBe('59.97');
    expect(calculateBookingTotal('0.10', 3)).toBe('0.30');
    expect(calculateBookingTotal('100.55', 7)).toBe('703.85');
  });
});
