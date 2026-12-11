import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { adminApi } from '@/api/adminApi.js';
import { authApi } from '@/api/authApi.js';
import { getApiErrorMessage } from '@/api/axiosInstance.js';
import { eventApi } from '@/api/eventApi.js';
import Navbar from '@/components/navigation/Navbar.jsx';
import { AuthProvider } from '@/context/AuthContext.jsx';
import { ThemeProvider } from '@/context/ThemeContext.jsx';
import i18n from '@/i18n.js';
import IndiaRevenueMap from '@/components/charts/IndiaRevenueMap.jsx';
import Isometric3DRevenueChart from '@/components/charts/Isometric3DChart.jsx';
import AdminEventsPage from '@/pages/admin/AdminEventsPage.jsx';
import AuditLogsPage from '@/pages/superadmin/AuditLogsPage.jsx';
import SuperAdminUsersPage from '@/pages/superadmin/SuperAdminUsersPage.jsx';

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

vi.mock('@/api/eventApi.js', () => ({
  eventApi: {
    list: vi.fn(),
    search: vi.fn(),
    getById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    addSeats: vi.fn(),
  },
}));

vi.mock('@/api/adminApi.js', () => ({
  adminApi: {
    getStats: vi.fn(),
    getRevenue: vi.fn(),
    getDashboardEvents: vi.fn(),
    listUsers: vi.fn(),
    getUserById: vi.fn(),
    createUser: vi.fn(),
    updateUserStatus: vi.fn(),
    updateUserRole: vi.fn(),
    getAuditLogs: vi.fn(),
  },
}));

function renderUi(ui) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <I18nextProvider i18n={i18n}>
          <ThemeProvider>
            <AuthProvider>
              <MemoryRouter>{ui}</MemoryRouter>
            </AuthProvider>
          </ThemeProvider>
        </I18nextProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

const sampleAdminEvent = {
  id: 'evt-adm-1',
  eventCode: 'CONC-2028',
  name: 'Ahmedabad Symphony Gala',
  description: 'Orchestral concert under the stars.',
  venue: 'Sabarmati Riverfront, Ahmedabad',
  category: 'Music',
  date: '2028-06-15T18:00:00.000Z',
  ticketPrice: '999.00',
  totalSeats: 150,
  availableSeats: 120,
  revenue: '29970.00',
};

