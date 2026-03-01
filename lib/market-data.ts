/**
 * Approximate median rent by metro area and bedroom count (USD/month).
 * Based on typical market rates - update periodically for accuracy.
 * Sources: Zillow, RentCafe, ApartmentList estimates.
 */
export const MARKET_RENTS: Record<string, Record<number, { min: number; max: number }>> = {
  // Major US metros - 1BR, 2BR, 3BR, 4BR
  'new york': {
    1: { min: 2500, max: 4000 },
    2: { min: 3500, max: 6000 },
    3: { min: 5000, max: 9000 },
    4: { min: 6500, max: 12000 },
  },
  'nyc': {
    1: { min: 2500, max: 4000 },
    2: { min: 3500, max: 6000 },
    3: { min: 5000, max: 9000 },
    4: { min: 6500, max: 12000 },
  },
  'brooklyn': {
    1: { min: 2200, max: 3500 },
    2: { min: 2800, max: 5000 },
    3: { min: 4000, max: 7000 },
    4: { min: 5500, max: 10000 },
  },
  'manhattan': {
    1: { min: 3500, max: 6000 },
    2: { min: 5000, max: 9000 },
    3: { min: 7000, max: 15000 },
    4: { min: 10000, max: 20000 },
  },
  'queens': {
    1: { min: 1800, max: 2800 },
    2: { min: 2200, max: 3800 },
    3: { min: 3200, max: 5500 },
    4: { min: 4200, max: 7000 },
  },
  'los angeles': {
    1: { min: 1800, max: 2800 },
    2: { min: 2400, max: 4000 },
    3: { min: 3500, max: 6000 },
    4: { min: 4500, max: 8000 },
  },
  'san francisco': {
    1: { min: 2500, max: 3500 },
    2: { min: 3500, max: 5500 },
    3: { min: 5000, max: 8000 },
    4: { min: 6500, max: 12000 },
  },
  'chicago': {
    1: { min: 1200, max: 2000 },
    2: { min: 1600, max: 2800 },
    3: { min: 2200, max: 4000 },
    4: { min: 3000, max: 5500 },
  },
  'houston': {
    1: { min: 900, max: 1400 },
    2: { min: 1200, max: 1900 },
    3: { min: 1600, max: 2600 },
    4: { min: 2100, max: 3500 },
  },
  'phoenix': {
    1: { min: 1100, max: 1600 },
    2: { min: 1400, max: 2100 },
    3: { min: 1900, max: 2900 },
    4: { min: 2400, max: 3700 },
  },
  'philadelphia': {
    1: { min: 1200, max: 1800 },
    2: { min: 1500, max: 2500 },
    3: { min: 2000, max: 3500 },
    4: { min: 2600, max: 4500 },
  },
  'san antonio': {
    1: { min: 850, max: 1300 },
    2: { min: 1100, max: 1700 },
    3: { min: 1400, max: 2200 },
    4: { min: 1800, max: 2900 },
  },
  'san diego': {
    1: { min: 1700, max: 2500 },
    2: { min: 2200, max: 3500 },
    3: { min: 3200, max: 5000 },
    4: { min: 4200, max: 6500 },
  },
  'dallas': {
    1: { min: 1100, max: 1700 },
    2: { min: 1400, max: 2200 },
    3: { min: 1900, max: 3000 },
    4: { min: 2500, max: 4000 },
  },
  'austin': {
    1: { min: 1300, max: 1900 },
    2: { min: 1700, max: 2600 },
    3: { min: 2300, max: 3600 },
    4: { min: 3000, max: 4800 },
  },
  'seattle': {
    1: { min: 1600, max: 2400 },
    2: { min: 2100, max: 3300 },
    3: { min: 3000, max: 4800 },
    4: { min: 4000, max: 6500 },
  },
  'denver': {
    1: { min: 1400, max: 2000 },
    2: { min: 1800, max: 2800 },
    3: { min: 2500, max: 4000 },
    4: { min: 3300, max: 5200 },
  },
  'boston': {
    1: { min: 2000, max: 3000 },
    2: { min: 2600, max: 4200 },
    3: { min: 3600, max: 6000 },
    4: { min: 4800, max: 8500 },
  },
  'washington': {
    1: { min: 1700, max: 2500 },
    2: { min: 2200, max: 3500 },
    3: { min: 3200, max: 5200 },
    4: { min: 4200, max: 7000 },
  },
  'dc': {
    1: { min: 1700, max: 2500 },
    2: { min: 2200, max: 3500 },
    3: { min: 3200, max: 5200 },
    4: { min: 4200, max: 7000 },
  },
  'miami': {
    1: { min: 1600, max: 2400 },
    2: { min: 2100, max: 3400 },
    3: { min: 2900, max: 4800 },
    4: { min: 3800, max: 6500 },
  },
  'atlanta': {
    1: { min: 1200, max: 1800 },
    2: { min: 1500, max: 2400 },
    3: { min: 2000, max: 3200 },
    4: { min: 2600, max: 4200 },
  },
  'las vegas': {
    1: { min: 1100, max: 1600 },
    2: { min: 1400, max: 2100 },
    3: { min: 1900, max: 2900 },
    4: { min: 2500, max: 3800 },
  },
  'portland': {
    1: { min: 1300, max: 1900 },
    2: { min: 1700, max: 2600 },
    3: { min: 2300, max: 3600 },
    4: { min: 3000, max: 4800 },
  },
  'minneapolis': {
    1: { min: 1200, max: 1800 },
    2: { min: 1600, max: 2500 },
    3: { min: 2200, max: 3500 },
    4: { min: 2900, max: 4500 },
  },
  'detroit': {
    1: { min: 800, max: 1200 },
    2: { min: 1000, max: 1600 },
    3: { min: 1300, max: 2100 },
    4: { min: 1700, max: 2800 },
  },
  'tampa': {
    1: { min: 1200, max: 1700 },
    2: { min: 1500, max: 2200 },
    3: { min: 2000, max: 3000 },
    4: { min: 2600, max: 4000 },
  },
  'sacramento': {
    1: { min: 1300, max: 1800 },
    2: { min: 1700, max: 2500 },
    3: { min: 2300, max: 3500 },
    4: { min: 3000, max: 4600 },
  },
  'orlando': {
    1: { min: 1300, max: 1800 },
    2: { min: 1600, max: 2400 },
    3: { min: 2100, max: 3200 },
    4: { min: 2700, max: 4200 },
  },
  'san jose': {
    1: { min: 2200, max: 3000 },
    2: { min: 2800, max: 4200 },
    3: { min: 4000, max: 6000 },
    4: { min: 5200, max: 8500 },
  },
  // Default for unknown areas - use lower bound of typical US range
  '_default': {
    1: { min: 800, max: 1500 },
    2: { min: 1000, max: 1800 },
    3: { min: 1400, max: 2500 },
    4: { min: 1800, max: 3200 },
  },
};
