# Requirements Document

## Introduction

The Event Ticket Booking System is a secure, production-quality backend REST API that enables users to browse events, book tickets, and manage reservations. The system implements role-based access control (RBAC) with three user roles (USER, ADMIN, SUPER_ADMIN), secure authentication using JWT tokens with HTTP-only cookies, and concurrent booking protection to prevent overbooking. Built with Node.js, Express.js, PostgreSQL via Supabase, and Prisma ORM, the system follows Test-Driven Development (TDD) methodology with comprehensive test coverage.

## Glossary

- **System**: The Event Ticket Booking System backend REST API
- **User**: An authenticated person with a registered account in the system
- **Guest**: An unauthenticated person browsing public endpoints
- **USER_Role**: A role permitting event browsing, ticket booking, and personal booking management
- **ADMIN_Role**: A role with USER_Role permissions plus event management and all bookings visibility
- **SUPER_ADMIN_Role**: A role with ADMIN_Role permissions plus user management and audit log access
- **Authentication_Service**: The subsystem responsible for user authentication and token management
- **Booking_Service**: The subsystem responsible for ticket booking and concurrent booking protection
- **Event_Service**: The subsystem responsible for event CRUD operations
- **RBAC_Middleware**: The subsystem responsible for role-based access control enforcement
- **Token**: A JSON Web Token (JWT) used for authentication
- **Refresh_Token**: A long-lived token used to obtain new access tokens
- **HTTP_Only_Cookie**: A cookie with HttpOnly flag preventing JavaScript access
- **Transaction**: A PostgreSQL database transaction ensuring atomic operations
- **Row_Level_Lock**: A PostgreSQL lock mechanism preventing concurrent modification of a specific row
- **Decimal_Type**: A fixed-precision numeric type for monetary values
- **Overbooking**: A condition where more tickets are sold than available
- **Audit_Log**: A record of significant system actions for compliance and security monitoring
- **CSRF_Token**: A token used to prevent Cross-Site Request Forgery attacks
- **Rate_Limiter**: A mechanism that restricts the number of requests from a client within a time window
- **Service_Role_Key**: A privileged Supabase key with database admin access that must never be exposed to frontend
- **Pagination**: A mechanism to split large result sets into pages
- **TDD_Cycle**: The Red-Green-Refactor cycle requiring failing test, implementation, then refactoring
- **Parser**: A component that converts text format into structured data
- **Pretty_Printer**: A component that formats structured data into human-readable text
- **Validator**: A component that verifies data conforms to defined schemas

## Requirements

### Requirement 1: User Registration

**User Story:** As a guest, I want to register for an account, so that I can book event tickets.

#### Acceptance Criteria

1. WHEN a registration request is received with valid email and password, THE Authentication_Service SHALL create a new user account with USER_Role
2. WHEN a registration request is received with an email that already exists, THE Authentication_Service SHALL return an error indicating duplicate email
3. WHEN a registration request is received with invalid email format, THE Validator SHALL return an error indicating invalid email
4. WHEN a registration request is received with password shorter than 8 characters, THE Validator SHALL return an error indicating insufficient password length
5. THE Authentication_Service SHALL hash passwords using bcrypt before storing in database
6. WHEN a user account is created, THE System SHALL set role to USER_Role regardless of any role value in request body
7. FOR ALL valid registration requests, parsing request data then validating SHALL produce consistent validation results (idempotence property)

### Requirement 2: User Authentication

**User Story:** As a user, I want to log in to my account, so that I can access protected features.

#### Acceptance Criteria

1. WHEN login credentials are valid, THE Authentication_Service SHALL generate an access token and refresh token
2. WHEN login credentials are valid, THE Authentication_Service SHALL store the access token in an HTTP_Only_Cookie
3. WHEN login credentials are valid, THE Authentication_Service SHALL store the refresh token in an HTTP_Only_Cookie
4. WHEN login credentials are invalid, THE Authentication_Service SHALL return an authentication error within 200ms to prevent timing attacks
5. WHEN a valid login occurs, THE Authentication_Service SHALL store the Refresh_Token in the database with expiration timestamp
6. THE Authentication_Service SHALL set Secure flag on cookies when running in production environment
7. THE Authentication_Service SHALL set SameSite attribute to 'Strict' on authentication cookies