describe('Admin Management, SuperAdmin Governance & Mobile Nav', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await i18n.changeLanguage('en');
  });

  it('supports adding seats, editing, and deleting events in AdminEventsPage', async () => {
    const user = userEvent.setup();
    authApi.me.mockResolvedValueOnce({
      user: { id: 'adm-1', name: 'Admin User', email: 'admin@example.com', role: 'ADMIN' },
    });
    adminApi.getDashboardEvents.mockResolvedValue({
      events: [sampleAdminEvent],
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });
    eventApi.addSeats.mockResolvedValueOnce({ event: { ...sampleAdminEvent, totalSeats: 160 } });
    eventApi.update.mockResolvedValueOnce({ event: { ...sampleAdminEvent, name: 'Updated Gala' } });
    eventApi.remove.mockResolvedValueOnce({ success: true });

    renderUi(<AdminEventsPage />);

    await waitFor(() => {
      expect(screen.getByText('Ahmedabad Symphony Gala')).toBeInTheDocument();
      expect(adminApi.getDashboardEvents).toHaveBeenCalledWith(
        { page: 1, limit: 10, sortBy: 'date', sortOrder: 'asc' },
        expect.any(AbortSignal)
      );
    });

    await user.click(screen.getByRole('button', { name: /add seats/i }));
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: /^add seats$/i }));

    await waitFor(() => {
      expect(eventApi.addSeats).toHaveBeenCalledWith('evt-adm-1', 10);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /edit/i }));
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument());
    expect(document.getElementById('event-date')).toHaveValue('2028-06-15');
    expect(document.getElementById('event-time').value).toMatch(/^\d{2}:\d{2}$/);
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => {
      expect(eventApi.update).toHaveBeenCalled();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /delete/i }));
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: /^delete$/i }));

    await waitFor(() => {
      expect(eventApi.remove).toHaveBeenCalledWith('evt-adm-1');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('renders SuperAdmin user management and audit logs with real API data', async () => {
    authApi.me.mockResolvedValue({
      user: { id: 'sa-1', name: 'Root', email: 'root@example.com', role: 'SUPER_ADMIN' },
    });
    adminApi.listUsers.mockResolvedValue({
      users: [
        {
          id: 'u-10',
          name: 'Priya Patel',
          email: 'priya@example.com',
          role: 'ADMIN',
          isActive: true,
          createdAt: '2027-01-01T10:00:00.000Z',
        },
      ],
      pagination: { page: 1, limit: 12, total: 1, totalPages: 1 },
    });
    adminApi.getUserById.mockResolvedValue({
      user: {
        id: 'u-10',
        name: 'Priya Patel',
        email: 'priya@example.com',
        role: 'ADMIN',
        isActive: true,
        createdAt: '2027-01-01T10:00:00.000Z',
        updatedAt: '2027-01-03T10:00:00.000Z',
      },
    });
    adminApi.getAuditLogs.mockResolvedValue({
      auditLogs: [
        {
          id: 'log-1',
          action: 'ROLE_UPDATED',
          entityType: 'User',
          entityId: 'u-10',
          createdAt: '2027-01-02T10:00:00.000Z',
          actor: { email: 'root@example.com', role: 'SUPER_ADMIN' },
          metadata: { role: 'ADMIN' },
        },
      ],
      pagination: { page: 1, limit: 15, total: 1, totalPages: 1 },
    });

    const user = userEvent.setup();
    const first = renderUi(<SuperAdminUsersPage />);
    await waitFor(() => {
      expect(screen.getByText('Priya Patel')).toBeInTheDocument();
      expect(screen.getByText('priya@example.com')).toBeInTheDocument();
    });

    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    await user.click(screen.getByRole('button', { name: /view details/i }));
    await waitFor(() => {
      expect(adminApi.getUserById).toHaveBeenCalledWith('u-10', expect.any(AbortSignal));
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', { name: /copy user id/i }));
    expect(writeTextMock).toHaveBeenCalledWith('u-10');
    first.unmount();

    renderUi(<AuditLogsPage />);
    await waitFor(() => {
      expect(screen.getByText('ROLE_UPDATED')).toBeInTheDocument();
      expect(screen.getByText('root@example.com')).toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', { name: /copy entity id/i }));
    expect(writeTextMock).toHaveBeenCalledTimes(2);
  });

  it('toggles mobile navigation drawer and normalizes API errors', async () => {
    const user = userEvent.setup();
    authApi.me.mockRejectedValueOnce(new Error('Guest'));
    eventApi.list.mockResolvedValue({ events: [] });

    renderUi(<Navbar />);

    const toggleBtn = screen.getByRole('button', { name: /toggle menu/i });
    await user.click(toggleBtn);

    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: /explore/i }).length).toBeGreaterThanOrEqual(2);
    });

    expect(
      getApiErrorMessage(
        {
          response: {
            data: {
              message: 'Validation failed',
              errors: [{ message: 'Ticket quantity exceeds availability' }],
            },
          },
        },
        'Fallback'
      )
    ).toBe('Ticket quantity exceeds availability');
  });

  it('switches India city revenue breakdown on map click and renders 3D chart modes', async () => {
    const user = userEvent.setup();
    authApi.me.mockRejectedValueOnce(new Error('Guest'));

    const cityEvents = [
      {
        eventId: 'ev-mum',
        eventCode: 'MUM-01',
        name: 'Mumbai Tech Summit',
        venue: 'Jio World Convention Centre, Mumbai',
        category: 'Technology',
        ticketPrice: '2000.00',
        totalSeats: 200,
        availableSeats: 50,
        confirmedBookingsCount: 40,
        ticketsSold: 150,
        revenue: '300000.00',
      },
      {
        eventId: 'ev-amd',
        eventCode: 'AMD-01',
        name: 'Sabarmati Music Gala',
        venue: 'Sabarmati Riverfront, Ahmedabad',
        category: 'Music',
        ticketPrice: '1000.00',
        totalSeats: 100,
        availableSeats: 40,
        confirmedBookingsCount: 25,
        ticketsSold: 60,
        revenue: '60000.00',
      },
    ];

    renderUi(
      <>
        <IndiaRevenueMap revenueEvents={cityEvents} />
        <Isometric3DRevenueChart revenueEvents={cityEvents} />
      </>
    );

    expect(screen.getByText('Events in Mumbai')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /ahmedabad:/i }));

    expect(screen.getByText('Events in Ahmedabad')).toBeInTheDocument();
    expect(screen.getByText('Sabarmati Music Gala')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Categories' }));
    expect(screen.getAllByText('Technology').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('1 events · 75% filled')).toBeInTheDocument();
  });
});
