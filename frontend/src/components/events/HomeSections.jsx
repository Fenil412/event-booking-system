import useEmblaCarousel from 'embla-carousel-react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  Flame,
  Handshake,
  HelpCircle,
  LocateFixed,
  MapPin,
  Music,
  Navigation,
  Palette,
  Search,
  Sparkles,
  Ticket,
  Trophy,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ScrollReveal } from '@/components/animations/MagicEffects.jsx';
import EventCard from '@/components/events/EventCard.jsx';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card } from '@/components/ui/Card.jsx';
import { Input, SelectInput } from '@/components/ui/Input.jsx';
import {
  AnimateAccordionRow,
  BeautifulNebulaPanel,
  CossCommandDock,
  DaisyCosmicBadge,
  EightBitStarChip,
  EldoraCosmicOrb,
  FancyHoloBorderPill,
  FloatCosmicBanner,
  FlowbiteTimelineCard,
  FlyonGradientStatDeck,
  GlassySurface,
  JollyAccessibleChip,
  KiboLiveTicker,
  LightswindOrbitalCard,
  RetroPixelBadge,
  SmoothOrbitalTabs,
  TwentyFirstCosmicCard,
} from '@/components/ui/LibraryShowcasePrimitives.jsx';
import useUiStore from '@/store/uiStore.js';
import {
  EVENT_CATEGORIES,
  EXPERIENCE_GALLERY,
  FALLBACK_EVENT_IMAGE,
} from '@/utils/constants.js';
import { cn } from '@/utils/cn.js';

const MOODS = [
  {
    id: 'music',
    titleKey: 'moods.musicTitle',
    titleDefault: 'Feel the Music',
    descKey: 'moods.musicDesc',
    descDefault: 'Concerts, acoustic evenings, and live festivals.',
    category: 'Music',
    icon: Music,
    gradient: 'from-indigo-500/15 via-violet-500/10 to-transparent',
    accent: 'text-indigo-500',
  },
  {
    id: 'learn',
    titleKey: 'moods.learnTitle',
    titleDefault: 'Learn Something New',
    descKey: 'moods.learnDesc',
    descDefault: 'Hands-on bootcamps, coding labs, and masterclasses.',
    category: 'Workshops',
    icon: Cpu,
    gradient: 'from-cyan-500/15 via-blue-500/10 to-transparent',
    accent: 'text-cyan-500',
  },
  {
    id: 'network',
    titleKey: 'moods.networkTitle',
    titleDefault: 'Build Your Network',
    descKey: 'moods.networkDesc',
    descDefault: 'Founders summits, SaaS forums, and leadership mixers.',
    category: 'Business',
    icon: Handshake,
    gradient: 'from-violet-500/15 via-fuchsia-500/10 to-transparent',
    accent: 'text-violet-500',
  },
  {
    id: 'sports',
    titleKey: 'moods.sportsTitle',
    titleDefault: 'Experience Sports',
    descKey: 'moods.sportsDesc',
    descDefault: 'Floodlit stadium nights, marathons, and championships.',
    category: 'Sports',
    icon: Trophy,
    gradient: 'from-emerald-500/15 via-teal-500/10 to-transparent',
    accent: 'text-emerald-500',
  },
  {
    id: 'art',
    titleKey: 'moods.artTitle',
    titleDefault: 'Discover Stage & Art',
    descKey: 'moods.artDesc',
    descDefault: 'Contemporary drama, heritage theatre, and live ensembles.',
    category: 'Theatre',
    icon: Palette,
    gradient: 'from-amber-500/15 via-orange-500/10 to-transparent',
    accent: 'text-amber-500',
  },
  {
    id: 'people',
    titleKey: 'moods.peopleTitle',
    titleDefault: 'Meet New People',
    descKey: 'moods.peopleDesc',
    descDefault: 'Standup specials, symphonies, and curated experiences.',
    category: 'Entertainment',
    icon: Sparkles,
    gradient: 'from-rose-500/15 via-pink-500/10 to-transparent',
    accent: 'text-rose-500',
  },
];

