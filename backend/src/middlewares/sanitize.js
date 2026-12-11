const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function sanitizeValue(value) {
  if (typeof value === 'string') {
    return value.replaceAll('\0', '');
  }

  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }

  if (value !== null && typeof value === 'object') {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (DANGEROUS_KEYS.has(key)) {
        continue;
      }
      clean[key] = sanitizeValue(val);
    }
    return clean;
  }

  return value;
}

/**
 * Strips prototype pollution keys and null bytes from incoming bodies and params.
 */
export default function sanitizeInput(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }

  if (req.params && typeof req.params === 'object') {
    for (const [key, val] of Object.entries(req.params)) {
      if (!DANGEROUS_KEYS.has(key) && typeof val === 'string') {
        req.params[key] = val.replaceAll('\0', '');
      }
    }
  }

  next();
}
