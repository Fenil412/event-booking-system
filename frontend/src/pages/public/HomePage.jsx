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
  AnimatedGradientText,
  Card3D,
  MarqueeStrip,
  RevealBlock,
  ShimmerButton,
  SpotlightBackground,
} from '@/components/animations/MagicEffects.jsx';
import EventCard from '@/components/events/EventCard.jsx';
import EventSkeletonGrid from '@/components/events/EventSkeleton.jsx';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card } from '@/components/ui/Card.jsx';
import { Input } from '@/components/ui/Input.jsx';
import { useAuth } from '@/hooks/useAuth.js';
import { useEventsList } from '@/hooks/useEvents.js';
import { useLanguage } from '@/hooks/useLanguage.js';
import { EVENT_CATEGORIES, HERO_EVENT_IMAGE } from '@/utils/constants.js';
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
    limit: 6,
    sortBy: 'date',
    sortOrder: 'asc',
    upcoming: 'true',
  });

  const events = data?.events || [];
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
        <SpotlightBackground />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <RevealBlock className="lg:col-span-7">
            <Badge variant="indigo" className="mb-5 px-3 py-1">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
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
              <ShimmerButton type="submit" className="shrink-0">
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
            <Card3D>
              <div className="relative overflow-hidden rounded-3xl border border-surface-border bg-surface-card p-3 shadow-2xl">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl">
                  <img
                    src={HERO_EVENT_IMAGE}
                    alt={t('events:hero.headline')}
                    fetchpriority="high"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between rounded-2xl border border-surface-border bg-surface-secondary px-4 py-3">
                  <div>
                    <p className="text-xs font-medium text-ink-secondary">
                      {t('events:sections.statsTitle')}
                    </p>
                    <p className="text-sm font-bold text-ink-primary">
                      {formatNumber(totalUpcoming, language)} {t('common:status.upcoming')}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 rounded-xl bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-500">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>{t('events:whyCards.atomicTitle')}</span>
                  </div>
                </div>
              </div>
            </Card3D>
          </RevealBlock>
        </div>

        <div className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
          <MarqueeStrip
            items={EVENT_CATEGORIES.map((category) => ({
              label: t(`events:categories.${category}`),
              to: `/events?category=${encodeURIComponent(category)}`,
            }))}
          />
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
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
          {EVENT_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category] || Sparkles;
            return (
              <Link
                key={category}
                to={`/events?category=${encodeURIComponent(category)}`}
                className="group perspective-card"
              >
                <Card
                  variant="interactive"
                  className="perspective-card-inner flex items-center gap-3.5 p-4"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-indigo/10 text-brand-indigo transition-transform group-hover:scale-110">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="truncate text-sm font-semibold text-ink-primary">
                    {t(`events:categories.${category}`)}
                  </span>
                </Card>
              </Link>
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
          ) : events.length === 0 ? (
            <Card className="p-10 text-center text-sm text-ink-secondary">
              {t('events:explore.emptyTitle')}
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((ev, idx) => (
                <EventCard key={ev.id} event={ev} priority={idx < 3} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Us & How It Works */}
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
          ].map((item) => (
            <Card key={item.title} className="p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-indigo/10 text-brand-indigo">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-ink-primary">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{item.desc}</p>
            </Card>
          ))}
        </div>

        {/* How It Works */}
        <div className="mt-16 rounded-3xl border border-surface-border bg-surface-card p-8 sm:p-10">
          <h2 className="text-xl font-bold text-ink-primary sm:text-2xl">
            {t('events:sections.howTitle')}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                num: '01',
                title: t('events:howSteps.step1Title'),
                desc: t('events:howSteps.step1Desc'),
              },
              {
                num: '02',
                title: t('events:howSteps.step2Title'),
                desc: t('events:howSteps.step2Desc'),
              },
              {
                num: '03',
                title: t('events:howSteps.step3Title'),
                desc: t('events:howSteps.step3Desc'),
              },
            ].map((step) => (
              <div key={step.num} className="space-y-2">
                <span className="inline-block font-mono text-xs font-bold text-brand-indigo">
                  {step.num}
                </span>
                <h3 className="text-base font-semibold text-ink-primary">{step.title}</h3>
                <p className="text-sm text-ink-secondary">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Stats & Final CTA */}
      <section className="border-t border-surface-border bg-gradient-to-b from-surface-secondary to-surface-bg py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 rounded-3xl border border-surface-border bg-surface-card p-8 sm:p-12 lg:grid-cols-12 lg:items-center">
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
                <Users className="h-5 w-5 text-brand-indigo" />
                <p className="mt-3 text-2xl font-bold text-ink-primary">
                  {formatNumber(totalUpcoming, language)}
                </p>
                <p className="text-xs text-ink-secondary">{t('common:status.upcoming')}</p>
              </div>
              <div className="rounded-2xl border border-surface-border bg-surface-secondary p-4">
                <Ticket className="h-5 w-5 text-brand-cyan" />
                <p className="mt-3 text-2xl font-bold text-ink-primary">
                  {formatNumber(totalSeatsAvailable, language)}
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