const JOURNEY_STEPS = [
  {
    num: '01',
    titleKey: 'journey.step1Title',
    titleDefault: 'Discover an Event',
    descKey: 'journey.step1Desc',
    descDefault: 'Filter by category, city venue, date range, and ticket budget.',
    icon: Compass,
  },
  {
    num: '02',
    titleKey: 'journey.step2Title',
    titleDefault: 'Select Your Tickets',
    descKey: 'journey.step2Desc',
    descDefault: 'Choose seat quantity with instant Decimal-exact INR previews.',
    icon: Ticket,
  },
  {
    num: '03',
    titleKey: 'journey.step3Title',
    titleDefault: 'Confirm Atomically',
    descKey: 'journey.step3Desc',
    descDefault: 'PostgreSQL row-level locking reserves seats with zero overbooking.',
    icon: Flame,
  },
  {
    num: '04',
    titleKey: 'journey.step4Title',
    titleDefault: 'Enjoy & Manage',
    descKey: 'journey.step4Desc',
    descDefault: 'Access your pass anytime or cancel pre-event to restore seats.',
    icon: Sparkles,
  },
];

const FAQS = [
  {
    qKey: 'faq.q1',
    qDefault: 'How does Velora prevent double-booking on popular events?',
    aKey: 'faq.a1',
    aDefault:
      'Every booking runs inside an ACID PostgreSQL transaction using row-level locks (SELECT ... FOR UPDATE) and conditional seat checks so simultaneous buyers can never exceed available capacity.',
  },
  {
    qKey: 'faq.q2',
    qDefault: 'Can I cancel my booking if my plans change?',
    aKey: 'faq.a2',
    aDefault:
      'Yes. Confirmed bookings can be cancelled anytime before the event start timestamp from My Bookings or Booking Details, restoring seats atomically back to inventory.',
  },
  {
    qKey: 'faq.q3',
    qDefault: 'How is my account session secured?',
    aKey: 'faq.a3',
    aDefault:
      'Authentication uses short-lived HTTP-only JWT cookies, SHA-256 hashed refresh token rotation with reuse detection, and double-submit X-CSRF-Token validation—zero tokens are stored in localStorage.',
  },
  {
    qKey: 'faq.q4',
    qDefault: 'Are final ticket prices verified on the server?',
    aKey: 'faq.a4',
    aDefault:
      'Yes. Frontend previews use decimal.js for display only; the authoritative ticket price and total are locked and calculated inside the backend database transaction.',
  },
];

export function ExploreByMoodSection() {
  const { t } = useTranslation('events');

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <Badge variant="cyan" className="mb-2">
            {t('moods.badge', { defaultValue: 'Curated Discovery' })}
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
        {MOODS.map((mood, idx) => {
          const Icon = mood.icon;
          return (
            <ScrollReveal key={mood.id} delay={idx * 0.05} className="h-full">
              <Link
                to={`/events?category=${encodeURIComponent(mood.category)}`}
                data-cursor="card"
                className="group block h-full"
              >
                <Card
                  variant="interactive"
                  className={cn(
                    'hover-cosmic-lift relative h-full overflow-hidden p-5 bg-gradient-to-br',
                    mood.gradient
                  )}
                >
                  <div
                    aria-hidden="true"
                    className="space-starfield-far pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-45"
                  />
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
                        {t(mood.titleKey, { defaultValue: mood.titleDefault })}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        {t(mood.descKey, { defaultValue: mood.descDefault })}
                      </p>
                    </div>
                  </div>
                </Card>
              </Link>
            </ScrollReveal>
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
      <GlassySurface accentTop className="p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-xl font-bold tracking-tight text-ink-primary sm:text-2xl">
              {t('sections.discoverTitle', { defaultValue: 'Find Your Next Experience' })}
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              {t('sections.discoverSubtitle', {
                defaultValue: 'Filter instantly by category, city or venue, and budget.',
              })}
            </p>
          </div>
          <KiboLiveTicker
            tone="cyan"
            label={t('discover.liveSync', { defaultValue: 'Real-Time Inventory' })}
            badge="LIVE"
          />
        </div>

        <form onSubmit={handleDiscover} className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <SelectInput
            aria-label="Select event category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-11"
          >
            <option value="">{t('discover.allCategories', { defaultValue: 'All Categories' })}</option>
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {t(`categories.${cat}`, { defaultValue: cat })}
              </option>
            ))}
          </SelectInput>

          <div className="relative">
            <MapPin
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <Input
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder={t('discover.venuePlaceholder', {
                defaultValue: 'City or venue (e.g. Mumbai)',
              })}
              className="h-11 pl-9"
            />
          </div>

          <SelectInput
            aria-label="Select maximum price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="h-11"
          >
            <option value="">{t('discover.anyBudget', { defaultValue: 'Any Budget' })}</option>
            <option value="1000">{t('discover.under1k', { defaultValue: 'Under ₹1,000' })}</option>
            <option value="2500">{t('discover.under2500', { defaultValue: 'Under ₹2,500' })}</option>
            <option value="5000">{t('discover.under5k', { defaultValue: 'Under ₹5,000' })}</option>
          </SelectInput>

          <Button type="submit" size="lg" className="h-11">
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{t('discover.ctaButton', { defaultValue: 'Discover Events' })}</span>
          </Button>
        </form>
      </GlassySurface>
    </section>
  );
}

