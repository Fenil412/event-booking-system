import { Filter, LayoutGrid, List, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '@/components/ui/Button.jsx';
import { Input, Label } from '@/components/ui/Input.jsx';
import Switch from '@/components/ui/Switch.jsx';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/Tabs.jsx';
import { EVENT_CATEGORIES } from '@/utils/constants.js';

export function EventFilters({
  filters,
  onChange,
  onReset,
  layout,
  onLayoutChange,
}) {
  const { t } = useTranslation(['events', 'common']);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const update = (key, value) => onChange({ ...filters, [key]: value, page: 1 });

  const renderFilterFields = () => (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <Label className="mb-1 block text-xs text-ink-secondary">
          {t('events:explore.filters.venue')}
        </Label>
        <Input
          value={filters.venue || ''}
          onChange={(e) => update('venue', e.target.value)}
          placeholder={t('events:explore.filters.venue')}
        />
      </div>

      <div>
        <Label className="mb-1 block text-xs text-ink-secondary">
          {t('events:explore.filters.category')}
        </Label>
        <select
          value={filters.category || ''}
          onChange={(e) => update('category', e.target.value)}
          className="flex h-10 w-full rounded-xl border border-surface-border bg-surface-secondary px-3 text-sm text-ink-primary focus:outline-none focus:ring-2 focus:ring-brand-indigo"
        >
          <option value="">{t('events:explore.filters.allCategories')}</option>
          {EVENT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {t(`events:categories.${cat}`, { defaultValue: cat })}
            </option>
          ))}
        </select>
      </div>

      <div>
        <Label className="mb-1 block text-xs text-ink-secondary">
          {t('events:explore.filters.minPrice')}
        </Label>
        <Input
          type="number"
          min="0"
          step="1"
          value={filters.minPrice || ''}
          onChange={(e) => update('minPrice', e.target.value)}
          placeholder="0"
        />
      </div>

      <div>
        <Label className="mb-1 block text-xs text-ink-secondary">
          {t('events:explore.filters.maxPrice')}
        </Label>
        <Input
          type="number"
          min="0"
          step="1"
          value={filters.maxPrice || ''}
          onChange={(e) => update('maxPrice', e.target.value)}
          placeholder="5000"
        />
      </div>

      <div>
        <Label className="mb-1 block text-xs text-ink-secondary">
          {t('events:explore.filters.startDate')}
        </Label>
        <Input
          type="date"
          value={filters.startDate || ''}
          onChange={(e) => update('startDate', e.target.value)}
        />
      </div>

      <div>
        <Label className="mb-1 block text-xs text-ink-secondary">
          {t('events:explore.filters.endDate')}
        </Label>
        <Input
          type="date"
          value={filters.endDate || ''}
          onChange={(e) => update('endDate', e.target.value)}
        />
      </div>

      <div>
        <Label className="mb-1 block text-xs text-ink-secondary">
          {t('events:explore.filters.sortBy')}
        </Label>
        <select
          value={`${filters.sortBy || 'date'}:${filters.sortOrder || 'asc'}`}
          onChange={(e) => {
            const [sortBy, sortOrder] = e.target.value.split(':');
            onChange({ ...filters, sortBy, sortOrder, page: 1 });
          }}
          className="flex h-10 w-full rounded-xl border border-surface-border bg-surface-secondary px-3 text-sm text-ink-primary focus:outline-none focus:ring-2 focus:ring-brand-indigo"
        >
          <option value="date:asc">{t('events:explore.filters.sortDateAsc')}</option>
          <option value="date:desc">{t('events:explore.filters.sortDateDesc')}</option>
          <option value="ticketPrice:asc">{t('events:explore.filters.sortPriceAsc')}</option>
          <option value="ticketPrice:desc">{t('events:explore.filters.sortPriceDesc')}</option>
          <option value="name:asc">{t('events:explore.filters.sortNameAsc')}</option>
        </select>
      </div>

      <div className="flex items-end gap-2">
        <div className="flex h-10 flex-1 items-center justify-between gap-2 rounded-xl border border-surface-border bg-surface-secondary px-3 text-sm text-ink-primary">
          <span className="truncate text-xs font-medium">
            {t('events:explore.filters.upcomingOnly')}
          </span>
          <Switch
            checked={filters.upcoming === 'true'}
            onCheckedChange={(checked) => update('upcoming', checked ? 'true' : '')}
            aria-label={t('events:explore.filters.upcomingOnly')}
          />
        </div>
        <Button variant="ghost" size="sm" onClick={onReset} title={t('common:actions.clearFilters')}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <Input
            value={filters.q || ''}
            onChange={(e) => update('q', e.target.value)}
            placeholder={t('events:explore.filters.search')}
            className="pl-10"
          />
        </div>

        {/* Desktop filter popover */}
        <div className="hidden md:block">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>{t('common:actions.filter')}</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[700px] max-w-[92vw]">
              {renderFilterFields()}
            </PopoverContent>
          </Popover>
        </div>

        {/* Mobile filter drawer trigger */}
        <Button
          variant="outline"
          className="md:hidden"
          onClick={() => setMobileDrawerOpen(true)}
        >
          <Filter className="h-4 w-4" aria-hidden="true" />
          <span>{t('common:actions.filter')}</span>
        </Button>

        <Button variant="ghost" size="sm" onClick={onReset}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">{t('common:actions.clearFilters')}</span>
        </Button>

        {onLayoutChange ? (
          <div className="inline-flex rounded-xl border border-surface-border bg-surface-secondary p-1">
            <button
              type="button"
              onClick={() => onLayoutChange('grid')}
              aria-label={t('events:explore.gridView')}
              className={`rounded-lg p-1.5 ${
                layout === 'grid'
                  ? 'bg-brand-indigo text-white'
                  : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onLayoutChange('list')}
              aria-label={t('events:explore.listView')}
              className={`rounded-lg p-1.5 ${
                layout === 'list'
                  ? 'bg-brand-indigo text-white'
                  : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        ) : null}
      </div>

      {/* Inline quick filter strip on desktop */}
      <div className="hidden rounded-2xl border border-surface-border bg-surface-card p-4 lg:block">
        {renderFilterFields()}
      </div>

      {/* Mobile filter drawer */}
      {mobileDrawerOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end md:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-full flex-col bg-surface-card p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-surface-border pb-3">
              <h3 className="text-base font-semibold text-ink-primary">
                {t('common:actions.filter')}
              </h3>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="rounded-lg p-1 text-ink-secondary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{renderFilterFields()}</div>
            <div className="mt-4 flex gap-2 border-t border-surface-border pt-4">
              <Button variant="outline" className="flex-1" onClick={onReset}>
                {t('common:actions.clearFilters')}
              </Button>
              <Button className="flex-1" onClick={() => setMobileDrawerOpen(false)}>
                {t('common:actions.confirm')}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default EventFilters;