### Requirement 3: Token Refresh

**User Story:** As a user, I want my session to remain active, so that I don't have to repeatedly log in.

#### Acceptance Criteria

1. WHEN a valid Refresh_Token is provided, THE Authentication_Service SHALL generate a new access token
2. WHEN a valid Refresh_Token is provided, THE Authentication_Service SHALL generate a new Refresh_Token and invalidate the old one (rotation)
3. WHEN an expired Refresh_Token is provided, THE Authentication_Service SHALL return an authentication error
4. WHEN a Refresh_Token that does not exist in database is provided, THE Authentication_Service SHALL return an authentication error
5. WHEN token rotation occurs, THE Authentication_Service SHALL store the new Refresh_Token in database within a Transaction
6. IF a Refresh_Token is reused after rotation, THEN THE Authentication_Service SHALL invalidate all tokens for that user

### Requirement 4: User Logout

**User Story:** As a user, I want to log out of my account, so that my session is terminated.

#### Acceptance Criteria

1. WHEN a logout request is received, THE Authentication_Service SHALL invalidate the user's Refresh_Token in database
2. WHEN a logout request is received, THE Authentication_Service SHALL clear authentication cookies
3. WHEN logout completes, THE System SHALL prevent the invalidated Refresh_Token from generating new access tokens
4. THE Authentication_Service SHALL complete logout within a Transaction to ensure atomicity

### Requirement 5: Role-Based Access Control

**User Story:** As a system administrator, I want different user roles to have different permissions, so that system access is properly controlled.

#### Acceptance Criteria

1. WHEN a request is received for a protected endpoint, THE RBAC_Middleware SHALL verify the user's role from the database
2. WHEN a USER_Role attempts to access ADMIN_Role endpoint, THE RBAC_Middleware SHALL return an authorization error
3. WHEN an ADMIN_Role attempts to access SUPER_ADMIN_Role endpoint, THE RBAC_Middleware SHALL return an authorization error
4. THE RBAC_Middleware SHALL never trust role information from request headers or tokens without database verification
5. WHEN role verification occurs, THE RBAC_Middleware SHALL complete database query within 50ms
6. FOR ALL role verification requests, the same user role SHALL produce the same access decision (idempotence property)

### Requirement 6: User Role Management

**User Story:** As a super administrator, I want to change user roles, so that I can grant or revoke administrative privileges.

#### Acceptance Criteria

1. WHERE the requesting user has SUPER_ADMIN_Role, THE System SHALL allow changing any user's role
2. WHEN a user without SUPER_ADMIN_Role attempts to change roles, THE RBAC_Middleware SHALL return an authorization error
3. WHEN a role change occurs, THE System SHALL create an Audit_Log entry recording the action
4. THE System SHALL prevent role changes via public registration endpoint
5. WHEN a role change is processed, THE System SHALL validate that the new role is one of USER_Role, ADMIN_Role, or SUPER_ADMIN_Role

### Requirement 7: Event Creation and Management

**User Story:** As an administrator, I want to create and manage events, so that users can book tickets.

#### Acceptance Criteria

1. WHERE the user has ADMIN_Role or SUPER_ADMIN_Role, THE Event_Service SHALL allow creating new events
2. WHEN an event is created, THE Event_Service SHALL validate that event_date is in the future
3. WHEN an event is created, THE Event_Service SHALL validate that available_tickets is a positive integer
4. WHEN an event is created, THE Event_Service SHALL store ticket_price using Decimal_Type
5. WHEN an event is created, THE Event_Service SHALL record created_by with the creating user's ID
6. WHERE the user has ADMIN_Role or SUPER_ADMIN_Role, THE Event_Service SHALL allow updating existing events
7. WHERE the user has ADMIN_Role or SUPER_ADMIN_Role, THE Event_Service SHALL allow deleting events
8. WHEN an event update occurs, THE Event_Service SHALL create an Audit_Log entry

