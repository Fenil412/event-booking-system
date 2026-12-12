import {
  ArrowRight,
  Briefcase,
  Clapperboard,
  Cpu,
  Lock,
  Mic2,
  Music,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trophy,
  Users,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import {
  AnimatedCounter,
  AuroraBeamsBackground,
  FloatingGeometricShapes,
} from '@/components/animations/BackgroundEffects.jsx';
import {
  AnimatedGradientText,
  MarqueeStrip,
  RevealBlock,
  ScrollReveal,
  ShimmerButton,
} from '@/components/animations/MagicEffects.jsx';
import SplineTicketShowcase from '@/components/animations/SplineTicketShowcase.jsx';
import LordIcon from '@/components/common/LordIcon.jsx';
import EventCard from '@/components/events/EventCard.jsx';
import {
  CityHubDiscoverySection,
  CosmicUniverseSection,
  EventJourneySection,
  ExperienceDiscoverySection,
  ExploreByMoodSection,
  FaqAccordionSection,
  TrendingCarouselSection,
  VisualGallerySection,
} from '@/components/events/HomeSections.jsx';
import EventSkeletonGrid from '@/components/events/EventSkeleton.jsx';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card } from '@/components/ui/Card.jsx';
import { Input } from '@/components/ui/Input.jsx';
import { MerakiFeatureSplitCard } from '@/components/ui/LibraryShowcasePrimitives.jsx';
import { useAuth } from '@/hooks/useAuth.js';
import { useEventsList } from '@/hooks/useEvents.js';
import { useLanguage } from '@/hooks/useLanguage.js';
import {
  CATEGORY_IMAGES,
  EVENT_CATEGORIES,
  FALLBACK_EVENT_IMAGE,
} from '@/utils/constants.js';
import { formatNumber } from '@/utils/formatters.js';

const CATEGORY_ICONS = {
  Music,
  Technology: Cpu,
  Business: Briefcase,
  Sports: Trophy,
  Entertainment: Sparkles,
  Conferences: Mic2,
  Theatre: Clapperboard,
  Workshops: Wrench,
};