export function EventJourneySection() {
  const { t } = useTranslation('events');

  return (
    <GlassySurface accentTop className="mt-16 rounded-3xl p-6 sm:p-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-ink-primary sm:text-2xl">
          {t('sections.howTitle', { defaultValue: 'Your Event Journey' })}
        </h2>
        <RetroPixelBadge>
          {t('journey.badge', { defaultValue: 'Live Transactional Flow' })}
        </RetroPixelBadge>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {JOURNEY_STEPS.map((step, idx) => (
          <ScrollReveal key={step.num} delay={idx * 0.06} className="h-full">
            <FlowbiteTimelineCard
              num={step.num}
              icon={step.icon}
              title={t(step.titleKey, { defaultValue: step.titleDefault })}
              description={t(step.descKey, { defaultValue: step.descDefault })}
              isLast={idx === JOURNEY_STEPS.length - 1}
            />
          </ScrollReveal>
        ))}
      </div>
    </GlassySurface>
  );
}

const INDIA_CITY_HUBS = [
  { name: 'Mumbai', query: 'Mumbai', lat: 19.076, lng: 72.8777 },
  { name: 'New Delhi', query: 'Delhi', lat: 28.6139, lng: 77.209 },
  { name: 'Bengaluru', query: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
  { name: 'Ahmedabad', query: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
  { name: 'Pune', query: 'Pune', lat: 18.5204, lng: 73.8567 },
  { name: 'Hyderabad', query: 'Hyderabad', lat: 17.385, lng: 78.4867 },
  { name: 'Chennai', query: 'Chennai', lat: 13.0827, lng: 80.2707 },
  { name: 'Kolkata', query: 'Kolkata', lat: 22.5726, lng: 88.3639 },
  { name: 'Jaipur', query: 'Jaipur', lat: 26.9124, lng: 75.7873 },
  { name: 'Kochi', query: 'Kochi', lat: 9.9312, lng: 76.2673 },
  { name: 'Goa', query: 'Goa', lat: 15.2993, lng: 74.124 },
];

function getHaversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 6371 * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function CityHubDiscoverySection({ events = [] }) {
  const { t } = useTranslation('events');
  const [locating, setLocating] = useState(false);
  const [detectedCity, setDetectedCity] = useState(null);

  const handleDetectCity = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      toast.error(t('cityHub.geoUnsupported', { defaultValue: 'Browser location is unavailable on this device.' }));
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        let closest = INDIA_CITY_HUBS[0];
        let minDistance = Infinity;
        for (const hub of INDIA_CITY_HUBS) {
          const dist = getHaversineKm(latitude, longitude, hub.lat, hub.lng);
          if (dist < minDistance) {
            minDistance = dist;
            closest = hub;
          }
        }
        setDetectedCity(closest);
        setLocating(false);
        toast.success(
          t('cityHub.nearestMatch', {
            city: closest.name,
            defaultValue: `Nearest city hub: ${closest.name}`,
          })
        );
      },
      () => {
        setLocating(false);
        toast.error(
          t('cityHub.geoDenied', {
            defaultValue: 'Location permission was denied. Pick any city hub manually below.',
          })
        );
      },
      { timeout: 8000, maximumAge: 300000 }
    );
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <ScrollReveal>
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="indigo" className="mb-2">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              <span>{t('cityHub.badge', { defaultValue: 'City Discovery' })}</span>
            </Badge>
            <h2 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
              {t('cityHub.title', { defaultValue: "Events Across India's Cultural Hubs" })}
            </h2>
            <p className="mt-1.5 text-sm text-ink-secondary">
              {t('cityHub.subtitle', {
                defaultValue: 'Jump directly into upcoming experiences in major venues or locate your nearest city.',
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {detectedCity ? (
              <Button variant="primary" size="sm" asChild>
                <Link to={`/events?venue=${encodeURIComponent(detectedCity.query)}`}>
                  <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {t('cityHub.exploreCity', {
                      city: detectedCity.name,
                      defaultValue: `Explore ${detectedCity.name} events`,
                    })}
                  </span>
                </Link>
              </Button>
            ) : null}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDetectCity}
              disabled={locating}
            >
              <LocateFixed className={cn('h-3.5 w-3.5', locating && 'animate-spin')} aria-hidden="true" />
              <span>
                {locating
                  ? t('cityHub.detecting', { defaultValue: 'Locating...' })
                  : t('cityHub.detectCity', { defaultValue: 'Detect my city' })}
              </span>
            </Button>
          </div>
        </div>

        <nav aria-label="Indian city hubs" className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {INDIA_CITY_HUBS.map((city, idx) => {
            const matchCount = events.filter((ev) =>
              String(ev.venue || '').toLowerCase().includes(city.query.toLowerCase())
            ).length;
            const isMatchedCity = detectedCity?.name === city.name;

            return (
              <ScrollReveal key={city.name} delay={idx * 0.025}>
                <Link
                  to={`/events?venue=${encodeURIComponent(city.query)}`}
                  data-cursor="link"
                  className={cn(
                    'group flex items-center justify-between gap-2 rounded-xl border bg-surface-card px-3.5 py-2.5 text-sm font-medium transition-all hover:-translate-y-0.5 hover:border-brand-indigo/60 hover:bg-brand-indigo/5 hover:text-brand-indigo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]',
                    isMatchedCity
                      ? 'border-brand-indigo bg-brand-indigo/10 text-brand-indigo shadow-sm'
                      : 'border-surface-border text-ink-primary'
                  )}
                >
                  <span className="flex items-center gap-2 truncate">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-indigo/80 group-hover:text-brand-indigo" aria-hidden="true" />
                    <span className="truncate">{city.name}</span>
                  </span>
                  {matchCount > 0 ? (
                    <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-semibold text-ink-secondary">
                      {matchCount}
                    </span>
                  ) : null}
                </Link>
              </ScrollReveal>
            );
          })}
        </nav>
      </ScrollReveal>
    </section>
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
          <span>{t('faq.badge', { defaultValue: 'Support & Trust' })}</span>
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
            <AnimateAccordionRow
              key={item.qKey}
              question={t(item.qKey, { defaultValue: item.qDefault })}
              answer={t(item.aKey, { defaultValue: item.aDefault })}
              isOpen={open}
              onToggle={() => setOpenIndex(open ? -1 : idx)}
            />
          );
        })}
      </div>
    </section>
  );
}

