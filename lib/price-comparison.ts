/**
 * Compare extracted listing price to market benchmarks.
 */

import { MARKET_RENTS } from './market-data';
import type { ExtractedListing } from './price-extractor';

export interface PriceComparisonResult {
  isBelowMarket: boolean;
  severity: 'none' | 'medium' | 'high';
  details: string;
  listedPrice: number;
  marketMin: number | null;
  marketMax: number | null;
  location: string | null;
}

// If listed price is below this % of market minimum, flag as high severity
const HIGH_RISK_THRESHOLD = 0.6; // 60% or less of market min
// If listed price is below this % of market minimum, flag as medium
const MEDIUM_RISK_THRESHOLD = 0.8; // 80% or less of market min

export function comparePriceToMarket(extracted: ExtractedListing): PriceComparisonResult | null {
  const { price, bedrooms, location } = extracted;

  if (!price || price < 200) return null;

  const beds = bedrooms ?? 1;
  const locKey = location?.toLowerCase().replace(/\s+/g, ' ').trim() ?? '_default';

  // Find market data - try exact match, then default
  let marketRange = MARKET_RENTS[locKey];
  if (!marketRange) {
    // Try partial match (e.g. "brooklyn" in "brooklyn ny")
    for (const [key, range] of Object.entries(MARKET_RENTS)) {
      if (key !== '_default' && locKey.includes(key)) {
        marketRange = range;
        break;
      }
    }
  }
  if (!marketRange) {
    marketRange = MARKET_RENTS['_default'];
  }

  const range = marketRange[beds] ?? marketRange[1];
  const { min: marketMin, max: marketMax } = range;

  const ratioToMin = price / marketMin;
  const ratioToMax = price / marketMax;

  let isBelowMarket = false;
  let severity: 'none' | 'medium' | 'high' = 'none';

  if (price < marketMin) {
    isBelowMarket = true;
    if (ratioToMin <= HIGH_RISK_THRESHOLD) {
      severity = 'high';
    } else if (ratioToMin <= MEDIUM_RISK_THRESHOLD) {
      severity = 'medium';
    }
  }

  const locLabel = location ?? 'the area';
  let details = '';

  if (isBelowMarket) {
    if (severity === 'high') {
      details = `Listed at $${price.toLocaleString()}/mo is far below typical ${locLabel} market ($${marketMin.toLocaleString()}-$${marketMax.toLocaleString()} for ${beds}BR).`;
    } else if (severity === 'medium') {
      details = `Listed at $${price.toLocaleString()}/mo is below typical ${locLabel} market ($${marketMin.toLocaleString()}-$${marketMax.toLocaleString()} for ${beds}BR).`;
    }
  } else {
    details = `Listed at $${price.toLocaleString()}/mo is within typical ${locLabel} range ($${marketMin.toLocaleString()}-$${marketMax.toLocaleString()} for ${beds}BR).`;
  }

  return {
    isBelowMarket,
    severity,
    details,
    listedPrice: price,
    marketMin,
    marketMax,
    location: location ?? null,
  };
}
