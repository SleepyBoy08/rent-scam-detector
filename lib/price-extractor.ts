/**
 * Extract price, bedrooms, and location from rental listing text.
 */

export interface ExtractedListing {
  price: number | null;
  bedrooms: number | null;
  location: string | null;
}

// City names for location matching (normalized lowercase)
const METRO_NAMES = [
  'new york', 'nyc', 'brooklyn', 'manhattan', 'queens', 'bronx', 'staten island',
  'los angeles', 'la', 'san francisco', 'sf', 'chicago', 'houston', 'phoenix',
  'philadelphia', 'san antonio', 'san diego', 'dallas', 'austin', 'seattle',
  'denver', 'boston', 'washington', 'dc', 'miami', 'atlanta', 'las vegas',
  'portland', 'minneapolis', 'detroit', 'tampa', 'sacramento', 'orlando',
  'cleveland', 'pittsburgh', 'st louis', 'charlotte', 'raleigh', 'nashville',
  'indianapolis', 'columbus', 'milwaukee', 'jacksonville', 'memphis',
  'baltimore', 'louisville', 'oklahoma city', 'albuquerque', 'tucson',
  'fresno', 'mesa', 'san jose', 'long beach', 'kansas city', 'el paso',
  'new orleans', 'omaha', 'sacramento', 'tulsa', 'virginia beach',
];

export function extractPrice(text: string): number | null {
  const candidates: number[] = [];

  // Normalize text for easier matching
  const clean = text.replace(/\s+/g, ' ').toLowerCase();

  // -----------------------------
  // 1. USD ($)
  // -----------------------------
  for (const m of clean.matchAll(/\$([\d.,]+)/g)) {
    const v = parseInt(m[1].replace(/[.,]/g, ''), 10);
    if (v >= 100 && v <= 50000) candidates.push(v);
  }

  // -----------------------------
  // 2. EUR (€ or "eur" or "euro")
  // -----------------------------
  for (const m of clean.matchAll(/(?:€\s*([\d.,]+)|([\d.,]+)\s*(eur|euro))/g)) {
    const raw = m[1] || m[2];
    const v = parseInt(raw.replace(/[.,]/g, ''), 10);
    if (v >= 100 && v <= 50000) candidates.push(v);
  }

  // -----------------------------
  // 3. GBP (£ or "gbp" or "pounds")
  // -----------------------------
  for (const m of clean.matchAll(/(?:£\s*([\d.,]+)|([\d.,]+)\s*(gbp|pounds?))/g)) {
    const raw = m[1] || m[2];
    const v = parseInt(raw.replace(/[.,]/g, ''), 10);
    if (v >= 100 && v <= 50000) candidates.push(v);
  }

  // -----------------------------
  // 4. HUF (Ft or HUF)
  // -----------------------------
  const normalized = clean
    .normalize("NFKC")              // normalize Unicode lookalikes
    .replace(/\u00A0/g, " ")        // replace non-breaking spaces
    .replace(/\u2009/g, " ")        // thin space
    .replace(/\u202F/g, " ")        // narrow no-break space
    .replace(/\s+/g, " ");          // collapse weird spaces


  for (const m of normalized.matchAll(/([\d.,]+)[\s\u00A0\u2009\u202F]*(ft|huf?)\b/gi)) {
    const v = parseInt(m[1].replace(/[.,]/g, ''), 10);
    if (v >= 10000 && v <= 1000000) candidates.push(v);
  }




  // -----------------------------
  // 5. Labeled patterns (rent: X)
  // -----------------------------
  for (const m of clean.matchAll(/(?:rent|price|monthly)\s*[:=]\s*([\d.,]+)/g)) {
    const v = parseInt(m[1].replace(/[.,]/g, ''), 10);
    if (v >= 100 && v <= 50000) candidates.push(v);
  }

  // -----------------------------
  // 6. Fallback: plain number + currency word
  // -----------------------------
  for (const m of clean.matchAll(/([\d.,]+)\s*(dollars?|euros?|pounds?)/g)) {
    const v = parseInt(m[1].replace(/[.,]/g, ''), 10);
    if (v >= 100 && v <= 50000) candidates.push(v);
  }

  if (candidates.length === 0) return null;

  // Prefer the lowest (rent is usually lower than deposit)
  return Math.min(...candidates);
}


export function extractBedrooms(text: string): number | null {
  const lower = text.toLowerCase();
  // 2BR, 2 BR, 2-bedroom, 2 bedroom, two bedroom
  const patterns = [
    /\b(\d)\s*(?:br|bed|bedroom|bd)s?\b/i,
    /\b(?:br|bed|bedroom)s?\s*[:=]?\s*(\d)\b/i,
    /\b(one|two|three|four|five|1|2|3|4|5)\s*(?:br|bed|bedroom)s?\b/i,
  ];

  const wordToNum: Record<string, number> = {
    one: 1, two: 2, three: 3, four: 4, five: 5,
  };

  for (const pattern of patterns) {
    const match = lower.match(pattern);
    if (match) {
      const num = match[1];
      const n = wordToNum[num?.toLowerCase() ?? ''] ?? parseInt(num ?? '0', 10);
      if (n >= 1 && n <= 6) return n;
    }
  }

  return null;
}

export function extractLocation(text: string): string | null {
  const lower = text.toLowerCase();
  for (const metro of METRO_NAMES) {
    // Match "in NYC", "NYC apartment", "Brooklyn, NY", "downtown Seattle"
    const regex = new RegExp(`\\b${metro.replace(/\s/g, '\\s*')}\\b`, 'i');
    if (regex.test(lower)) {
      return metro;
    }
  }
  return null;
}

export function extractListing(text: string): ExtractedListing {
  return {
    price: extractPrice(text),
    bedrooms: extractBedrooms(text),
    location: extractLocation(text),
  };
}
