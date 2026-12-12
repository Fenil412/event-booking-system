import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authApi } from '@/api/authApi.js';
import { bookingApi } from '@/api/bookingApi.js';
import { eventApi } from '@/api/eventApi.js';
import { AuthProvider } from '@/context/AuthContext.jsx';
import { ThemeProvider } from '@/context/ThemeContext.jsx';
import i18n from '@/i18n.js';
import DigitalTicketPass from '@/components/bookings/DigitalTicketPass.jsx';
import PageAmbientBackground from '@/components/animations/PageAmbientBackground.jsx';
import { EmptyState, ErrorState, StatCard } from '@/components/common/EmptyState.jsx';
import EventCard from '@/components/events/EventCard.jsx';
import { TableSkeleton } from '@/components/ui/Skeleton.jsx';
import EventDetailsPage from '@/pages/public/EventDetailsPage.jsx';
import ExploreEventsPage from '@/pages/public/ExploreEventsPage.jsx';
import HomePage from '@/pages/public/HomePage.jsx';
import MyBookingsPage from '@/pages/user/MyBookingsPage.jsx';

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

vi.mock('@/api/bookingApi.js', () => ({
  bookingApi: {
    book: vi.fn(),
    getMyBookings: vi.fn(),
    getById: vi.fn(),
    cancel: vi.fn(),
    getAllAdmin: vi.fn(),
  },
}));

