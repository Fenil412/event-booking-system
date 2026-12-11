const errorResponses = {
  BadRequest: {
    description: 'Bad Request',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
      },
    },
  },
  Unauthorized: {
    description: 'Unauthorized - Missing, expired, or invalid authentication cookie',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
      },
    },
  },
  Forbidden: {
    description: 'Forbidden - Insufficient role permissions, deactivated account, or invalid CSRF token',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
      },
    },
  },
  NotFound: {
    description: 'Resource Not Found',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
      },
    },
  },
  Conflict: {
    description: 'Conflict - Duplicate resource, insufficient seats, or invalid state transition',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
      },
    },
  },
  ValidationError: {
    description: 'Unprocessable Entity - Request validation failed',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
      },
    },
  },
  RateLimitExceeded: {
    description: 'Too Many Requests - Rate limit exceeded',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
      },
    },
  },
  InternalError: {
    description: 'Internal Server Error',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
      },
    },
  },
};

const uuidParam = (description) => ({
  name: 'id',
  in: 'path',
  required: true,
  description,
  schema: { type: 'string', format: 'uuid' },
});

const paginationParams = [
  { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
  { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 } },
];

const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Event Ticket Booking System API',
    version: '1.0.0',
    description:
      'Production-ready Event Ticket Booking System REST API with HTTP-only JWT cookie authentication, refresh token rotation, double-submit CSRF protection, RBAC (USER, ADMIN, SUPER_ADMIN), and PostgreSQL row-level locking for concurrent ticket booking and cancellation.',
  },
  servers: [
    {
      url: '/',
      description: 'Current API Server',
    },
  ],
  tags: [
    { name: 'Health', description: 'Service and database health checks' },
    { name: 'Auth', description: 'HTTP-only cookie JWT authentication and session rotation' },
    { name: 'Users', description: 'User profile and SUPER_ADMIN/ADMIN user management' },
    { name: 'Events', description: 'Event catalog, search, and admin event management' },
    { name: 'Bookings', description: 'Concurrency-safe ticket booking, history, and cancellation' },
    { name: 'Admin', description: 'Admin dashboard analytics and SUPER_ADMIN audit logs' },
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: 'accessToken',
        description: 'Short-lived JWT access token stored in an HTTP-only cookie.',
      },
      refreshCookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: 'refreshToken',
        description: 'Rotating JWT refresh token stored in an HTTP-only cookie.',
      },
      csrfToken: {
        type: 'apiKey',
        in: 'header',
        name: 'X-CSRF-Token',
        description: 'Double-submit CSRF token matching the csrfToken cookie on state-changing requests.',
      },
    },
    responses: errorResponses,
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Validation failed' },
          errors: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },
      Pagination: {
        type: 'object',
        properties: {
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 20 },
          total: { type: 'integer', example: 42 },
          totalPages: { type: 'integer', example: 3 },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string', example: 'Jane Doe' },
          email: { type: 'string', format: 'email', example: 'jane@example.com' },
          role: { type: 'string', enum: ['USER', 'ADMIN', 'SUPER_ADMIN'] },
          isActive: { type: 'boolean', example: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Event: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          eventCode: { type: 'string', example: 'EVT-2026-001' },
          name: { type: 'string', example: 'NodeConf India 2026' },
          description: { type: 'string', example: 'Annual Node.js developer summit' },
          venue: { type: 'string', example: 'Mumbai Convention Center' },
          category: { type: 'string', example: 'Technology' },
          date: { type: 'string', format: 'date-time' },
          ticketPrice: { type: 'string', example: '49.99', description: 'Fixed 2-decimal monetary string' },
          totalSeats: { type: 'integer', example: 200 },
          availableSeats: { type: 'integer', example: 175 },
          imageUrl: { type: 'string', format: 'uri', nullable: true, example: 'https://res.cloudinary.com/demo/image/upload/v1/incubyte/event.webp' },
          imagePublicId: { type: 'string', nullable: true, example: 'incubyte/event-cover' },
          createdById: { type: 'string', format: 'uuid', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Booking: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          userId: { type: 'string', format: 'uuid' },
          eventId: { type: 'string', format: 'uuid' },
          tickets: { type: 'integer', example: 2 },
          unitPrice: { type: 'string', example: '49.99' },
          totalPrice: { type: 'string', example: '99.98' },
          status: { type: 'string', enum: ['CONFIRMED', 'CANCELLED'] },
          bookedAt: { type: 'string', format: 'date-time' },
          cancelledAt: { type: 'string', format: 'date-time', nullable: true },
          event: { $ref: '#/components/schemas/Event' },
        },
      },
      AuditLog: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          actorId: { type: 'string', format: 'uuid', nullable: true },
          action: { type: 'string', example: 'BOOKING_CREATED' },
          entityType: { type: 'string', example: 'Booking' },
          entityId: { type: 'string' },
          metadata: { type: 'object' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Check API and PostgreSQL health status',
        description: 'Public health check endpoint (no auth required).',
        responses: {
          200: { description: 'Service is healthy' },
          500: { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/api/auth/csrf-token': {
      get: {
        tags: ['Auth'],
        summary: 'Issue CSRF double-submit token cookie',
        description: 'Public endpoint returning a CSRF token and setting the csrfToken cookie.',
        responses: { 200: { description: 'CSRF token issued' } },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a USER, or key-verified ADMIN / SUPER_ADMIN account',
        description: 'Public registration defaults to USER. Registering as ADMIN or SUPER_ADMIN requires a matching server-configured registrationKey verified in constant time. Sets HTTP-only accessToken and refreshToken cookies.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', example: 'Jane Doe' },
                  email: { type: 'string', format: 'email', example: 'jane@example.com' },
                  password: { type: 'string', minLength: 8, example: 'StrongPassword123!' },
                  role: { type: 'string', enum: ['USER', 'ADMIN', 'SUPER_ADMIN'], example: 'USER' },
                  registrationKey: {
                    type: 'string',
                    description: 'Required secret authorization key when role is ADMIN or SUPER_ADMIN.',
                  },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'User registered successfully' },
          403: { $ref: '#/components/responses/Forbidden' },
          409: { $ref: '#/components/responses/Conflict' },
          422: { $ref: '#/components/responses/ValidationError' },
          429: { $ref: '#/components/responses/RateLimitExceeded' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Authenticate user and issue HTTP-only JWT cookies',
        description: 'Public login endpoint. Sets accessToken, refreshToken, and csrfToken cookies.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'jane@example.com' },
                  password: { type: 'string', example: 'StrongPassword123!' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Login successful' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          422: { $ref: '#/components/responses/ValidationError' },
          429: { $ref: '#/components/responses/RateLimitExceeded' },
        },
      },
    },
    '/api/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Rotate refresh token and issue new access/refresh cookies',
        description: 'Requires refreshToken cookie and matching X-CSRF-Token header. Detects refresh token reuse and revokes all active sessions.',
        security: [{ refreshCookieAuth: [], csrfToken: [] }],
        responses: {
          200: { description: 'Session refreshed successfully' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
    '/api/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Revoke refresh token and clear authentication cookies',
        description: 'Requires matching X-CSRF-Token when auth cookies are present.',
        security: [{ cookieAuth: [], csrfToken: [] }],
        responses: {
          200: { description: 'Logged out successfully' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get authenticated user session profile',
        description: 'Role: USER, ADMIN, SUPER_ADMIN.',
        security: [{ cookieAuth: [] }],
        responses: {
          200: { description: 'Authenticated user retrieved' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
    '/api/users/me': {
      get: {
        tags: ['Users'],
        summary: 'Get own user profile',
        description: 'Role: USER, ADMIN, SUPER_ADMIN.',
        security: [{ cookieAuth: [] }],
        responses: {
          200: { description: 'Profile retrieved successfully' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      put: {
        tags: ['Users'],
        summary: 'Update own permitted profile fields (name, email)',
        description: 'Role: USER, ADMIN, SUPER_ADMIN. Rejects role or isActive changes.',
        security: [{ cookieAuth: [], csrfToken: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string', example: 'Jane Updated' },
                  email: { type: 'string', format: 'email', example: 'jane.new@example.com' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Profile updated successfully' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          409: { $ref: '#/components/responses/Conflict' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
    },
    '/api/admin/users': {
      get: {
        tags: ['Users'],
        summary: 'List registered users with pagination and filters',
        description: 'Role: ADMIN, SUPER_ADMIN.',
        security: [{ cookieAuth: [] }],
        parameters: [
          ...paginationParams,
          { name: 'role', in: 'query', schema: { type: 'string', enum: ['USER', 'ADMIN', 'SUPER_ADMIN'] } },
          { name: 'isActive', in: 'query', schema: { type: 'string', enum: ['true', 'false'] } },
          { name: 'q', in: 'query', schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Users retrieved successfully' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
      post: {
        tags: ['Users'],
        summary: 'Create a managed USER, ADMIN, or SUPER_ADMIN account',
        description: 'Role: SUPER_ADMIN only.',
        security: [{ cookieAuth: [], csrfToken: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password', 'role'],
                properties: {
                  name: { type: 'string', example: 'Event Admin' },
                  email: { type: 'string', format: 'email', example: 'admin2@example.com' },
                  password: { type: 'string', example: 'StrongPassword123!' },
                  role: { type: 'string', enum: ['USER', 'ADMIN', 'SUPER_ADMIN'] },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'User account created successfully' },
          403: { $ref: '#/components/responses/Forbidden' },
          409: { $ref: '#/components/responses/Conflict' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
    },
    '/api/admin/users/{id}': {
      get: {
        tags: ['Users'],
        summary: 'Get user details by ID',
        description: 'Role: ADMIN, SUPER_ADMIN.',
        security: [{ cookieAuth: [] }],
        parameters: [uuidParam('User UUID')],
        responses: {
          200: { description: 'User retrieved successfully' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
    },
    '/api/admin/users/{id}/status': {
      patch: {
        tags: ['Users'],
        summary: 'Activate or deactivate a user account',
        description: 'Role: SUPER_ADMIN only. Deactivating revokes all active refresh tokens.',
        security: [{ cookieAuth: [], csrfToken: [] }],
        parameters: [uuidParam('User UUID')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['isActive'],
                properties: { isActive: { type: 'boolean', example: false } },
              },
            },
          },
        },
        responses: {
          200: { description: 'User status updated successfully' },
          400: { $ref: '#/components/responses/BadRequest' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/api/admin/users/{id}/role': {
      patch: {
        tags: ['Users'],
        summary: 'Change a user role',
        description: 'Role: SUPER_ADMIN only.',
        security: [{ cookieAuth: [], csrfToken: [] }],
        parameters: [uuidParam('User UUID')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['role'],
                properties: { role: { type: 'string', enum: ['USER', 'ADMIN', 'SUPER_ADMIN'] } },
              },
            },
          },
        },
        responses: {
          200: { description: 'User role updated successfully' },
          400: { $ref: '#/components/responses/BadRequest' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/api/events': {
      get: {
        tags: ['Events'],
        summary: 'List events with pagination and sorting',
        description: 'Public endpoint.',
        parameters: [
          ...paginationParams,
          { name: 'upcoming', in: 'query', schema: { type: 'string', enum: ['true', 'false'] } },
          { name: 'sortBy', in: 'query', schema: { type: 'string', enum: ['date', 'ticketPrice', 'name', 'createdAt', 'availableSeats'] } },
          { name: 'sortOrder', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'] } },
        ],
        responses: { 200: { description: 'Events retrieved successfully' } },
      },
      post: {
        tags: ['Events'],
        summary: 'Create a new event',
        description: 'Role: ADMIN, SUPER_ADMIN.',
        security: [{ cookieAuth: [], csrfToken: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['eventCode', 'name', 'description', 'venue', 'category', 'date', 'ticketPrice', 'totalSeats'],
                properties: {
                  eventCode: { type: 'string', example: 'EVT-2026-001' },
                  name: { type: 'string', example: 'NodeConf India 2026' },
                  description: { type: 'string', example: 'Annual Node.js conference' },
                  venue: { type: 'string', example: 'Mumbai Expo' },
                  category: { type: 'string', example: 'Technology' },
                  date: { type: 'string', format: 'date-time', example: '2027-05-10T18:00:00.000Z' },
                  ticketPrice: { type: 'string', example: '49.99' },
                  totalSeats: { type: 'integer', example: 250 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Event created successfully' },
          403: { $ref: '#/components/responses/Forbidden' },
          409: { $ref: '#/components/responses/Conflict' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
    },
    '/api/events/search': {
      get: {
        tags: ['Events'],
        summary: 'Search and filter events by name, venue, category, date range, and price range',
        description: 'Public endpoint.',
        parameters: [
          ...paginationParams,
          { name: 'q', in: 'query', schema: { type: 'string' } },
          { name: 'name', in: 'query', schema: { type: 'string' } },
          { name: 'venue', in: 'query', schema: { type: 'string' } },
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'startDate', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'endDate', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'minPrice', in: 'query', schema: { type: 'string' } },
          { name: 'maxPrice', in: 'query', schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Events search completed' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
    },
    '/api/events/{id}': {
      get: {
        tags: ['Events'],
        summary: 'Get event details by ID',
        description: 'Public endpoint.',
        parameters: [uuidParam('Event UUID')],
        responses: {
          200: { description: 'Event retrieved successfully' },
          404: { $ref: '#/components/responses/NotFound' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
      put: {
        tags: ['Events'],
        summary: 'Update event details',
        description: 'Role: ADMIN, SUPER_ADMIN.',
        security: [{ cookieAuth: [], csrfToken: [] }],
        parameters: [uuidParam('Event UUID')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  description: { type: 'string' },
                  venue: { type: 'string' },
                  category: { type: 'string' },
                  date: { type: 'string', format: 'date-time' },
                  ticketPrice: { type: 'string' },
                  totalSeats: { type: 'integer' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Event updated successfully' },
          400: { $ref: '#/components/responses/BadRequest' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          409: { $ref: '#/components/responses/Conflict' },
        },
      },
      delete: {
        tags: ['Events'],
        summary: 'Delete an unbooked event',
        description: 'Role: ADMIN, SUPER_ADMIN. Returns 409 if bookings exist.',
        security: [{ cookieAuth: [], csrfToken: [] }],
        parameters: [uuidParam('Event UUID')],
        responses: {
          200: { description: 'Event deleted successfully' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          409: { $ref: '#/components/responses/Conflict' },
        },
      },
    },
    '/api/events/{id}/add-seats': {
      post: {
        tags: ['Events'],
        summary: 'Atomically add seats to an existing event',
        description: 'Role: ADMIN, SUPER_ADMIN.',
        security: [{ cookieAuth: [], csrfToken: [] }],
        parameters: [uuidParam('Event UUID')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['seats'],
                properties: { seats: { type: 'integer', minimum: 1, example: 50 } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Seats added successfully' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
    },
    '/api/events/{id}/book': {
      post: {
        tags: ['Bookings'],
        summary: 'Book tickets for an upcoming event with row-level concurrency protection',
        description: 'Role: USER, ADMIN, SUPER_ADMIN. Acquires PostgreSQL FOR UPDATE lock and computes exact Decimal totalPrice on backend.',
        security: [{ cookieAuth: [], csrfToken: [] }],
        parameters: [uuidParam('Event UUID')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['tickets'],
                properties: { tickets: { type: 'integer', minimum: 1, example: 2 } },
              },
            },
          },
        },
        responses: {
          201: { description: 'Tickets booked successfully' },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
          409: { $ref: '#/components/responses/Conflict' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
    },
    '/api/bookings/me': {
      get: {
        tags: ['Bookings'],
        summary: 'Get authenticated user booking history',
        description: 'Role: USER, ADMIN, SUPER_ADMIN.',
        security: [{ cookieAuth: [] }],
        parameters: [
          ...paginationParams,
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['CONFIRMED', 'CANCELLED'] } },
        ],
        responses: {
          200: { description: 'Bookings retrieved successfully' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/api/bookings/{id}': {
      get: {
        tags: ['Bookings'],
        summary: 'Get booking details by ID',
        description: 'Role: Booking owner or ADMIN/SUPER_ADMIN.',
        security: [{ cookieAuth: [] }],
        parameters: [uuidParam('Booking UUID')],
        responses: {
          200: { description: 'Booking retrieved successfully' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/api/bookings/{id}/cancel': {
      post: {
        tags: ['Bookings'],
        summary: 'Cancel own booking before event starts and restore seats atomically',
        description: 'Strict owner-only endpoint (admins cannot cancel another user booking via this endpoint).',
        security: [{ cookieAuth: [], csrfToken: [] }],
        parameters: [uuidParam('Booking UUID')],
        responses: {
          200: { description: 'Booking cancelled successfully' },
          400: { $ref: '#/components/responses/BadRequest' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          409: { $ref: '#/components/responses/Conflict' },
        },
      },
    },
    '/api/admin/bookings': {
      get: {
        tags: ['Bookings'],
        summary: 'List all bookings across users',
        description: 'Role: ADMIN, SUPER_ADMIN.',
        security: [{ cookieAuth: [] }],
        parameters: [
          ...paginationParams,
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['CONFIRMED', 'CANCELLED'] } },
          { name: 'eventId', in: 'query', schema: { type: 'string', format: 'uuid' } },
          { name: 'userId', in: 'query', schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          200: { description: 'All bookings retrieved successfully' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
    '/api/admin/dashboard/stats': {
      get: {
        tags: ['Admin'],
        summary: 'Get platform-wide booking, user, event, and revenue statistics',
        description: 'Role: ADMIN, SUPER_ADMIN.',
        security: [{ cookieAuth: [] }],
        responses: {
          200: { description: 'Dashboard statistics retrieved successfully' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
    '/api/admin/dashboard/revenue': {
      get: {
        tags: ['Admin'],
        summary: 'Get event-wise revenue breakdown',
        description: 'Role: ADMIN, SUPER_ADMIN.',
        security: [{ cookieAuth: [] }],
        parameters: [
          ...paginationParams,
          { name: 'startDate', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'endDate', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'sortBy', in: 'query', schema: { type: 'string', enum: ['revenue', 'ticketsSold', 'date', 'name'] } },
          { name: 'sortOrder', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'] } },
        ],
        responses: {
          200: { description: 'Event-wise revenue retrieved successfully' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
    '/api/admin/dashboard/events': {
      get: {
        tags: ['Admin'],
        summary: 'List all events with booking and revenue metrics for admins',
        description: 'Role: ADMIN, SUPER_ADMIN.',
        security: [{ cookieAuth: [] }],
        parameters: [
          ...paginationParams,
          { name: 'upcoming', in: 'query', schema: { type: 'string', enum: ['true', 'false'] } },
          { name: 'category', in: 'query', schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Dashboard events retrieved successfully' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
    '/api/admin/audit-logs': {
      get: {
        tags: ['Admin'],
        summary: 'Query administrative and system activity audit logs',
        description: 'Role: SUPER_ADMIN only.',
        security: [{ cookieAuth: [] }],
        parameters: [
          ...paginationParams,
          { name: 'action', in: 'query', schema: { type: 'string' } },
          { name: 'entityType', in: 'query', schema: { type: 'string' } },
          { name: 'actorId', in: 'query', schema: { type: 'string', format: 'uuid' } },
          { name: 'startDate', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'endDate', in: 'query', schema: { type: 'string', format: 'date-time' } },
        ],
        responses: {
          200: { description: 'Audit logs retrieved successfully' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
  },
};

export default openApiSpec;