### Requirement 8: Public Event Browsing

**User Story:** As a guest, I want to browse available events, so that I can decide which tickets to purchase.

#### Acceptance Criteria

1. THE Event_Service SHALL allow unauthenticated access to event listing endpoint
2. WHEN event listing is requested, THE Event_Service SHALL support Pagination with configurable page size
3. WHEN event listing is requested with filter parameters, THE Event_Service SHALL return events matching all specified filters
4. WHEN a specific event is requested by ID, THE Event_Service SHALL return complete event details
5. THE Event_Service SHALL return events ordered by event_date ascending by default
6. THE Event_Service SHALL complete event listing queries within 500ms

### Requirement 9: Ticket Booking with Concurrent Protection

**User Story:** As a user, I want to book tickets for an event, so that I can attend.

#### Acceptance Criteria

1. WHEN a booking request is received, THE Booking_Service SHALL verify ticket availability within a Transaction with Row_Level_Lock
2. WHEN sufficient tickets are available, THE Booking_Service SHALL decrement available_tickets atomically
3. WHEN insufficient tickets are available, THE Booking_Service SHALL return an error indicating sold out
4. WHEN a booking is created, THE Booking_Service SHALL calculate total_price as quantity multiplied by ticket_price using Decimal_Type
5. WHEN concurrent bookings for the same event occur, THE Booking_Service SHALL prevent Overbooking using Row_Level_Lock
6. WHEN a booking transaction fails, THE Booking_Service SHALL rollback all changes including ticket availability
7. WHEN a booking is created, THE System SHALL set booking status to 'confirmed'
8. FOR ALL valid bookings, the sum of booking quantities SHALL never exceed initial available_tickets minus cancelled bookings (invariant property)

### Requirement 10: Booking Cancellation

**User Story:** As a user, I want to cancel my booking, so that I can get a refund and free up tickets.

#### Acceptance Criteria

1. WHEN a booking cancellation is requested by the booking owner, THE Booking_Service SHALL update booking status to 'cancelled'
2. WHEN a booking is cancelled, THE Booking_Service SHALL increment event available_tickets by the booking quantity
3. WHEN a booking cancellation occurs, THE Booking_Service SHALL complete all updates within a Transaction
4. WHERE the user has ADMIN_Role or SUPER_ADMIN_Role, THE Booking_Service SHALL allow cancelling any booking
5. WHEN a user without ADMIN_Role attempts to cancel another user's booking, THE RBAC_Middleware SHALL return an authorization error
6. IF a booking is already cancelled, THEN THE Booking_Service SHALL return an error indicating invalid state

### Requirement 11: Booking Retrieval

**User Story:** As a user, I want to view my bookings, so that I can track my ticket purchases.

#### Acceptance Criteria

1. WHEN a USER_Role requests bookings, THE Booking_Service SHALL return only bookings belonging to that user
2. WHERE the user has ADMIN_Role or SUPER_ADMIN_Role, THE Booking_Service SHALL return all bookings when requested
3. WHEN a specific booking is requested by ID, THE Booking_Service SHALL verify the requesting user owns the booking or has ADMIN_Role
4. THE Booking_Service SHALL include complete event details in booking responses
5. THE Booking_Service SHALL support Pagination for booking lists

### Requirement 12: Security - HTTP-Only Cookies

**User Story:** As a security officer, I want authentication tokens stored in HTTP-only cookies, so that they cannot be accessed by JavaScript and are protected from XSS attacks.

#### Acceptance Criteria

