import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import FormField from '@/components/forms/FormField.jsx';
import Button from '@/components/ui/Button.jsx';
import { Input, Textarea } from '@/components/ui/Input.jsx';
import { EVENT_CATEGORIES } from '@/utils/constants.js';
import { buildEventFormSchema } from '@/utils/validators.js';

function toLocalDateTimeInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
}

export function EventForm({
  initialEvent = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) {
  const { t } = useTranslation(['events', 'common']);
  const isEdit = Boolean(initialEvent);

  const schema = useMemo(
    () => buildEventFormSchema(t, { isEdit }),
    [t, isEdit]
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (initialEvent) {
      reset({
        eventCode: initialEvent.eventCode,
        name: initialEvent.name,
        description: initialEvent.description,
        venue: initialEvent.venue,
        category: initialEvent.category,
        date: toLocalDateTimeInput(initialEvent.date),
        ticketPrice: String(initialEvent.ticketPrice),
        totalSeats: initialEvent.totalSeats,
      });
    } else {
      reset({
        eventCode: '',
        name: '',
        description: '',
        venue: '',
        category: 'Technology',
        date: '',
        ticketPrice: '499.00',
        totalSeats: 100,
      });
    }
  }, [initialEvent, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          id="event-code"
          label={t('events:details.eventCode')}
          error={errors.eventCode?.message}
          required
        >
          <Input
            id="event-code"
            placeholder="EVT-2027-01"
            error={errors.eventCode?.message}
            {...register('eventCode')}
          />
        </FormField>

        <FormField
          id="event-category"
          label={t('events:details.category')}
          error={errors.category?.message}
          required
        >
          <select
            id="event-category"
            className="flex h-10 w-full rounded-xl border border-surface-border bg-surface-secondary px-3 text-sm text-ink-primary focus:outline-none focus:ring-2 focus:ring-brand-indigo"
            {...register('category')}
          >
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {t(`events:categories.${cat}`, { defaultValue: cat })}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <FormField id="event-name" label="Name" error={errors.name?.message} required>
        <Input id="event-name" error={errors.name?.message} {...register('name')} />
      </FormField>

      <FormField
        id="event-venue"
        label={t('events:details.venue')}
        error={errors.venue?.message}
        required
      >
        <Input id="event-venue" error={errors.venue?.message} {...register('venue')} />
      </FormField>

      <FormField
        id="event-description"
        label={t('events:details.about')}
        error={errors.description?.message}
        required
      >
        <Textarea
          id="event-description"
          error={errors.description?.message}
          {...register('description')}
        />
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FormField
          id="event-date"
          label={t('events:details.dateTime')}
          error={errors.date?.message}
          required
        >
          <Input
            id="event-date"
            type="datetime-local"
            error={errors.date?.message}
            {...register('date')}
          />
        </FormField>

        <FormField
          id="event-price"
          label={t('events:details.ticketPrice')}
          error={errors.ticketPrice?.message}
          required
        >
          <Input
            id="event-price"
            error={errors.ticketPrice?.message}
            {...register('ticketPrice')}
          />
        </FormField>

        <FormField
          id="event-seats"
          label="Total Seats"
          error={errors.totalSeats?.message}
          required
        >
          <Input
            id="event-seats"
            type="number"
            min="0"
            error={errors.totalSeats?.message}
            {...register('totalSeats')}
          />
        </FormField>
      </div>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel}>
            {t('common:actions.cancel')}
          </Button>
        ) : null}
        <Button type="submit" loading={isSubmitting}>
          {isEdit ? t('common:actions.save') : t('common:actions.create')}
        </Button>
      </div>
    </form>
  );
}

export default EventForm;