export function VisualGallerySection() {
  const { t } = useTranslation('events');

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <ScrollReveal>
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="violet" className="mb-2">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>{t('gallery.badge', { defaultValue: 'Editorial Spotlight' })}</span>
            </Badge>
            <h2 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
              {t('gallery.title', { defaultValue: 'Moments Captured Across Live Stages' })}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-ink-secondary">
              {t('gallery.subtitle', {
                defaultValue:
                  'Explore high-energy concerts, summit stages, creative workshops, and floodlit arenas ready for your next night out.',
              })}
            </p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/events">{t('sections.viewAll', { defaultValue: 'View all events' })}</Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
          {EXPERIENCE_GALLERY.map((item, idx) => (
            <ScrollReveal
              key={item.id}
              delay={idx * 0.05}
              className={cn('h-full', item.span)}
            >
              <Link
                to={`/events?category=${encodeURIComponent(item.category)}`}
                data-cursor="image"
                data-cursor-label="Explore"
                className="group relative block h-64 overflow-hidden rounded-3xl border border-surface-border bg-surface-card shadow-md transition-all duration-300 hover:-translate-y-1 hover:border-brand-indigo/50 hover:shadow-xl sm:h-72"
              >
                <img
                  src={item.image}
                  alt={t(item.titleKey, { defaultValue: item.titleDefault })}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_EVENT_IMAGE;
                  }}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent transition-opacity group-hover:via-black/20" />
                <div className="absolute left-4 top-4">
                  <Badge variant="indigo" className="bg-black/65 text-white backdrop-blur-md">
                    {t(`categories.${item.category}`, { defaultValue: item.category })}
                  </Badge>
                </div>
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <h3 className="text-base font-bold tracking-tight sm:text-lg">
                    {t(item.titleKey, { defaultValue: item.titleDefault })}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-200/90">
                    {t(item.subtitleKey, { defaultValue: item.subtitleDefault })}
                  </p>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </ScrollReveal>
    </section>
  );
}