1. THE Authentication_Service SHALL store access tokens exclusively in HTTP_Only_Cookie
2. THE Authentication_Service SHALL store refresh tokens exclusively in HTTP_Only_Cookie
3. THE System SHALL never send authentication tokens in response body or headers accessible to JavaScript
4. THE System SHALL never accept authentication tokens from localStorage or sessionStorage
5. THE Authentication_Service SHALL prevent JavaScript access to authentication cookies through HttpOnly flag

### Requirement 13: Security - Service Role Key Protection

**User Story:** As a security officer, I want the Supabase service role key protected, so that unauthorized database access is prevented.

#### Acceptance Criteria

1. THE System SHALL store Service_Role_Key exclusively in backend environment variables
2. THE System SHALL never expose Service_Role_Key in API responses
3. THE System SHALL never expose Service_Role_Key in frontend code or configuration
4. THE System SHALL never log Service_Role_Key in application logs
5. WHEN database operations are needed in backend, THE System SHALL use Service_Role_Key from secure environment variables

### Requirement 14: Security - CSRF Protection

**User Story:** As a security officer, I want CSRF protection enabled, so that unauthorized cross-site requests are prevented.

#### Acceptance Criteria

1. WHEN a state-changing request is received, THE System SHALL verify CSRF_Token
2. THE System SHALL generate unique CSRF_Token for each session
3. WHEN CSRF_Token verification fails, THE System SHALL return an error and prevent request execution
4. THE System SHALL exempt public read-only endpoints from CSRF protection
5. THE System SHALL include CSRF_Token in cookie with SameSite attribute

### Requirement 15: Security - Rate Limiting

**User Story:** As a security officer, I want rate limiting enabled, so that brute force attacks and abuse are prevented.

#### Acceptance Criteria

1. THE Rate_Limiter SHALL limit authentication endpoints to 5 requests per minute per IP address
2. THE Rate_Limiter SHALL limit general API endpoints to 100 requests per minute per IP address
3. WHEN rate limit is exceeded, THE Rate_Limiter SHALL return HTTP 429 status with retry-after header
4. THE Rate_Limiter SHALL track request counts using sliding window algorithm
5. THE Rate_Limiter SHALL reset counters after the time window expires

### Requirement 16: Security - Helmet Middleware

**User Story:** As a security officer, I want security headers configured, so that common web vulnerabilities are mitigated.

#### Acceptance Criteria

1. THE System SHALL set Content-Security-Policy header preventing inline scripts
2. THE System SHALL set X-Frame-Options header to DENY preventing clickjacking
3. THE System SHALL set X-Content-Type-Options header to nosniff
4. THE System SHALL set Strict-Transport-Security header enforcing HTTPS
5. THE System SHALL remove X-Powered-By header hiding technology information

### Requirement 17: Security - CORS Configuration

**User Story:** As a security officer, I want CORS properly configured, so that only authorized origins can access the API.

#### Acceptance Criteria

1. THE System SHALL validate request origin against whitelist of allowed origins
2. WHEN request origin is not in whitelist, THE System SHALL reject the request
3. THE System SHALL include Access-Control-Allow-Credentials header set to true
4. THE System SHALL specify allowed HTTP methods explicitly in CORS configuration
5. THE System SHALL specify allowed headers explicitly in CORS configuration

### Requirement 18: Admin Dashboard Statistics

**User Story:** As an administrator, I want to view dashboard statistics, so that I can monitor system usage.

#### Acceptance Criteria

1. WHERE the user has ADMIN_Role or SUPER_ADMIN_Role, THE System SHALL provide access to dashboard statistics endpoint
2. WHEN dashboard statistics are requested, THE System SHALL return total user count
3. WHEN dashboard statistics are requested, THE System SHALL return total event count
4. WHEN dashboard statistics are requested, THE System SHALL return total booking count
5. WHEN dashboard statistics are requested, THE System SHALL return total revenue using Decimal_Type
6. THE System SHALL calculate statistics within 1 second

### Requirement 19: Audit Logging

**User Story:** As a super administrator, I want to view audit logs, so that I can track significant system actions for compliance.

#### Acceptance Criteria

