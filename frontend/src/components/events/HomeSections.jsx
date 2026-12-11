import useEmblaCarousel from 'embla-carousel-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  Flame,
  Handshake,
  HelpCircle,
  MapPin,
  Music,
  Palette,
  Search,
  Sparkles,
  Ticket,
  Trophy,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import EventCard from '@/components/events/EventCard.jsx';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card } from '@/components/ui/Card.jsx';
import { Input } from '@/components/ui/Input.jsx';
import { RetroPixelBadge } from '@/components/ui/LibraryShowcasePrimitives.jsx';
import { EVENT_CATEGORIES } from '@/utils/constants.js';
import { cn } from '@/utils/cn.js';

const MOODS = [
  {
    id: 'music',
    title: 'Feel the Music',
    subtitle: 'Concerts, acoustic evenings, and live festivals.',
    category: 'Music',
    icon: Music,
    gradient: 'from-indigo-500/15 via-violet-500/10 to-transparent',
    accent: 'text-indigo-500',
  },
  {
    id: 'learn',
    title: 'Learn Something New',
    subtitle: 'Hands-on bootcamps, coding labs, and masterclasses.',
    category: 'Workshops',
    icon: Cpu,
    gradient: 'from-cyan-500/15 via-blue-500/10 to-transparent',
    accent: 'text-cyan-500',
  },
  {
    id: 'network',
    title: 'Build Your Network',
    subtitle: 'Founders summits, SaaS forums, and leadership mixers.',
    category: 'Business',
    icon: Handshake,
    gradient: 'from-violet-500/15 via-fuchsia-500/10 to-transparent',
    accent: 'text-violet-500',
  },
  {
    id: 'sports',
    title: 'Experience Sports',
    subtitle: 'Floodlit stadium nights, marathons, and championships.',
    category: 'Sports',
    icon: Trophy,
    gradient: 'from-emerald-500/15 via-teal-500/10 to-transparent',
    accent: 'text-emerald-500',
  },
  {
    id: 'art',
    title: 'Discover Stage & Art',
    subtitle: 'Contemporary drama, heritage theatre, and live ensembles.',
    category: 'Theatre',
    icon: Palette,
    gradient: 'from-amber-500/15 via-orange-500/10 to-transparent',
    accent: 'text-amber-500',
  },
  {
    id: 'people',
    title: 'Meet New People',
    subtitle: 'Standup specials, symphonies, and curated experiences.',
    category: 'Entertainment',
    icon: Sparkles,
    gradient: 'from-rose-500/15 via-pink-500/10 to-transparent',
    accent: 'text-rose-500',
  },
];

const JOURNEY_STEPS = [
  {
    num: '01',
    title: 'Discover an Event',
    desc: 'Filter by category, city venue, date range, and ticket budget.',
    icon: Compass,
  },
  {
    num: '02',
    title: 'Select Your Tickets',
    desc: 'Choose seat quantity with instant Decimal-exact INR previews.',
    icon: Ticket,
  },
  {
    num: '03',
    title: 'Confirm Atomically',
    desc: 'PostgreSQL row-level locking reserves seats with zero overbooking.',
    icon: Flame,
  },
  {
    num: '04',
    title: 'Enjoy & Manage',
    desc: 'Access your pass anytime or cancel pre-event to restore seats.',
    icon: Sparkles,
  },
];

const FAQS = [
  {
    q: 'How does Velora prevent double-booking on popular events?',
    a: 'Every booking runs inside an ACID PostgreSQL transaction using row-level locks (`SELECT ... FOR UPDATE`) and conditional seat checks so simultaneous buyers can never exceed available capacity.',
  },
  {
    q: 'Can I cancel my booking if my plans change?',
    a: 'Yes. Confirmed bookings can be cancelled anytime before the event start timestamp from My Bookings or Booking Details, restoring seats atomically back to inventory.',
  },
  {
    q: 'How is my account session secured?',
    a: 'Authentication uses short-lived HTTP-only JWT cookies, SHA-256 hashed refresh token rotation with reuse detection, and double-submit `X-CSRF-Token` validation—zero tokens are stored in `localStorage`.',
  },
  {
    q: 'Are final ticket prices verified on the server?',
    a: 'Yes. Frontend previews use `decimal.js` for display only; the authoritative ticket price and total are locked and calculated inside the backend database transaction.',
  },
];