export default function HomePage() {
  const { t } = useTranslation(['events', 'common']);
  const { isAuthenticated } = useAuth();
  const { language } = useLanguage();
  const [heroQuery, setHeroQuery] = useState('');
  const navigate = useNavigate();

  const { data, isLoading } = useEventsList({
    page: 1,
    limit: 9,
    sortBy: 'date',
    sortOrder: 'asc',
    upcoming: 'true',
  });

  const events = data?.events || [];
  const featuredList = events.slice(0, 6);
  const heroFeaturedEvent = events[0] || null;
  const totalUpcoming = data?.pagination?.total ?? events.length;
  const totalSeatsAvailable = events.reduce(
    (sum, ev) => sum + Number(ev.availableSeats || 0),
    0
  );

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const trimmed = heroQuery.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/events');
  };

  return (
    <>
      <Helmet>
        <title>{`${t('common:brand')} — ${t('events:hero.headline')}`}</title>
        <meta name="description" content={t('events:hero.description')} />
      </Helmet>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-surface-border pb-16 pt-12 sm:pb-24 sm:pt-20">
        <AuroraBeamsBackground />
        <FloatingGeometricShapes />

        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <RevealBlock className="lg:col-span-7">
            <Badge variant="indigo" className="mb-5 px-3 py-1">
              <LordIcon name="sparkles" size={14} playOnMount />
              <span>{t('events:hero.badge')}</span>
            </Badge>

            <h1 className="text-4xl font-extrabold tracking-tight text-ink-primary sm:text-5xl lg:text-6xl">
              <AnimatedGradientText>{t('events:hero.headline')}</AnimatedGradientText>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
              {t('events:hero.description')}
            </p>

            <form
              onSubmit={handleHeroSearch}
              className="mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <Input
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder={t('events:hero.searchPlaceholder')}
                  className="h-11 pl-10"
                />
              </div>
              <ShimmerButton type="submit" className="shrink-0" data-cursor-label="Explore">
                <span>{t('events:hero.ctaExplore')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ShimmerButton>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button variant="outline" size="sm" asChild>
                <Link to="/events">{t('events:sections.viewAll')}</Link>
              </Button>
              {isAuthenticated ? (
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/dashboard/bookings">{t('events:hero.ctaDashboard')}</Link>
                </Button>
              ) : null}
            </div>
          </RevealBlock>

          <RevealBlock delay={0.12} className="lg:col-span-5">
            <SplineTicketShowcase
              featuredEvent={heroFeaturedEvent}
              totalUpcoming={totalUpcoming}
              totalSeats={totalSeatsAvailable}
            />
          </RevealBlock>
        </div>

        <div className="relative z-10 mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
          <MarqueeStrip
            animated
            items={EVENT_CATEGORIES.map((category) => ({
              label: t(`events:categories.${category}`),
              to: `/events?category=${encodeURIComponent(category)}`,
              icon: CATEGORY_ICONS[category],
            }))}
          />
        </div>
      </section>

      {/* Explore by Mood */}
      <ExploreByMoodSection />

      {/* Slow-Motion Space & 3D Cosmic Universe Stage */}
      <CosmicUniverseSection
        totalUpcoming={totalUpcoming}
        totalSeats={totalSeatsAvailable}
      />

      {/* Interactive Experience Finder */}
      <ExperienceDiscoverySection />

      {/* Trending Carousel */}
      <TrendingCarouselSection events={events} />

      {/* Events Near You / Indian City Hubs */}
      <CityHubDiscoverySection events={events} />

      {/* Editorial Visual Spotlight Gallery */}
      <VisualGallerySection />

      {/* Categories */}
      <section id="categories" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
              {t('events:sections.categoriesTitle')}
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">
              {t('events:sections.categoriesSubtitle')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {EVENT_CATEGORIES.map((category, idx) => {
            const Icon = CATEGORY_ICONS[category] || Sparkles;
            const thumb = CATEGORY_IMAGES[category] || FALLBACK_EVENT_IMAGE;
            return (
              <ScrollReveal key={category} delay={idx * 0.04}>
                <Link
                  to={`/events?category=${encodeURIComponent(category)}`}
                  data-cursor="card"
                  className="group perspective-card block"
                >
                  <Card
                    variant="interactive"
                    className="perspective-card-inner relative flex items-center gap-3.5 overflow-hidden p-4"
                  >
                    <img
                      src={thumb}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_EVENT_IMAGE;
                      }}
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.14] transition-all duration-500 group-hover:scale-110 group-hover:opacity-[0.24]"
                    />
                    <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-indigo/15 text-brand-indigo backdrop-blur-sm transition-transform group-hover:scale-110">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="relative z-10 truncate text-sm font-semibold text-ink-primary">
                      {t(`events:categories.${category}`)}
                    </span>
                  </Card>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* Featured Upcoming Events */}
      <section className="border-y border-surface-border bg-surface-secondary/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
                {t('events:sections.featuredTitle')}
              </h2>
              <p className="mt-2 text-sm text-ink-secondary">
                {t('events:sections.featuredSubtitle')}
              </p>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/events">
                <span>{t('events:sections.viewAll')}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {isLoading ? (
            <EventSkeletonGrid count={3} />
          ) : featuredList.length === 0 ? (
            <Card className="p-10 text-center text-sm text-ink-secondary">
              {t('events:explore.emptyTitle')}
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredList.map((ev, idx) => (
                <ScrollReveal key={ev.id} delay={idx * 0.06} className="h-full">
                  <EventCard event={ev} priority={idx < 3} />
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Us & Your Event Journey */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
            {t('events:sections.whyTitle')}
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-ink-secondary">
            {t('events:sections.whySubtitle')}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: t('events:whyCards.atomicTitle'),
              desc: t('events:whyCards.atomicDesc'),
            },
            {
              icon: Lock,
              title: t('events:whyCards.securityTitle'),
              desc: t('events:whyCards.securityDesc'),
            },
            {
              icon: RefreshCw,
              title: t('events:whyCards.instantTitle'),
              desc: t('events:whyCards.instantDesc'),
            },
          ].map((item, idx) => (
            <ScrollReveal key={item.title} delay={idx * 0.07} className="h-full">
              <MerakiFeatureSplitCard
                icon={item.icon}
                title={item.title}
                description={item.desc}
                to="/events"
                ctaLabel={t('events:sections.viewAll')}
              />
            </ScrollReveal>
          ))}
        </div>

        <EventJourneySection />
      </section>

      {/* FAQ Section */}
      <FaqAccordionSection />

      {/* Platform Highlights & Final CTA */}
      <section className="border-t border-surface-border/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="glassy-surface-premium relative grid grid-cols-1 gap-6 overflow-hidden rounded-3xl border border-surface-border/80 p-8 sm:p-12 lg:grid-cols-12 lg:items-center">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-brand-indigo via-brand-cyan to-brand-violet opacity-85"
            />
            <div className="lg:col-span-7">
              <h2 className="text-2xl font-bold text-ink-primary sm:text-3xl">
                {t('events:sections.ctaTitle')}
              </h2>
              <p className="mt-2 text-sm text-ink-secondary sm:text-base">
                {t('events:sections.ctaSubtitle')}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <ShimmerButton onClick={() => navigate('/events')}>
                  <Ticket className="h-4 w-4" aria-hidden="true" />
                  <span>{t('events:hero.ctaExplore')}</span>
                </ShimmerButton>
                {!isAuthenticated ? (
                  <Button variant="outline" size="lg" asChild>
                    <Link to="/register">{t('common:nav.register')}</Link>
                  </Button>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:col-span-5">
              <div className="rounded-2xl border border-surface-border bg-surface-secondary p-4">
                <Users className="h-5 w-5 text-brand-indigo" aria-hidden="true" />
                <p className="mt-3 text-2xl font-bold text-ink-primary">
                  <AnimatedCounter
                    value={totalUpcoming}
                    formatter={(val) => formatNumber(val, language)}
                  />
                </p>
                <p className="text-xs text-ink-secondary">{t('common:status.upcoming')}</p>
              </div>
              <div className="rounded-2xl border border-surface-border bg-surface-secondary p-4">
                <Ticket className="h-5 w-5 text-brand-cyan" aria-hidden="true" />
                <p className="mt-3 text-2xl font-bold text-ink-primary">
                  <AnimatedCounter
                    value={totalSeatsAvailable}
                    formatter={(val) => formatNumber(val, language)}
                  />
                </p>
                <p className="text-xs text-ink-secondary">{t('events:details.seatsAvailable')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
