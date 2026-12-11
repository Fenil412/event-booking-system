import {
  createAdminUserSchema,
  listUsersQuerySchema,
  updateProfileSchema,
  updateRoleSchema,
  updateStatusSchema,
  userIdParamSchema,
} from '../../src/modules/users/users.validation.js';

describe('Phase 4 (Unit): Users Validation Schemas', () => {
  it('validates profile updates and rejects forbidden role/isActive fields', () => {
    const valid = updateProfileSchema.parse({
      name: '  Updated Name  ',
      email: 'Updated@Example.com',
    });
    expect(valid).toEqual({
      name: 'Updated Name',
      email: 'updated@example.com',
    });

    expect(
      updateProfileSchema.safeParse({
        name: 'Hacker',
        role: 'SUPER_ADMIN',
      }).success
    ).toBe(false);

    expect(
      updateProfileSchema.safeParse({
        isActive: false,
      }).success
    ).toBe(false);

    expect(updateProfileSchema.safeParse({}).success).toBe(false);
  });

  it('validates userId UUID param', () => {
    expect(
      userIdParamSchema.safeParse({
        id: '11111111-1111-4111-8111-111111111111',
      }).success
    ).toBe(true);

    expect(userIdParamSchema.safeParse({ id: 'not-a-uuid' }).success).toBe(false);
  });

  it('validates status, role, and admin user creation schemas strictly', () => {
    expect(updateStatusSchema.safeParse({ isActive: false }).success).toBe(true);
    expect(updateStatusSchema.safeParse({ isActive: 'false' }).success).toBe(false);

    expect(updateRoleSchema.safeParse({ role: 'ADMIN' }).success).toBe(true);
    expect(updateRoleSchema.safeParse({ role: 'OWNER' }).success).toBe(false);

    expect(
      createAdminUserSchema.safeParse({
        name: 'Admin One',
        email: 'admin1@example.com',
        password: 'StrongPassword123!',
        role: 'ADMIN',
      }).success
    ).toBe(true);
  });

  it('parses listUsersQuerySchema pagination and filters with defaults', () => {
    const parsed = listUsersQuerySchema.parse({
      page: '2',
      limit: '15',
      role: 'ADMIN',
      isActive: 'true',
      q: 'alice',
    });

    expect(parsed).toEqual({
      page: 2,
      limit: 15,
      role: 'ADMIN',
      isActive: true,
      q: 'alice',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
  });
});