1. WHERE the user has SUPER_ADMIN_Role, THE System SHALL provide access to audit log endpoint
2. WHEN a user role is changed, THE System SHALL create an Audit_Log entry with action, user_id, entity_type, and entity_id
3. WHEN an event is created, updated, or deleted, THE System SHALL create an Audit_Log entry
4. WHEN audit logs are requested, THE System SHALL support Pagination
5. WHEN audit logs are requested, THE System SHALL support filtering by date range
6. THE System SHALL store Audit_Log entries within the same Transaction as the audited action

### Requirement 20: User Profile Management

**User Story:** As a user, I want to view and update my profile, so that I can manage my account information.

#### Acceptance Criteria

1. WHEN a user requests their profile, THE System SHALL return user details excluding password_hash
2. WHEN a user updates their profile, THE Validator SHALL verify email format if email is being changed
3. WHEN a user updates their email to one already in use, THE System SHALL return an error indicating duplicate email
4. WHEN a user updates their profile, THE System SHALL prevent changing role through profile endpoint
5. THE System SHALL allow updating full_name without additional validation

### Requirement 21: Input Validation with Zod

**User Story:** As a developer, I want all API inputs validated, so that invalid data is rejected before processing.

#### Acceptance Criteria

1. WHEN any API request is received, THE Validator SHALL validate request body against defined schema before processing
2. WHEN validation fails, THE Validator SHALL return descriptive error messages indicating which fields are invalid
3. THE Validator SHALL validate email fields using email format regex pattern
4. THE Validator SHALL validate required fields are present
5. THE Validator SHALL validate numeric fields are within acceptable ranges
6. THE Validator SHALL strip unknown fields not in schema
7. FOR ALL valid input data, parsing then validating then serializing SHALL produce equivalent data (round-trip property)

### Requirement 22: Monetary Value Handling

**User Story:** As a financial auditor, I want monetary values handled with fixed precision, so that rounding errors are prevented.

#### Acceptance Criteria

1. THE System SHALL use Decimal_Type for all ticket_price fields
2. THE System SHALL use Decimal_Type for all total_price calculations
3. THE System SHALL never use floating-point types for monetary values
4. WHEN calculating total_price, THE System SHALL multiply quantity by ticket_price using decimal arithmetic
5. THE System SHALL store monetary values with exactly 2 decimal places
6. FOR ALL monetary calculations, the result SHALL be exact without floating-point rounding errors (invariant property)

### Requirement 23: Error Handling and Responses

**User Story:** As a frontend developer, I want consistent error responses, so that I can handle errors predictably.

#### Acceptance Criteria

1. WHEN an error occurs, THE System SHALL return a JSON response with error field containing error message
2. WHEN validation fails, THE System SHALL return HTTP 400 status code
3. WHEN authentication fails, THE System SHALL return HTTP 401 status code
4. WHEN authorization fails, THE System SHALL return HTTP 403 status code
5. WHEN a resource is not found, THE System SHALL return HTTP 404 status code
6. WHEN a server error occurs, THE System SHALL return HTTP 500 status code and log the error
7. THE System SHALL never expose stack traces or sensitive information in error responses

### Requirement 24: Test-Driven Development

**User Story:** As a developer, I want comprehensive test coverage, so that the system is reliable and maintainable.

#### Acceptance Criteria

1. THE System SHALL achieve minimum 90% code coverage across all modules
2. WHEN implementing any feature, developers SHALL write failing tests before implementation (Red phase of TDD_Cycle)
3. WHEN tests are failing, developers SHALL implement minimum code to pass tests (Green phase of TDD_Cycle)
4. WHEN tests are passing, developers SHALL refactor code while maintaining passing tests (Refactor phase of TDD_Cycle)
5. THE System SHALL include unit tests for all service layer functions
6. THE System SHALL include integration tests for all API endpoints using Supertest
7. THE System SHALL include tests verifying concurrent booking protection prevents Overbooking

