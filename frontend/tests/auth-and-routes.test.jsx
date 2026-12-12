import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authApi } from '@/api/authApi.js';
import { AuthProvider } from '@/context/AuthContext.jsx';
import { ThemeProvider } from '@/context/ThemeContext.jsx';
import i18n from '@/i18n.js';
import LoginPage from '@/pages/auth/LoginPage.jsx';
import RegisterPage from '@/pages/auth/RegisterPage.jsx';
import ProtectedRoute from '@/routes/ProtectedRoute.jsx';
import RoleBasedRoute from '@/routes/RoleBasedRoute.jsx';

vi.mock('@/api/authApi.js', () => ({
  authApi: {
    me: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    refresh: vi.fn(),
    getCsrfToken: vi.fn(),
  },
}));

function renderWithProviders(ui, { initialEntries = ['/'] } = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <I18nextProvider i18n={i18n}>
          <ThemeProvider>
            <AuthProvider>
              <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
            </AuthProvider>
          </ThemeProvider>
        </I18nextProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

describe('Authentication & Role-Based Route Guards', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await i18n.changeLanguage('en');
  });

  it('redirects unauthenticated visitors from protected routes to /login', async () => {
    authApi.me.mockRejectedValueOnce(new Error('Unauthorized'));

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<div>Login Screen</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<div>User Dashboard Screen</div>} />
        </Route>
      </Routes>,
      { initialEntries: ['/dashboard'] }
    );

    await waitFor(() => {
      expect(screen.getByText('Login Screen')).toBeInTheDocument();
    });
  });

  it('blocks USER role from accessing ADMIN routes and allows SUPER_ADMIN', async () => {
    authApi.me.mockResolvedValueOnce({
      user: { id: 'u1', name: 'Normal Member', email: 'user@example.com', role: 'USER' },
    });

    const first = renderWithProviders(
      <Routes>
        <Route element={<RoleBasedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']} />}>
          <Route path="/admin" element={<div>Admin Panel</div>} />
        </Route>
      </Routes>,
      { initialEntries: ['/admin'] }
    );

    await waitFor(() => {
      expect(screen.getByText('Access Denied')).toBeInTheDocument();
    });
    expect(screen.queryByText('Admin Panel')).not.toBeInTheDocument();
    first.unmount();

    authApi.me.mockResolvedValueOnce({
      user: { id: 'sa1', name: 'Root Admin', email: 'sa@example.com', role: 'SUPER_ADMIN' },
    });

    renderWithProviders(
      <Routes>
        <Route element={<RoleBasedRoute allowedRoles={['SUPER_ADMIN']} />}>
          <Route path="/admin/audit-logs" element={<div>Super Admin Audit Logs</div>} />
        </Route>
      </Routes>,
      { initialEntries: ['/admin/audit-logs'] }
    );

    await waitFor(() => {
      expect(screen.getByText('Super Admin Audit Logs')).toBeInTheDocument();
    });
  });

  it('validates login and submits credentials without writing tokens to web storage', async () => {
    const user = userEvent.setup();
    authApi.me.mockRejectedValueOnce(new Error('Unauthenticated'));
    authApi.login.mockResolvedValueOnce({
      user: { id: 'u2', name: 'Alice', email: 'alice@example.com', role: 'USER' },
    });

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<div>User Dashboard Target</div>} />
      </Routes>,
      { initialEntries: ['/login'] }
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('you@example.com')).toBeInTheDocument();
    });

    await user.type(screen.getByPlaceholderText('you@example.com'), 'alice@example.com');
    await user.type(screen.getByPlaceholderText('••••••••'), 'StrongPass!123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(authApi.login).toHaveBeenCalledWith({
        email: 'alice@example.com',
        password: 'StrongPass!123',
      });
    });

    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('accessToken')).toBeNull();
    expect(sessionStorage.getItem('token')).toBeNull();
  });

  it('validates confirm password mismatch on registration', async () => {
    const user = userEvent.setup();
    authApi.me.mockRejectedValueOnce(new Error('Unauthenticated'));

    renderWithProviders(
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
      </Routes>,
      { initialEntries: ['/register'] }
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/full name/i), 'Bob Tester');
    await user.type(screen.getByLabelText(/email/i), 'bob@example.com');
    const passwordInputs = screen.getAllByLabelText(/password/i);
    await user.type(passwordInputs[0], 'StrongPass!123');
    expect(screen.getByLabelText('Password strength meter')).toBeInTheDocument();
    expect(screen.getByText('Strong')).toBeInTheDocument();
    await user.type(passwordInputs[1], 'DifferentPass!123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(authApi.register).not.toHaveBeenCalled();
    });
  });

  it('requires authorization key for ADMIN/SUPER_ADMIN signup and routes verified role cleanly', async () => {
    const user = userEvent.setup();
    authApi.me.mockRejectedValueOnce(new Error('Unauthenticated'));
    authApi.register.mockResolvedValueOnce({
      user: { id: 'adm-new', name: 'Asha Admin', email: 'asha.admin@example.com', role: 'ADMIN' },
    });

    renderWithProviders(
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/admin" element={<div>Admin Redirect Target</div>} />
      </Routes>,
      { initialEntries: ['/register'] }
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/full name/i), 'Asha Admin');
    await user.type(screen.getByPlaceholderText('you@example.com'), 'asha.admin@example.com');
    await user.type(document.getElementById('reg-password'), 'StrongPass!123');
    await user.type(document.getElementById('reg-confirm'), 'StrongPass!123');

    // Select ADMIN role without typing key -> client Zod validation blocks request
    await user.click(screen.getByRole('radio', { name: /^admin$/i }));
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(authApi.register).not.toHaveBeenCalled();
    });

    // Type Admin authorization key -> submits role + registrationKey and navigates to /admin
    await user.type(document.getElementById('reg-auth-key'), 'admin-secret-key-sample');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(authApi.register).toHaveBeenCalledWith({
        name: 'Asha Admin',
        email: 'asha.admin@example.com',
        password: 'StrongPass!123',
        role: 'ADMIN',
        registrationKey: 'admin-secret-key-sample',
      });
      expect(screen.getByText('Admin Redirect Target')).toBeInTheDocument();
    });
  }, 15000);

  it('prevents slow /api/auth/me restore error from overwriting fresh login and navigates to /dashboard', async () => {
    const user = userEvent.setup();
    let rejectPendingMe;
    authApi.me.mockImplementationOnce(
      () =>
        new Promise((_, reject) => {
          rejectPendingMe = reject;
        })
    );
    authApi.login.mockResolvedValueOnce({
      user: { id: 'u9', name: 'Asha Vercel', email: 'asha@example.com', role: 'USER' },
    });

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<div>Protected Dashboard Target</div>} />
        </Route>
      </Routes>,
      { initialEntries: ['/login'] }
    );

    await user.type(screen.getByPlaceholderText('you@example.com'), 'asha@example.com');
    await user.type(screen.getByPlaceholderText('••••••••'), 'StrongPass!123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Protected Dashboard Target')).toBeInTheDocument();
    });

    // Simulate slow cold-start /api/auth/me settling AFTER login already succeeded
    rejectPendingMe(new Error('Cold start 401'));
    await waitFor(() => {
      expect(screen.getByText('Protected Dashboard Target')).toBeInTheDocument();
    });
  });
});