function renderApp(ui, initialEntries = ['/']) {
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

const sampleEvent = {
  id: 'evt-1',
  eventCode: 'TECH-2027-MUM',
  name: 'India AI Developers Summit',
  description: 'Deep-dive systems architecture conference.',
  venue: 'Jio World Convention Centre, Mumbai',
  category: 'Technology',
  date: '2028-03-15T10:00:00.000Z',
  ticketPrice: '1500.00',
  totalSeats: 200,
  availableSeats: 42,
  imageUrl: 'https://res.cloudinary.com/demo/image/upload/incubyte/ai-summit.webp',
};

describe('Event Discovery, Booking & Cancellation Flows', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await i18n.changeLanguage('en');
  });

  it('lists and searches events cleanly', async () => {
    const user = userEvent.setup();
    authApi.me.mockRejectedValueOnce(new Error('Guest'));
    eventApi.list.mockResolvedValue({
      events: [sampleEvent],
      pagination: { page: 1, limit: 12, total: 1, totalPages: 1 },
    });
    eventApi.search.mockResolvedValue({
      events: [{ ...sampleEvent, id: 'evt-2', name: 'Mumbai Jazz Night', category: 'Music' }],
      pagination: { page: 1, limit: 12, total: 1, totalPages: 1 },
    });

    renderApp(
      <Routes>
        <Route path="/events" element={<ExploreEventsPage />} />
      </Routes>,
      ['/events']
    );

    await waitFor(() => {
      expect(screen.getByText('India AI Developers Summit')).toBeInTheDocument();
      expect(screen.getByAltText('India AI Developers Summit')).toHaveAttribute(
        'src',
        'https://res.cloudinary.com/demo/image/upload/incubyte/ai-summit.webp'
      );
    });

    const searchInput = screen.getByPlaceholderText(/search name, venue, or code/i);
    await user.type(searchInput, 'Jazz');

    await waitFor(
      () => {
        expect(eventApi.search).toHaveBeenCalled();
        expect(screen.getByText('Mumbai Jazz Night')).toBeInTheDocument();
        expect(screen.getByLabelText('Active filters')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /remove search: jazz filter/i })).toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    await user.click(screen.getByRole('button', { name: /remove search: jazz filter/i }));
    expect(screen.queryByLabelText('Active filters')).not.toBeInTheDocument();
  });

  it('adjusts ticket quantity, updates preview total, and books tickets via API', async () => {
    const user = userEvent.setup();
    authApi.me.mockResolvedValueOnce({
      user: { id: 'u1', name: 'Asha', email: 'asha@example.com', role: 'USER' },
    });
    eventApi.getById.mockResolvedValue({ event: sampleEvent });
    bookingApi.book.mockResolvedValueOnce({
      booking: {
        id: 'bk-101',
        tickets: 2,
        totalPrice: '3000.00',
        status: 'CONFIRMED',
      },
    });

    renderApp(
      <Routes>
        <Route path="/events/:id" element={<EventDetailsPage />} />
        <Route path="/dashboard/bookings/:id" element={<div>Booking Confirmed Screen</div>} />
      </Routes>,
      ['/events/evt-1']
    );

    await waitFor(() => {
      expect(screen.getByText('India AI Developers Summit')).toBeInTheDocument();
      expect(screen.getByAltText('India AI Developers Summit')).toHaveAttribute(
        'src',
        'https://res.cloudinary.com/demo/image/upload/incubyte/ai-summit.webp'
      );
    });

    const plusBtn = screen.getByRole('button', { name: /increase/i });
    await user.click(plusBtn);

    expect(screen.getByText(/3,000/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /book now/i }));

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /^confirm$/i }));

    await waitFor(() => {
      expect(bookingApi.book).toHaveBeenCalledWith('evt-1', 2);
      expect(screen.getByText('Booking Confirmed Screen')).toBeInTheDocument();
    });
  });

  it('allows a user to view and cancel their own confirmed booking', async () => {
    const user = userEvent.setup();
    authApi.me.mockResolvedValueOnce({
      user: { id: 'u1', name: 'Asha', email: 'asha@example.com', role: 'USER' },
    });
    bookingApi.getMyBookings.mockResolvedValue({
      bookings: [
        {
          id: 'bk-55',
          tickets: 2,
          totalPrice: '3000.00',
          status: 'CONFIRMED',
          bookedAt: '2027-01-10T10:00:00.000Z',
          event: sampleEvent,
        },
      ],
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });
    bookingApi.cancel.mockResolvedValueOnce({
      booking: { id: 'bk-55', status: 'CANCELLED' },
    });

    renderApp(
      <Routes>
        <Route path="/dashboard/bookings" element={<MyBookingsPage />} />
      </Routes>,
      ['/dashboard/bookings']
    );

    await waitFor(() => {
      expect(screen.getByText('India AI Developers Summit')).toBeInTheDocument();
      expect(screen.getByAltText('India AI Developers Summit')).toHaveAttribute(
        'src',
        'https://res.cloudinary.com/demo/image/upload/incubyte/ai-summit.webp'
      );
    });

    await user.click(screen.getByRole('button', { name: /cancel booking/i }));

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /yes, cancel booking/i }));

    await waitFor(() => {
      expect(bookingApi.cancel).toHaveBeenCalledWith('bk-55');
    });
  });

  it('renders transformed homepage hero, moods, journey, FAQ accordion, and real events', async () => {
    const user = userEvent.setup();
    authApi.me.mockRejectedValueOnce(new Error('Guest'));
    eventApi.list.mockResolvedValue({
      events: [sampleEvent],
      pagination: { page: 1, limit: 9, total: 1, totalPages: 1 },
    });

    renderApp(
      <Routes>
        <Route path="/" element={<HomePage />} />
      </Routes>,
      ['/']
    );

    await waitFor(() => {
      expect(screen.getByText(/Every Great Memory Starts With an Event/i)).toBeInTheDocument();
      expect(screen.getByText('Explore by Mood')).toBeInTheDocument();
      expect(screen.getByText('Your Event Journey')).toBeInTheDocument();
      expect(screen.getByText("Events Across India's Cultural Hubs")).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /detect my city/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Mumbai/i })).toHaveAttribute('href', '/events?venue=Mumbai');
      expect(screen.getByRole('navigation', { name: /quick category filter/i })).toBeInTheDocument();
      expect(document.querySelector('marquee')).toBeInTheDocument();
      expect(screen.getByText('Moments Captured Across Live Stages')).toBeInTheDocument();
      expect(screen.getAllByText('India AI Developers Summit').length).toBeGreaterThanOrEqual(1);
    });

    const faqQuestion = screen.getByRole('button', {
      name: /Can I cancel my booking if my plans change/i,
    });
    await user.click(faqQuestion);
    expect(faqQuestion).toHaveAttribute('aria-expanded', 'true');
  });

  it('renders 3D DigitalTicketPass with booking details and copyable pass reference', async () => {
    const user = userEvent.setup();
    authApi.me.mockRejectedValueOnce(new Error('Guest'));
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    renderApp(
      <DigitalTicketPass
        booking={{
          id: 'bk-pass-99',
          tickets: 2,
          totalPrice: '3000.00',
          status: 'CONFIRMED',
          event: sampleEvent,
        }}
      />
    );

    expect(screen.getByTestId('digital-ticket-pass')).toBeInTheDocument();
    expect(screen.getByText('Velora Digital Pass')).toBeInTheDocument();
    expect(screen.getByText('India AI Developers Summit')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /copy pass reference/i }));
    expect(writeTextMock).toHaveBeenCalledWith('bk-pass-99');
  });

  it('renders shimmer TableSkeleton, contextual EmptyState, and triggers ErrorState retry callback', async () => {
    const user = userEvent.setup();
    const retrySpy = vi.fn();
    authApi.me.mockRejectedValueOnce(new Error('Guest'));

    const { container } = renderApp(
      <>
        <TableSkeleton rows={2} />
        <EmptyState variant="search" title="No matches found" />
        <ErrorState title="Connection paused" onRetry={retrySpy} />
      </>
    );

    expect(container.querySelectorAll('.skeleton-shimmer').length).toBeGreaterThan(0);
    expect(screen.getByText('No matches found')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(retrySpy).toHaveBeenCalledTimes(1);
  });

  it('renders React Bits prismatic spotlight, Magic UI border beam, and Watermelon UI glass pills on EventCard', () => {
    authApi.me.mockRejectedValueOnce(new Error('Guest'));
    const { container } = renderApp(<EventCard event={sampleEvent} />);

    expect(container.querySelector('[data-ui="reactbits-spotlight-shell"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="reactbits-prismatic-aura"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="magicui-border-beam"]')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-ui="watermelon-glass-pill"]').length).toBeGreaterThan(1);
    expect(screen.getByRole('img', { name: 'India AI Developers Summit' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /book tickets/i })).toHaveAttribute(
      'href',
      '/events/evt-1'
    );
  });

  it('renders site-wide Aceternity cosmic meteors backdrop, ReUI KPI card, HeroUI category pills, Flowbite timeline, AnimateUI accordion, and Glassy surfaces', async () => {
    const user = userEvent.setup();
    authApi.me.mockRejectedValueOnce(new Error('Guest'));
    eventApi.list.mockResolvedValue({
      events: [sampleEvent],
      pagination: { page: 1, limit: 9, total: 1, totalPages: 1 },
    });
    eventApi.search.mockResolvedValue({
      events: [sampleEvent],
      pagination: { page: 1, limit: 9, total: 1, totalPages: 1 },
    });

    const { container } = renderApp(
      <>
        <PageAmbientBackground variant="public" />
        <StatCard title="Active Passes" value="12" subtitle="Verified" />
        <HomePage />
        <ExploreEventsPage />
      </>
    );

    expect(container.querySelector('[data-ui="aceternity-global-backdrop"]')).toBeInTheDocument();
    expect(container.querySelectorAll('.aceternity-meteor').length).toBeGreaterThan(0);
    expect(container.querySelector('[data-ui="reui-kpi-card"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="glassy-surface"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="kibo-live-ticker"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="flowbite-timeline-card"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="animateui-accordion-row"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="heroui-category-pills"]')).toBeInTheDocument();

    const techTab = screen.getByRole('tab', { name: 'Technology' });
    await user.click(techTab);
    await waitFor(() => {
      expect(techTab).toHaveAttribute('aria-selected', 'true');
    });

    // Space/Universe 3D warp background & Lightswind, Flyon, DaisyUI, Coss UI, React Bits components
    expect(container.querySelector('[data-ui="universe-3d-warp-tunnel"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="universe-drift-axes"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="reactbits-constellation-grid"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="eldora-orbital-universe"]')).toBeInTheDocument();
    expect(container.querySelector('.space-starfield-near')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="eldora-cosmic-orb"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="21st-cosmic-bento"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="lightswind-orbital-card"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="flyonui-stat-deck"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="daisyui-cosmic-badge"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="cossui-command-dock"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="floatui-cosmic-banner"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="merakiui-feature-card"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="8bitcn-star-chip"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="gyro-ring-z-out"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="gyro-ring-horizontal"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="gyro-ring-vertical"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="gyro-ring-emerald"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="gyro-ring-violet"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="galaxy-spiral-core"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="space-starship-glide"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="fancyui-holo-badge"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="smoothui-orbital-tabs"]')).toBeInTheDocument();
    expect(container.querySelector('[data-ui="beautifului-nebula-panel"]')).toBeInTheDocument();

    const musicTab = screen.getByRole('tab', { name: 'Music Nebula' });
    await user.click(musicTab);
    expect(musicTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Concerts, Festivals & Acoustic Nights')).toBeInTheDocument();

    const quickTechBtn = screen.getByRole('button', { name: 'Quick Focus: Tech' });
    await user.click(quickTechBtn);
    expect(quickTechBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Engineering Summits & Builder Labs')).toBeInTheDocument();
  });
});
