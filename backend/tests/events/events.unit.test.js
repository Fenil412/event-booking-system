import {
  addSeatsSchema,
  createEventSchema,
  eventIdParamSchema,
  searchEventsQuerySchema,
  updateEventSchema,
} from '../../src/modules/events/events.validation.js';

describe('Phase 5 (Unit): Events Validation Schemas', () => {
  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  it('validates a valid future event payload and formats monetary price', () => {
    const parsed = createEventSchema.parse({
      eventCode: ' evt-2026-001 ',
      name: 'NodeConf India',
      description: 'Annual Node.js developer conference',
      venue: 'Bengaluru Convention Center',
      category: 'Technology',
      date: futureDate,
      ticketPrice: '49.99',
      totalSeats: 200,
    });

    expect(parsed.eventCode).toBe('EVT-2026-001');
    expect(parsed.ticketPrice).toBe('49.99');
    expect(parsed.totalSeats).toBe(200);
    expect(parsed.availableSeats).toBe(200);
  });

  it('rejects past event dates, negative prices, and negative or invalid seats', () => {
    expect(
      createEventSchema.safeParse({
        eventCode: 'EVT-PAST',
        name: 'Past Event',
        description: 'Already happened',
        venue: 'Hall A',
        category: 'Music',
        date: pastDate,
        ticketPrice: 10,
        totalSeats: 50,
      }).success
    ).toBe(false);

    expect(
      createEventSchema.safeParse({
        eventCode: 'EVT-NEG-PRICE',
        name: 'Bad Price',
        description: 'Negative price test',
        venue: 'Hall A',
        category: 'Music',
        date: futureDate,
        ticketPrice: -5,
        totalSeats: 50,
      }).success
    ).toBe(false);

    expect(
      createEventSchema.safeParse({
        eventCode: 'EVT-BAD-SEATS',
        name: 'Bad Seats',
        description: 'Available > total',
        venue: 'Hall A',
        category: 'Music',
        date: futureDate,
        ticketPrice: 20,
        totalSeats: 10,
        availableSeats: 20,
      }).success
    ).toBe(false);
  });

  it('validates update, addSeats, UUID param, and search query schemas', () => {
    expect(
      eventIdParamSchema.safeParse({
        id: '11111111-1111-4111-8111-111111111111',
      }).success
    ).toBe(true);
    expect(eventIdParamSchema.safeParse({ id: 'bad-id' }).success).toBe(false);

    expect(updateEventSchema.safeParse({}).success).toBe(false);
    expect(updateEventSchema.safeParse({ availableSeats: 999 }).success).toBe(false);
    expect(updateEventSchema.safeParse({ venue: 'New Arena' }).success).toBe(true);

    expect(addSeatsSchema.safeParse({ seats: 0 }).success).toBe(false);
    expect(addSeatsSchema.safeParse({ seats: 25 }).success).toBe(true);

    const search = searchEventsQuerySchema.parse({
      name: 'Rock',
      venue: 'Mumbai',
      category: 'Music',
      minPrice: '10',
      maxPrice: '100',
      page: '2',
      limit: '5',
    });

    expect(search).toEqual(
      expect.objectContaining({
        name: 'Rock',
        venue: 'Mumbai',
        category: 'Music',
        minPrice: '10.00',
        maxPrice: '100.00',
        page: 2,
        limit: 5,
        sortBy: 'date',
        sortOrder: 'asc',
      })
    );

    expect(
      searchEventsQuerySchema.safeParse({ minPrice: '200', maxPrice: '50' }).success
    ).toBe(false);

    expect(
      searchEventsQuerySchema.safeParse({
        startDate: '2026-12-20T00:00:00.000Z',
        endDate: '2026-12-10T00:00:00.000Z',
      }).success
    ).toBe(false);

    expect(
      createEventSchema.safeParse({
        eventCode: 'EVT-BAD-DEC',
        name: 'Bad Decimal',
        description: 'More than 2 decimal places',
        venue: 'Hall A',
        category: 'Music',
        date: futureDate,
        ticketPrice: '12.345',
        totalSeats: 10,
      }).success
    ).toBe(false);
  });
});