### Requirement 25: API Documentation with Swagger

**User Story:** As a frontend developer, I want API documentation, so that I can integrate with the backend easily.

#### Acceptance Criteria

1. THE System SHALL provide Swagger UI at /api-docs endpoint
2. THE System SHALL document all API endpoints with request and response schemas
3. THE System SHALL document all authentication requirements for protected endpoints
4. THE System SHALL document all required and optional parameters
5. THE System SHALL provide example requests and responses for each endpoint
6. THE System SHALL document all possible error responses with status codes

### Requirement 26: Request Parsing and Validation

**User Story:** As a developer, I want request data parsed and validated, so that invalid requests are rejected early.

#### Acceptance Criteria

1. WHEN a JSON request body is received, THE Parser SHALL parse it into a structured object
2. WHEN invalid JSON is received, THE Parser SHALL return an error indicating parse failure
3. THE Validator SHALL validate parsed request data against Zod schemas
4. FOR ALL valid JSON request bodies, parsing then stringifying then parsing SHALL produce equivalent object (round-trip property)
5. WHEN a request contains extra fields not in schema, THE Validator SHALL strip those fields

### Requirement 27: Database Connection Management

**User Story:** As a system administrator, I want database connections managed efficiently, so that the system scales under load.

#### Acceptance Criteria

1. THE System SHALL use Prisma connection pool for database connections
2. THE System SHALL configure connection pool size based on environment variables
3. WHEN application starts, THE System SHALL verify database connectivity within 5 seconds
4. WHEN database connection fails, THE System SHALL log error and retry connection
5. THE System SHALL close database connections gracefully during shutdown

### Requirement 28: Transaction Isolation and Atomicity

**User Story:** As a database administrator, I want transactions properly isolated, so that data consistency is maintained.

#### Acceptance Criteria

1. WHEN booking tickets, THE Booking_Service SHALL use READ_COMMITTED isolation level minimum
2. WHEN multiple operations must succeed or fail together, THE System SHALL execute them within a single Transaction
3. IF any operation within Transaction fails, THEN THE System SHALL rollback all operations in that Transaction
4. THE System SHALL acquire Row_Level_Lock using SELECT FOR UPDATE within booking Transaction
5. WHEN Transaction completes successfully, THE System SHALL commit all changes atomically

### Requirement 29: Environment Configuration

**User Story:** As a DevOps engineer, I want configuration externalized, so that the system can be deployed in different environments.

#### Acceptance Criteria

1. THE System SHALL read database connection string from environment variable
2. THE System SHALL read JWT secret from environment variable
3. THE System SHALL read port number from environment variable with default value 3000
4. THE System SHALL read CORS allowed origins from environment variable
5. THE System SHALL validate required environment variables on startup
6. WHEN required environment variable is missing, THE System SHALL log error and exit

### Requirement 30: Password Security

**User Story:** As a security officer, I want passwords securely hashed, so that user credentials are protected.

#### Acceptance Criteria

1. THE Authentication_Service SHALL hash passwords using bcrypt with work factor of 10 or higher
2. THE System SHALL never store plaintext passwords in database
3. THE System SHALL never log passwords in application logs
4. THE System SHALL never return password hashes in API responses
5. WHEN verifying passwords, THE Authentication_Service SHALL use constant-time comparison to prevent timing attacks

## Implementation Notes

- All parsers (JSON request parsing, JWT token parsing) must include corresponding pretty printers and round-trip tests
- All validation schemas defined with Zod must be tested for both valid and invalid inputs
- Concurrent booking protection is critical - extensive property-based testing recommended to verify no Overbooking occurs under concurrent load
- Decimal type handling must be tested to ensure no floating-point arithmetic is used for monetary values
- All security requirements (CSRF, rate limiting, Helmet, CORS, HTTP-only cookies) must be verified with integration tests
- TDD cycle must be strictly followed with Git commits showing red-green-refactor progression
- Audit logging must be tested to ensure entries are created atomically with their associated actions
