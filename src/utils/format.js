// Numerals are an open design decision (Western vs Arabic-Indic).
// Keep every number going through here so the choice is a single switch.
const NUMBERING_SYSTEM = 'latn';

export function formatNumber(value, lang = 'ar', options = {}) {
  return new Intl.NumberFormat(`${lang}-EG-u-nu-${NUMBERING_SYSTEM}`, options).format(value);
}

export function formatCurrency(value, lang = 'ar') {
  return formatNumber(value, lang, { style: 'currency', currency: 'EGP', maximumFractionDigits: 0 });
}

export function formatDate(value, lang = 'ar', options = { dateStyle: 'medium' }) {
  return new Intl.DateTimeFormat(`${lang}-EG-u-nu-${NUMBERING_SYSTEM}`, options).format(new Date(value));
}

// «منذ دقيقة / منذ 3 ساعات / أمس / 12 ديسمبر» for notifications and chat lists.
export function timeAgo(value, lang = 'ar') {
  const diff = (Date.now() - new Date(value).getTime()) / 1000;
  if (diff < 0) return formatTime(value, lang); // later today (clock skew / scheduled)
  if (diff < 60) return 'الآن';
  const rtf = new Intl.RelativeTimeFormat(`${lang}-EG-u-nu-${NUMBERING_SYSTEM}`, { numeric: 'auto' });
  if (diff < 3600) return rtf.format(-Math.round(diff / 60), 'minute');
  if (diff < 86400) return rtf.format(-Math.round(diff / 3600), 'hour');
  if (diff < 2 * 86400) return rtf.format(-1, 'day');
  return formatDate(value, lang, { day: 'numeric', month: 'long' });
}

// Short day + month, e.g. «12 ديسمبر».
export function formatDay(value, lang = 'ar') {
  return formatDate(value, lang, { day: 'numeric', month: 'long' });
}

export function formatTime(value, lang = 'ar') {
  return formatDate(value, lang, { hour: 'numeric', minute: '2-digit' });
}
