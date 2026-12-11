import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import FormField from '@/components/forms/FormField.jsx';
import Button from '@/components/ui/Button.jsx';
import { Input, Textarea } from '@/components/ui/Input.jsx';
import { EVENT_CATEGORIES, FALLBACK_EVENT_IMAGE } from '@/utils/constants.js';
import { buildEventFormSchema } from '@/utils/validators.js';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

function toLocalDateTimeParts(iso) {
  if (!iso) return { datePart: '', timePart: '18:00' };
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { datePart: '', timePart: '18:00' };
  const offset = d.getTimezoneOffset() * 60000;
  const localIso = new Date(d.getTime() - offset).toISOString();
  return {
    datePart: localIso.slice(0, 10),
    timePart: localIso.slice(11, 16),
  };
}

function getTodayLocalDate() {
  const d = new Date();
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 10);
}

export function EventForm({
  initialEvent = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) {
  const { t } = useTranslation(['events', 'common']);
  const isEdit = Boolean(initialEvent);
  const [datePart, setDatePart] = useState('');
  const [timePart, setTimePart] = useState('18:00');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [imageError, setImageError] = useState('');

  const schema = useMemo(
    () => buildEventFormSchema(t, { isEdit }),
    [t, isEdit]
  );

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    setImageFile(null);
    setRemoveImage(false);
    setImageError('');
    if (initialEvent) {
      const parts = toLocalDateTimeParts(initialEvent.date);
      setDatePart(parts.datePart);
      setTimePart(parts.timePart);
      reset({
        eventCode: initialEvent.eventCode,
        name: initialEvent.name,
        description: initialEvent.description,
        venue: initialEvent.venue,
        category: initialEvent.category,
        date: parts.datePart ? `${parts.datePart}T${parts.timePart}` : '',
        ticketPrice: String(initialEvent.ticketPrice),
        totalSeats: initialEvent.totalSeats,
      });
    } else {
      setDatePart('');
      setTimePart('18:00');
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

  const handleDatePartChange = (e) => {
    const nextDate = e.target.value;
    setDatePart(nextDate);
    setValue('date', nextDate ? `${nextDate}T${timePart || '18:00'}` : '', {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const handleTimePartChange = (e) => {
    const nextTime = e.target.value;
    setTimePart(nextTime);
    if (datePart) {
      setValue('date', `${datePart}T${nextTime || '18:00'}`, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  };

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl(null);
      return undefined;
    }
    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setImageError('Only JPEG, PNG, WebP, or AVIF images are allowed.');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setImageError('Image file size must be 5 MB or less.');
      return;
    }
    setImageError('');
    setRemoveImage(false);
    setImageFile(file);
  };

  const activePreview =
    previewUrl || (!removeImage && initialEvent?.imageUrl) || null;

  return (
    <form
      onSubmit={handleSubmit((values) =>
        onSubmit({
          ...values,
          imageFile,
          removeImage,
        })
      )}
      className="space-y-4"
    >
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

      <input type="hidden" {...register('date')} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          id="event-date"
          label={t('events:details.dateOnly', { defaultValue: 'Event Date' })}
          error={errors.date?.message}
          required
        >
          <Input
            id="event-date"
            type="date"
            min={isEdit ? undefined : getTodayLocalDate()}
            value={datePart}
            onChange={handleDatePartChange}
            error={errors.date?.message}
            className="min-w-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
          />
        </FormField>

        <FormField
          id="event-time"
          label={t('events:details.timeOnly', { defaultValue: 'Start Time' })}
          required
        >
          <Input
            id="event-time"
            type="time"
            value={timePart}
            onChange={handleTimePartChange}
            className="min-w-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

      <FormField
        id="event-image"
        label="Cover Image (Cloudinary)"
        error={imageError}
        hint="Uploaded to Cloudinary (incubyte folder). Max 5 MB (JPG, PNG, WebP, AVIF)."
      >
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-dashed border-surface-border bg-surface-secondary p-3">
          {activePreview ? (
            <img
              src={activePreview}
              alt={initialEvent?.name || 'Event cover preview'}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_EVENT_IMAGE;
              }}
              className="h-16 w-24 rounded-lg object-cover border border-surface-border"
            />
          ) : (
            <div className="flex h-16 w-24 items-center justify-center rounded-lg border border-surface-border bg-surface-muted text-ink-muted">
              <ImagePlus className="h-5 w-5" aria-hidden="true" />
            </div>
          )}

          <div className="flex flex-1 flex-wrap items-center gap-2">
            <label
              htmlFor="event-image"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-surface-border bg-surface-card px-3 py-2 text-xs font-semibold text-ink-primary transition-colors hover:bg-surface-muted"
            >
              <ImagePlus className="h-3.5 w-3.5 text-brand-indigo" aria-hidden="true" />
              <span>{activePreview ? 'Change Image' : 'Upload Image'}</span>
            </label>
            <input
              id="event-image"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleFileChange}
              className="sr-only"
            />
            {activePreview ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setImageFile(null);
                  setRemoveImage(true);
                  setImageError('');
                }}
              >
                <Trash2 className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                <span>Remove</span>
              </Button>
            ) : null}
          </div>
        </div>
      </FormField>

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