/** Eldora UI + 21st.dev + Lightswind + Flyon UI + DaisyUI + Coss UI + Float UI + Jolly UI + 8bitcn 3D Cosmic Stage */
export function CosmicUniverseSection({ totalUpcoming = 0, totalSeats = 0 }) {
  const { t } = useTranslation(['events', 'common']);
  const [orbitFilter, setOrbitFilter] = useState('upcoming');
  const setCommandMenuOpen = useUiStore((s) => s.setCommandMenuOpen);

  const orbitHighlights = {
    upcoming: {
      badge: 'LIVE ORBITAL INVENTORY',
      title: 'Atomic Seat Reservations Across India',
      desc: 'Browse upcoming live festivals, summits, and theatre passes backed by real PostgreSQL row-level locking.',
      to: '/events?upcoming=true',
    },
    concerts: {
      badge: 'AUDIO & STAGE CONSTELLATION',
      title: 'Concerts, Festivals & Acoustic Nights',
      desc: 'Slow-motion visual discovery across arenas and riverfront stages with instant INR ticket calculation.',
      to: '/events?category=Music',
    },
    tech: {
      badge: 'SYSTEMS & AI GALAXY',
      title: 'Engineering Summits & Builder Labs',
      desc: 'Reserve seats for distributed systems, AI infrastructure, and hands-on coding masterclasses.',
      to: '/events?category=Technology',
    },
  };

  const activeOrbit = orbitHighlights[orbitFilter] || orbitHighlights.upcoming;

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <ScrollReveal>
        <BeautifulNebulaPanel>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <EightBitStarChip>COSMIC EVENT STAGE</EightBitStarChip>
              <FancyHoloBorderPill>360° Orbital Universe</FancyHoloBorderPill>
              <h2 className="text-xl font-bold tracking-tight text-ink-primary sm:text-2xl">
                {t('events:sections.cosmicTitle', { defaultValue: 'Interactive Universe Stage' })}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SmoothOrbitalTabs
                value={orbitFilter}
                onChange={setOrbitFilter}
                items={[
                  { value: 'upcoming', label: 'All Upcoming' },
                  { value: 'concerts', label: 'Music Nebula' },
                  { value: 'tech', label: 'Tech Constellation' },
                ]}
              />
              <JollyAccessibleChip
                active={orbitFilter === 'tech'}
                onClick={() => setOrbitFilter('tech')}
              >
                Quick Focus: Tech
              </JollyAccessibleChip>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <EldoraCosmicOrb
                statValue={totalUpcoming > 0 ? `${totalUpcoming}+` : 'LIVE'}
                statLabel="Active Events"
                title="3D Orbital Event Engine"
                subtitle={`${totalSeats.toLocaleString('en-IN')} verifiable seats synchronized in real time.`}
                className="h-full"
              />
            </div>

            <div className="lg:col-span-7">
              <LightswindOrbitalCard className="h-full">
                <TwentyFirstCosmicCard to={activeOrbit.to} className="border-0 bg-transparent p-0 shadow-none">
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      <div className="mb-4 flex flex-wrap items-center gap-2">
                        <EightBitStarChip>{activeOrbit.badge}</EightBitStarChip>
                        <DaisyCosmicBadge>3D Z-Warp Engine</DaisyCosmicBadge>
                        <KiboLiveTicker tone="cyan" label="Solar Telemetry" badge="360°" />
                      </div>
                      <h3 className="card-3d-pop text-2xl font-bold tracking-tight text-ink-primary transition-colors group-hover:text-brand-indigo">
                        {activeOrbit.title}
                      </h3>
                      <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary">
                        {activeOrbit.desc}
                      </p>

                      <FlyonGradientStatDeck
                        className="mt-6"
                        items={[
                          { label: 'Upcoming Live', value: `${totalUpcoming || 0} Events` },
                          { label: 'Inventory', value: `${totalSeats.toLocaleString('en-IN')} Seats` },
                          { label: 'Lock Mode', value: 'ACID Row Lock' },
                        ]}
                      />
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-surface-border/70 pt-5">
                      <span className="text-xs font-medium text-ink-muted">
                        Protected by HTTP-only JWT + PostgreSQL FOR UPDATE
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-indigo">
                        <span>Launch Explorer</span>
                        <Sparkles className="h-4 w-4 transition-transform duration-500 group-hover:rotate-12" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </TwentyFirstCosmicCard>
              </LightswindOrbitalCard>
            </div>
          </div>

          <FloatCosmicBanner
            className="mt-6"
            badge="Quick Discovery"
            title="Navigate Every Event Across India Without Friction"
            description="Jump straight into filtered city hubs, check live seat ratios, and lock passes with zero overbooking."
            primaryAction={
              <Button size="sm" asChild>
                <Link to="/events">{t('events:hero.ctaExplore')}</Link>
              </Button>
            }
            secondaryAction={
              <CossCommandDock
                label="Command Palette"
                shortcut="Ctrl+K"
                onClick={() => setCommandMenuOpen(true)}
              />
            }
          />
        </BeautifulNebulaPanel>
      </ScrollReveal>
    </section>
  );
}
