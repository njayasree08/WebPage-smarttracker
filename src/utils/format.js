const LOCALE_BY_LANGUAGE = {
  English:   'en-IN',
  Hindi:     'hi-IN',
  Tamil:     'ta-IN',
  Telugu:    'te-IN',
  Kannada:   'kn-IN',
  Malayalam: 'ml-IN',
}

export function getLocale(language = 'English') {
  return LOCALE_BY_LANGUAGE[language] || 'en-IN'
}

export function formatCurrency(number, currency = 'INR', locale = 'en-IN') {
  const val = (number == null || isNaN(Number(number))) ? 0 : Number(number)
  let code = typeof currency === 'string' ? currency.toUpperCase().trim() : 'INR'

  // Accept only 3-letter ISO currency codes like 'INR', 'USD'
  if (!/^[A-Z]{3}$/.test(code)) {
    // try to recover common patterns
    if (code.includes('INR')) code = 'INR'
    else if (code.includes('USD')) code = 'USD'
    else if (code.includes('EUR')) code = 'EUR'
    else code = 'INR'
  }

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency', currency: code, maximumFractionDigits: 0,
    }).format(val)
  } catch (err) {
    // fallback: plain number with currency symbol heuristic
    // eslint-disable-next-line no-console
    console.warn('formatCurrency fallback for', number, currency, '->', err && err.message)
    const symbol = code === 'INR' ? '₹' : code === 'USD' ? '$' : code
    return symbol + (Math.round(val).toLocaleString(locale))
  }
}

export function formatNumber(number, locale = 'en-IN') {
  if (number == null || isNaN(Number(number))) return '0'
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(Number(number))
}

export function formatDate(value, locale = 'en-IN', options = { year: 'numeric', month: 'short', day: 'numeric' }) {
  if (!value) return ''
  const date = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat(locale, options).format(date)
}

export function formatINR(number) {
  return formatCurrency(number, 'INR', LOCALE_BY_LANGUAGE.English)
}
