export const CATEGORIES = ['Concert', 'Sports', 'Theatre', 'Festival', 'Comedy', 'Other'];

// Pick a gradient from the ticket id. The orders service keeps its own copy of
// each ticket (same id, title and price only), so hashing the id keeps a
// ticket's artwork identical on the browse, details, checkout and orders pages.
export const artClass = (ticket = {}) => {
  const key = String(ticket.id || ticket.title || '');
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return `a${(hash % 6) + 1}`;
};

export const money = (value) =>
  `$${Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

// Dates are stored as UTC midnight for date-only input, so format in UTC to
// avoid showing the previous day in western time zones and hydration mismatches.
export const shortDate = (value) => {
  if (!value) return null;
  const d = new Date(value);
  if (isNaN(d)) return null;
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
};

export const longDate = (value) => {
  if (!value) return null;
  const d = new Date(value);
  if (isNaN(d)) return null;
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

export const ticketMeta = (ticket = {}) =>
  [shortDate(ticket.date), ticket.venue].filter(Boolean).join(' · ');

export const initials = (email = '') => {
  const name = email.split('@')[0] || '';
  const parts = name.split(/[._-]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase() || '?';
};

export const shortId = (id = '') => `#ORD-${String(id).slice(-5).toUpperCase()}`;

export const clock = (seconds) => {
  const s = Math.max(0, seconds);
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
};
