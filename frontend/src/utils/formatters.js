import Decimal from 'decimal.js';

const LOCALE_MAP = {
  en: 'en-IN',
  hi: 'hi-IN',
  gu: 'gu-IN',
};

export function resolveIntlLocale(lang = 'en') {
  return LOCALE_MAP[lang] || 'en-IN';
}

export function formatCurrency(amount, lang = 'en') {
  try {
    const num = new Decimal(amount ?? 0).toNumber();
    return new Intl.NumberFormat(resolveIntlLocale(lang), {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `₹${amount ?? '0.00'}`;
  }
}

export function formatNumber(value, lang = 'en') {
  return new Intl.NumberFormat(resolveIntlLocale(lang)).format(Number(value ?? 0));
}

export function formatDate(dateInput, lang = 'en', options = {}) {
  if (!dateInput) return '—';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat(resolveIntlLocale(lang), {
    dateStyle: 'medium',
    ...options,
  }).format(date);
}

export function formatDateTime(dateInput, lang = 'en') {
  if (!dateInput) return '—';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat(resolveIntlLocale(lang), {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function calculatePreviewTotal(unitPrice, tickets) {
  try {
    const qty = Math.max(0, Number.parseInt(tickets, 10) || 0);
    return new Decimal(unitPrice ?? '0').mul(qty).toFixed(2);
  } catch {
    return '0.00';
  }
}
