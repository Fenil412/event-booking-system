export const ROLES = {
  USER: 'USER',
  ADMIN: 'ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN',
};

export const THEME_OPTIONS = ['light', 'dark', 'system'];
export const THEME_STORAGE_KEY = 'velora_theme';
export const LANGUAGE_STORAGE_KEY = 'velora_lang';

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી' },
];

export const EVENT_CATEGORIES = [
  'Music',
  'Technology',
  'Business',
  'Sports',
  'Entertainment',
  'Conferences',
  'Theatre',
  'Workshops',
];

export const CATEGORY_IMAGES = {
  Music:
    'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
  Technology:
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
  Business:
    'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',
  Sports:
    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80',
  Entertainment:
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
  Conferences:
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
  Theatre:
    'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80',
  Workshops:
    'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
};

export const HERO_EVENT_IMAGE =
  'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1600&q=85';

export const FALLBACK_EVENT_IMAGE =
  'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80';

export function getCategoryImage(category) {
  if (!category) return FALLBACK_EVENT_IMAGE;
  const matchedKey = Object.keys(CATEGORY_IMAGES).find(
    (key) => key.toLowerCase() === String(category).trim().toLowerCase()
  );
  return matchedKey ? CATEGORY_IMAGES[matchedKey] : FALLBACK_EVENT_IMAGE;
}
