export interface RedFlag {
  type: string;
  match: string;
  photo_index?: number | number[];
  exif?: any;
}

/**
 * Structured fields the AI extracts directly from the raw listing text.
 * All fields are optional — the AI sets them to null when not found.
 */
export interface ExtractedListingData {
  /** Numeric rent amount, e.g. 1200 */
  price: number | null;
  /** ISO-4217 currency code inferred from the listing, e.g. "EUR", "USD", "HUF" */
  currency: string | null;
  /** Human-readable currency symbol found in the text, e.g. "€", "$", "Ft" */
  currency_symbol: string | null;
  /** Billing period as written, e.g. "month", "week", "night" */
  billing_period: string | null;
  /** City, district or neighbourhood mentioned */
  location: string | null;
  /** Number of bedrooms, e.g. 2 */
  bedrooms: number | null;
  /** Number of bathrooms, e.g. 1 */
  bathrooms: number | null;
  /** Total floor area in m² (convert ft² → m² if needed) */
  area_m2: number | null;
  /** Floor or storey number if mentioned */
  floor: number | null;
  /** true if the listing says pets are allowed */
  pets_allowed: boolean | null;
  /** true if utilities / bills are included in the rent */
  utilities_included: boolean | null;
  /** Availability date as an ISO-8601 string, e.g. "2025-06-01" — null if not mentioned */
  available_from: string | null;
  /** Name or alias of the landlord / contact person */
  contact_name: string | null;
  /** Phone number extracted verbatim */
  contact_phone: string | null;
  /** Email address extracted verbatim */
  contact_email: string | null;
  /** Platform or site where the listing was found, if mentioned (e.g. "Airbnb", "Facebook") */
  platform: string | null;
}

export interface ScamAnalysis {
  scam_score: number;
  risk_level: "low" | "medium" | "high";
  red_flags: RedFlag[];
  explanation: string;
  recommended_actions: string[];
  /** Structured data extracted by the AI directly from the listing text */
  extracted_data: ExtractedListingData;
}