export function ExploreByMoodSection() {
  const { t } = useTranslation('events');

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <Badge variant="cyan" className="mb-2">
            Curated Discovery
          </Badge>
          <h2 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
            {t('sections.moodsTitle', { defaultValue: 'Explore by Mood' })}
          </h2>
          <p className="mt-1.5 text-sm text-ink-secondary">
            {t('sections.moodsSubtitle', {
              defaultValue: 'Choose the atmosphere that matches what you want to experience next.',
            })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MOODS.map((mood) => {
          const Icon = mood.icon;
          return (
            <Link
              key={mood.id}
              to={`/events?category=${encodeURIComponent(mood.category)}`}
              data-cursor="card"
              className="group"
            >
              <Card
                variant="interactive"
                className={cn(
                  'relative h-full overflow-hidden p-5 bg-gradient-to-br',
                  mood.gradient
                )}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-surface-border bg-surface-card shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3',
                      mood.accent
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-ink-primary transition-colors group-hover:text-brand-indigo">
                      {mood.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                      {mood.subtitle}
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function TrendingCarouselSection({ events = [] }) {
  const { t } = useTranslation('events');
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: 'start', loop: false });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const syncButtons = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return undefined;
    syncButtons();
    emblaApi.on('select', syncButtons);
    emblaApi.on('reInit', syncButtons);
    return () => {
      emblaApi.off('select', syncButtons);
      emblaApi.off('reInit', syncButtons);
    };
  }, [emblaApi, syncButtons]);

  if (!events.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
            {t('sections.trendingTitle', { defaultValue: 'Trending Upcoming Events' })}
          </h2>
          <p className="mt-1.5 text-sm text-ink-secondary">
            {t('sections.trendingSubtitle', {
              defaultValue: 'Swipe or browse upcoming live experiences backed by real-time availability.',
            })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => emblaApi?.scrollPrev()}
            disabled={!canPrev}
            aria-label="Previous trending events"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => emblaApi?.scrollNext()}
            disabled={!canNext}
            aria-label="Next trending events"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div ref={emblaRef} className="overflow-hidden">
        <div className="-ml-4 flex">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="min-w-0 flex-[0_0_88%] pl-4 sm:flex-[0_0_50%] lg:flex-[0_0_33.333%]"
            >
              <EventCard event={ev} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ExperienceDiscoverySection() {
  const { t } = useTranslation('events');
  const navigate = useNavigate();
  const [category, setCategory] = useState('');
  const [venue, setVenue] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const handleDiscover = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (venue.trim()) params.set('venue', venue.trim());
    if (maxPrice) params.set('maxPrice', maxPrice);
    const qs = params.toString();
    navigate(qs ? `/events?${qs}` : '/events');
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Card className="relative overflow-hidden border-brand-indigo/25 bg-gradient-to-br from-brand-indigo/5 via-surface-card to-brand-cyan/5 p-6 sm:p-8">
        <div className="mb-6 max-w-2xl">
          <h2 className="text-xl font-bold tracking-tight text-ink-primary sm:text-2xl">
            {t('sections.discoverTitle', { defaultValue: 'Find Your Next Experience' })}
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            {t('sections.discoverSubtitle', {
              defaultValue: 'Filter instantly by category, city or venue, and budget.',
            })}
          </p>
        </div>

        <form onSubmit={handleDiscover} className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <select
            aria-label="Select event category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-11 rounded-xl border border-surface-border bg-surface-secondary px-3 text-sm text-ink-primary focus:outline-none focus:ring-2 focus:ring-brand-indigo"
          >
            <option value="">All Categories</option>
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {t(`categories.${cat}`, { defaultValue: cat })}
              </option>
            ))}
          </select>

          <div className="relative">
            <MapPin
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <Input
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="City or venue (e.g. Mumbai)"
              className="h-11 pl-9"
            />
          </div>

          <select
            aria-label="Select maximum price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="h-11 rounded-xl border border-surface-border bg-surface-secondary px-3 text-sm text-ink-primary focus:outline-none focus:ring-2 focus:ring-brand-indigo"
          >
            <option value="">Any Budget</option>
            <option value="1000">Under ₹1,000</option>
            <option value="2500">Under ₹2,500</option>
            <option value="5000">Under ₹5,000</option>
          </select>

          <Button type="submit" size="lg" className="h-11">
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Discover Events</span>
          </Button>
        </form>
      </Card>
    </section>
  );
}

export function EventJourneySection() {
  const { t } = useTranslation('events');

  return (
    <div className="mt-16 rounded-3xl border border-surface-border bg-surface-card p-6 sm:p-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-ink-primary sm:text-2xl">
          {t('sections.howTitle', { defaultValue: 'Your Event Journey' })}
        </h2>
        <RetroPixelBadge>Live Transactional Flow</RetroPixelBadge>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {JOURNEY_STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.num}
              className="relative rounded-2xl border border-surface-border bg-surface-secondary p-5 transition-colors hover:border-brand-indigo/40"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-brand-indigo">{step.num}</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-indigo/10 text-brand-indigo">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <h3 className="text-sm font-semibold text-ink-primary">{step.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{step.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function FaqAccordionSection() {
  const { t } = useTranslation('events');
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-surface-border bg-surface-secondary px-3 py-1 text-xs font-medium text-ink-secondary">
          <HelpCircle className="h-3.5 w-3.5 text-brand-indigo" aria-hidden="true" />
          <span>Support &amp; Trust</span>
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
          {t('sections.faqTitle', { defaultValue: 'Frequently Asked Questions' })}
        </h2>
        <p className="mt-2 text-sm text-ink-secondary">
          {t('sections.faqSubtitle', {
            defaultValue: 'Everything you need to know about reservations, pricing, and cancellations.',
          })}
        </p>
      </div>

      <div className="space-y-3">
        {FAQS.map((item, idx) => {
          const open = openIndex === idx;
          return (
            <Card key={item.q} className="overflow-hidden">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenIndex(open ? -1 : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-ink-primary transition-colors hover:bg-surface-muted/50"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 shrink-0 text-ink-secondary transition-transform duration-200',
                    open && 'rotate-180 text-brand-indigo'
                  )}
                  aria-hidden="true"
                />
              </button>
              <AnimatePresence initial={false}>
                {open ? (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-surface-border px-5 py-3.5 text-xs leading-relaxed text-ink-secondary">
                      {item.a}
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
