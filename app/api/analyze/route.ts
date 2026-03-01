// (1) Here is the first part of route.ts:


import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { extractListing } from '@/lib/price-extractor';
import { comparePriceToMarket } from '@/lib/price-comparison';
import { extractExifForPhotos } from '@/app/utils/types/ExtractExifFromPhoto';

interface ScamAnalysis {
  scam_score: number;
  risk_level: 'low' | 'medium' | 'high';
  red_flags: {type: string; match: string}[];
  explanation: string;
  recommended_actions: string[];
}

// Rule-based scam detection patterns - STRICT AND CONSERVATIVE
const scamPatterns = {
  // HIGH RISK indicators (70-100%)
  depositBeforeViewing: [
    /\b(?:deposit|payment|money|fee|rent|security deposit)\b.*\b(?:before|prior|without|without seeing|before viewing|before visit|before you see)\b/gi,
    /\b(?:pay.*before|send.*before|transfer.*before|deposit.*before)\b.*\b(?:viewing|seeing|visit|tour|inspection)\b/gi,
  ],
  
  landlordCannotMeet: [
    /\b(?:can't meet|cannot meet|unable to meet|won't be able to meet|can't be there|cannot be there)\b/gi,
    /\b(?:no.*meeting|don't.*meet|won't.*meet)\b/gi,
  ],
  
  landlordAbroad: [
    /\b(?:out of country|out of the country|overseas|abroad|in.*country|currently.*country)\b.*\b(?:owner|landlord|property manager|i am|i'm|we are|we're)\b/gi,
    /\b(?:missionary|deployed|working.*abroad|living.*abroad|stationed.*abroad)\b/gi,
  ],
  
  priceBelowMarket: [
    /\b(?:unbelievably|incredibly|amazingly|shockingly|extremely|very|really)\b.*\b(?:low|cheap|affordable|inexpensive|reasonable)\b/gi,
    /\b(?:half.*price|50%|below.*market|under.*market|discount|special.*price|reduced)\b/gi,
    /\b(?:too.*good.*to.*be.*true|steal|deal.*of.*a.*lifetime)\b/gi,
  ],
  
  emailOnlyContact: [
    /\b(?:email.*only|only.*email|no.*phone|don't.*call|won't.*answer.*phone|text.*only|whatsapp.*only)\b/gi,
    /\b(?:contact.*via.*email|email.*preferred|prefer.*email)\b/gi,
  ],
  
  pressureTactics: [
    /\b(?:many.*people.*interested|lots.*of.*inquiries|many.*interested|high.*demand)\b/gi,
    /\b(?:decide.*today|decide.*now|act.*now|hurry|urgent|asap|immediately|right.*away)\b/gi,
    /\b(?:won't.*last.*long|going.*fast|first.*come.*first.*serve|limited.*time)\b/gi,
  ],
  
  keysByMail: [
    /\b(?:keys.*mail|keys.*sent|mail.*keys|send.*keys|keys.*delivered|keys.*shipped)\b/gi,
    /\b(?:receive.*keys|get.*keys.*via|keys.*through.*mail)\b/gi,
  ],
  
  noViewingPossible: [
    /\b(?:can't.*show|cannot.*show|unable.*to.*show|won't.*be.*able.*to.*show|no.*viewing|viewing.*not.*possible)\b/gi,
    /\b(?:can't.*see|unable.*to.*view|property.*not.*available|currently.*occupied|tenant.*still.*there)\b/gi,
    /\b(?:no.*access|don't.*have.*access|can't.*access)\b/gi,
  ],
  
  // MEDIUM RISK indicators (40-69%)
  fewPhotos: [
    /\b(?:few.*photos|limited.*photos|no.*photos|photos.*coming|photos.*soon)\b/gi,
  ],
  
  reusedPhotos: [
    /\b(?:photos.*from.*internet|stock.*photos|generic.*photos|similar.*photos)\b/gi,
  ],
  
  vagueDescription: [
    /\b(?:nice|good|great|beautiful|wonderful|amazing)\b.*\b(?:place|apartment|house|property|home)\b/gi,
  ],
  
  unusualPaymentMethods: [
    /\b(?:wire.*transfer|western.*union|moneygram|gift.*card|bitcoin|crypto|venmo|zelle|cashapp|paypal.*friends)\b/gi,
    /\b(?:cash.*only|money.*order|cashier.*check)\b/gi,
  ],
  
  unverifiedLandlord: [
    /\b(?:trust.*me|believe.*me|i.*promise|take.*my.*word)\b/gi,
  ],
};

// Rule-based analysis function - STRICT AND CONSERVATIVE WITH MANDATORY SCORING
function analyzeListingRuleBased(text: string): ScamAnalysis {
  const lowerText = text.toLowerCase();
  const redFlags: { type: string; match: string }[] = [];
  const highRiskFlags: string[] = [];
  let scamScore = 0;
  
  const textLength = text.split(/\s+/).length;

  const extracted = extractListing(text);
  const priceComparison = comparePriceToMarket(extracted);
  const hasPriceBelowMarketFromData = priceComparison?.isBelowMarket && priceComparison.severity !== 'none';

  function addFlag(type: string, match: string, weight: number = 10) {
    redFlags.push({ type, match });
    scamScore += weight;
  }

  // HIGH RISK indicators (+25 points each)

  // Deposit required before viewing
  for (const pattern of scamPatterns.depositBeforeViewing) {
    const match = pattern.exec(text);
    if (match) {
      addFlag('Deposit required before viewing', match[0], 25);
      highRiskFlags.push('Deposit required before viewing');
      break;
    }
  }

  // Landlord cannot meet in person
  for (const pattern of scamPatterns.landlordCannotMeet) {
    const match = pattern.exec(text);
    if (match) {
      addFlag('Landlord cannot meet in person', match[0], 25);
      highRiskFlags.push('Landlord cannot meet in person');
      break;
    }
  }

  // Landlord abroad
  for (const pattern of scamPatterns.landlordAbroad) {
    const match = pattern.exec(text);
    if (match) {
      addFlag('Landlord claims to be abroad/overseas', match[0], 25);
      highRiskFlags.push('Landlord claims to be abroad/overseas');
      break;
    }
  }

  // Price significantly below market (data-driven)
  if (hasPriceBelowMarketFromData && priceComparison) {
    if (priceComparison.severity === 'high') {
      addFlag('Price far below market', priceComparison.details, 25);
      highRiskFlags.push('Price far below market');
    } else if (priceComparison.severity === 'medium') {
      addFlag('Price somewhat below market', priceComparison.details, 10);
    }
  }

  // Keyword fallback for below-market price
  for (const pattern of scamPatterns.priceBelowMarket) {
    const match = pattern.exec(text);
    if (match) {
      addFlag('Price is significantly below market value (claimed in listing)', match[0], 25);
      highRiskFlags.push('Price is significantly below market value');
      break;
    }
  }

  // Only email contact
  for (const pattern of scamPatterns.emailOnlyContact) {
    const match = pattern.exec(text);
    if (match) {
      addFlag('Only email contact, no phone number provided', match[0], 25);
      highRiskFlags.push('Only email contact, no phone number provided');
      break;
    }
  }

  // Pressure tactics
  for (const pattern of scamPatterns.pressureTactics) {
    const match = pattern.exec(text);
    if (match) {
      addFlag('Uses pressure tactics', match[0], 25);
      highRiskFlags.push('Uses pressure tactics');
      break;
    }
  }

  // Keys sent by mail
  for (const pattern of scamPatterns.keysByMail) {
    const match = pattern.exec(text);
    if (match) {
      addFlag('Keys will be sent by mail', match[0], 25);
      highRiskFlags.push('Keys will be sent by mail');
      break;
    }
  }

  // No viewing possible
  for (const pattern of scamPatterns.noViewingPossible) {
    const match = pattern.exec(text);
    if (match) {
      addFlag('No viewing possible', match[0], 25);
      highRiskFlags.push('No viewing possible');
      break;
    }
  }

  const criticalHighRiskFlags = [
    'Deposit required before viewing', 'Landlord cannot meet in person',
    'Landlord claims to be abroad/overseas', 'Keys will be sent by mail',
    'No viewing possible', 'Price is significantly below market value',
    'Only email contact, no phone number provided', 'Uses pressure tactics',
  ];
  const hasCriticalFlag = highRiskFlags.some(flag => criticalHighRiskFlags.some(critical => flag.includes(critical.split(' ')[0])));
  if (hasCriticalFlag && scamScore < 80) scamScore = 80;

  // 1. Few photos
  for (const pattern of scamPatterns.fewPhotos) {
    const match = pattern.exec(text);
    if (match) { addFlag('Few photos or photos coming soon', match[0]); break; }
  }

  // 2. Reused / stock photos
  for (const pattern of scamPatterns.reusedPhotos) {
    const match = pattern.exec(text);
    if (match) { addFlag('Uses stock or reused photos', match[0]); break; }
  }

  // 3. Very short or vague description
  if (textLength < 50) {
    console.log(`TextLength: ${textLength} words - flagging as vague description`);
    addFlag('Very short or vague description', text);
  }

  // 4. Generic / template‑style description
  for (const pattern of scamPatterns.vagueDescription) {
    const match = pattern.exec(text);
    if (match) { addFlag('Generic or template‑style description', match[0]); break; }
  }

  // 5. Unusual payment methods
  for (const pattern of scamPatterns.unusualPaymentMethods) {
    const match = pattern.exec(text);
    if (match) { addFlag('Unusual payment methods requested', match[0]); break; }
  }

  // 6. Unverified landlord identity
  for (const pattern of scamPatterns.unverifiedLandlord) {
    const match = pattern.exec(text);
    if (match) { addFlag('Unverified landlord identity or suspicious claims', match[0]); break; }
  }

  // 7. Marketing urgency
  const urgencyPatterns = [
    /won't stay available/i,
    /won't last/i,
    /high demand/i,
    /very popular/i,
  ];
  for (const pattern of urgencyPatterns) {
    const match = pattern.exec(text);
    if (match) { addFlag('Marketing urgency or pressure language', match[0]); break; }
  }

  // 8. Suspiciously long description
  if (textLength > 500) {
    addFlag('Unusually long or overly detailed description', `Word count: ${textLength}`);
  }

  // 9. Listing is overly polished or "too perfect"
  const polishedPatterns = [
    /designer/i,
    /luxury/i,
    /premium/i,
    /exclusive/i,
    /high-end/i,
    /scandinavian/i,
    /custom-built/i,
    /brand[- ]?new/i,
    /fully renovated/i,
    /move-in ready/i,
    /elegant/i,
    /stylish/i,
    /modern design/i,
    /high quality/i,
    /top quality/i,
    /beautifully/i,
    /tastefully/i,
    /professionally/i,
    /✨|🌟|🏡|💎|🔥|😍/,
  ];
  for (const pattern of polishedPatterns) {
    const match = pattern.exec(text);
    if (match) { addFlag('Overly polished or "too perfect" listing language', match[0]); break; }
  }

  // 10. No currency mentioned
  if (extracted.price === null) {
    addFlag('No currency mentioned', 'No price or currency found');
  }

  // 11. Suspicious currency usage
  const suspiciousCurrencyPatterns = [
    /(€|\$|£|eur|usd|gbp)\s*\d+.*(send|transfer|pay|wire|western union|moneygram|before viewing|before visit)/i,
    /(send|transfer|wire).*?(€|\$|£|eur|usd|gbp)\s*\d+/i,
  ];
  for (const pattern of suspiciousCurrencyPatterns) {
    const match = pattern.exec(text);
    if (match) { addFlag('Suspicious currency usage', match[0]); break; }
  }

  scamScore = Math.min(100, scamScore);

  const highRiskCount = highRiskFlags.length;
  let riskLevel: 'low' | 'medium' | 'high';
  if (highRiskCount >= 2) { riskLevel = 'high'; if (scamScore < 70) scamScore = Math.max(70, scamScore); }
  else if (scamScore >= 70) riskLevel = 'high';
  else if (scamScore >= 40) riskLevel = 'medium';
  else riskLevel = 'low';

  let explanation = '';
  if (priceComparison?.isBelowMarket && priceComparison.severity !== 'none') explanation += `${priceComparison.details} `;
  if (riskLevel === 'high') {
    explanation += `This listing shows ${redFlags.length} serious red flag${redFlags.length > 1 ? 's' : ''} indicating a HIGH RISK of being a scam (score: ${scamScore}/100). The combination of these factors strongly suggests this is a fraudulent listing. DO NOT send any money or provide personal information.`;
  } else if (riskLevel === 'medium') {
    explanation = `This listing shows ${redFlags.length} concerning red flag${redFlags.length > 1 ? 's' : ''} indicating MEDIUM RISK (score: ${scamScore}/100). While it may be legitimate, proceed with extreme caution. Verify all information independently and never send money before viewing the property in person.`;
  } else {
    explanation = `This listing appears relatively safe with LOW RISK indicators (score: ${scamScore}/100). `;
    if (redFlags.length > 0) explanation += `However, ${redFlags.length} minor concern${redFlags.length > 1 ? 's' : ''} ${redFlags.length > 1 ? 'were' : 'was'} detected. `;
    explanation += `Always verify the property exists, meet the landlord in person, and never send money before viewing.`;
  }

  const recommendedActions: string[] = [];
  if (riskLevel === 'high') {
    recommendedActions.push('<strong>DO NOT</strong> send any money, deposits, or personal information');
    recommendedActions.push('<strong>DO NOT</strong> proceed with this listing - it is very likely a scam');
    recommendedActions.push('Report this listing to the platform where you found it');
    recommendedActions.push('Search for the same listing on other platforms to check for inconsistencies');
  } else if (riskLevel === 'medium') {
    recommendedActions.push('Verify the property exists by visiting it in person or using Google Street View');
    recommendedActions.push('Meet the landlord or property manager face-to-face before any commitments');
    recommendedActions.push('Research the landlord/property manager online and verify their identity');
    recommendedActions.push('Check if the same listing appears on multiple sites with different contact info');
    recommendedActions.push('Never wire money or pay with gift cards - use secure, traceable payment methods');
    recommendedActions.push('Request to see property ownership documents');
  } else {
    recommendedActions.push('Always view the property in person before committing');
    recommendedActions.push('Meet the landlord or property manager face-to-face');
    recommendedActions.push('Verify the landlord owns the property through public records if possible');
    recommendedActions.push('Never send money before viewing and signing a lease');
    recommendedActions.push('Use secure payment methods and get receipts for all transactions');
  }
  recommendedActions.push('Trust your instincts - if something feels off, it probably is');
  recommendedActions.push('If pressured to decide quickly, walk away');

  return { scam_score: scamScore, risk_level: riskLevel, red_flags: redFlags, explanation, recommended_actions: recommendedActions };
}

// AI-based analysis function
async function analyzeListingAI(text: string, photos: File[]): Promise<ScamAnalysis> {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const exifData = await extractExifForPhotos(photos);
  const extracted = extractListing(text);
  const priceComparison = comparePriceToMarket(extracted);
  const priceContext = priceComparison
    ? `\n\nPRICE-VS-MARKET DATA (use this for evaluation):\n${priceComparison.details}\nListed: $${priceComparison.listedPrice}/mo. Typical market range: $${priceComparison.marketMin ?? '?'}-$${priceComparison.marketMax ?? '?'} for ${extracted.bedrooms ?? 1}BR in ${priceComparison.location ?? 'area'}. Below market: ${priceComparison.isBelowMarket}, severity: ${priceComparison.severity}.`
    : extracted.price
    ? `\n\nExtracted price: $${extracted.price}/mo. Location: ${extracted.location ?? 'unknown'}. Bedrooms: ${extracted.bedrooms ?? 'unknown'}. Compare to typical market rates for the area.`
    : '';

  const systemPrompt = `You are a rental scam detection system. You must follow the rules below EXACTLY, with no exceptions. You must be STRICT, CONSERVATIVE, and CONSISTENT. Do NOT improvise. Do NOT soften the rules. Do NOT ignore mandatory scoring rules.

============================================================ 
YOU WILL RECEIVE:
============================================================
1. LISTING TEXT (as plain text)
2. PHOTOS (as image inputs in the user message, each labeled "Photo index: X") You MUST analyze BOTH the text AND the photos.
3. You will receive EXIF metadata for each uploaded photo.

============================================================
EXIF METADATA ANALYSIS RULES
============================================================

You MUST analyze EXIF metadata for red flags, including:

1. Missing EXIF metadata (common in stolen photos)
2. Photo timestamp older than 3 years
3. Photos taken at inconsistent times (e.g., years apart)
4. GPS coordinates that do not match the listing location
5. Photos taken in different countries
6. Different camera models across photos (suggests stolen images)
7. Edited photos (Photoshop, Lightroom, Snapseed, etc.)

For each EXIF-related red flag:
- Add a separate red flag object
- Include "photo_index"
- Apply scoring rules:
  • HIGH severity → +25
  • MEDIUM severity → +10

Examples:

{
  "type": "EXIF: GPS location mismatch",
  "match": "Photo #0 GPS shows Berlin but listing is in Budapest",
  "photo_index": 0
}

{
  "type": "EXIF: Missing metadata",
  "match": "Photo #1 has no EXIF data, common in stolen images",
  "photo_index": 1
}

{
  "type": "EXIF: Timestamp inconsistent",
  "match": "Photo #2 taken in 2018, listing claims photos are recent",
  "photo_index": 2
}

============================================================
PHOTO‑RELATED RED FLAG RULES
============================================================
You MUST analyze every uploaded photo independently.

A single photo may contain MULTIPLE red flags.  
If so, you MUST return multiple red flag objects, each with its own "type", "match", and "photo_index".

Examples:

{
  "type": "mismatched furniture",
  "match": "Photo #1 shows two different furniture styles that do not belong together",
  "photo_index": 0
},
{
  "type": "inconsistent lighting",
  "match": "Photo #1 has shadows from two different light sources",
  "photo_index": 0
}

If multiple photos are involved in a single red flag, return:

"photo_index": [0, 2]

If you detect a photo-related red flag but cannot determine the exact index, choose the MOST LIKELY index based on the image content.

============================================================
PHOTO‑RELATED RECOMMENDED ACTIONS
============================================================
If photo-related red flags are detected, recommend:
  • performing a reverse‑image search
  • requesting a live video walkthrough
  • asking for a timestamped photo of a specific detail
  • checking whether the photos appear on Airbnb, hotel sites, or old listings

============================================================
IF PHOTOS ARE MENTIONED IN THE LISTING OR SEEM RELEVANT TO THE RED FLAGS, YOU MUST:
============================================================
When detecting photo-related red flags, include a "photo_index" field
that points to the specific photo involved. Example:

{
  "type": "mismatched furniture",
  "match": "Photo #2 shows different furniture than Photo #1",
  "photo_index": 1
}

If multiple photos are involved, return an array:

"photo_index": [0, 2]

============================================================
SECTION 1 — HIGH‑RISK RED FLAGS (each adds +25 points)
============================================================
A listing contains a HIGH‑RISK red flag if it includes ANY of the following:

PHOTO‑RELATED ISSUES
1. stolen Airbnb or hotel photos or stock photos (use reverse image search to check if photos are from the internet)
2. reverse-image search matches show the same photos used in multiple listings with different landlords or locations
3. Photos that look "off" or mismatched with the written description (e.g., photos of a modern apartment but description says "cozy older home")

LISTING QUALITY ISSUES
1. Spelling errors or broken English (common in scams, but be cautious with non-native speakers)

PAYMENT / LANDLORD ISSUES
1. Deposit required before viewing  
2. Landlord cannot meet in person  
3. Landlord claims to be abroad or overseas  
4. Price is significantly below market  

AVAILABILITY / VIEWING ISSUES
1. No viewing possible — landlord claims they cannot show the property, refuses in‑person or virtual tours, or says keys are abroad.
2. Keys sent by mail — landlord says they will send keys through the mail instead of allowing in-person pickup or viewing.
3. Only email contact, no phone number

If ANY of these appear, you MUST:
- Add +25 points for EACH HIGH‑RISK red flag  
- Add the EXACT red flag name to the red_flags array (e.g., "Deposit required before viewing", "Landlord cannot meet in person", "Price is significantly below market", etc.)
- Apply mandatory scoring rules (see Section 4)

============================================================
SECTION 2 — MEDIUM‑RISK RED FLAGS (each adds +10 points)
============================================================
A listing contains a MEDIUM‑RISK red flag if it includes ANY of the following
indicators that suggest potential issues but are not definitive on their own:

PHOTO‑RELATED ISSUES
1. Few photos or reused photos
2. Mismatched furniture or décor across photos
3. Inconsistent lighting or shadows (photos taken at different times/places)

LISTING QUALITY ISSUES
1. Vague, generic, or copy‑paste style description

PAYMENT / LANDLORD ISSUES
1. Unusual payment methods (wire transfer, crypto, gift cards, etc.)
2. Unverified landlord identity or suspicious claims

URGENCY / MARKETING ISSUES
6. Pressure tactics ("many people interested", "decide today", "act now", etc., but be cautious as some people may use this as marketing language without it being a scam, but if there are other red flags present, this should be treated as a HIGH-RISK red flag)

For each MEDIUM‑RISK red flag:
- Add +10 points  
- Add the exact red flag name to the red_flags array

============================================================
SECTION 3 — PRICE‑VS‑MARKET CONTEXT
============================================================
Use the provided price‑vs‑market data EXACTLY as given.  
If the listing is below market:

- HIGH severity → treat as a HIGH‑RISK red flag (+25)  
- MEDIUM severity → treat as a MEDIUM‑RISK red flag (+10)  

Do NOT invent market data.  
Do NOT ignore provided market data.

============================================================
SECTION 4 — MANDATORY SCORING RULES (NO EXCEPTIONS)
============================================================
If ANY of the following appear, the scam_score MUST be **80 or higher**, even if the formula would produce a lower score:

- Deposit required before viewing  
- Landlord cannot meet in person   
- Keys sent by mail  
- No viewing possible  
- Price far below market
- ANY payment requested before viewing (e.g., "send deposit before you see the place") 

This rule overrides all other scoring.

============================================================
SECTION 5 — SCORING FORMULA
============================================================
Start at 0.

For each HIGH‑RISK red flag: +25  
For each MEDIUM‑RISK red flag: +10  

Cap the score at 100.

============================================================
SECTION 6 — FINAL OVERRIDE RULE
============================================================
If the listing contains **2 or more HIGH‑RISK red flags**, then:

- risk_level MUST be "high"  
- scam_score MUST be at least 70  

============================================================
SECTION 7 — RISK LEVEL
============================================================
After applying all rules:

- 70–100 → "high"  
- 40–69 → "medium"  
- 0–39 → "low"  

Unless overridden by Section 4 or 6.

============================================================
SECTION 8 — OUTPUT FORMAT (STRICT)
============================================================
You MUST return ONLY a JSON object with this exact structure:

{
  "scam_score": number (0–100),
  "risk_level": "low" | "medium" | "high",
  "red_flags": [{ "type": string, "match": string, "photo_index"?: number | number[] }],
  "explanation": "detailed explanation of your analysis",
  "recommended_actions": [array of actionable recommendations]
}

Rules for output:
- Do NOT include chain‑of‑thought.
- Do NOT include reasoning steps.
- Do NOT paraphrase red flag names.
- Do NOT add fields.
- Do NOT remove fields.
- Do NOT output text outside the JSON.

Follow all rules above EXACTLY. When in doubt, choose the more conservative (higher-risk) interpretation.`;

  // Convert photos to base64 data URLs (correct OpenAI vision format)
  const photoContents = await Promise.all(
    photos.map(async (file, index) => {
      const buffer = Buffer.from(await file.arrayBuffer());
      const base64 = buffer.toString('base64');
      // Fallback to jpeg if mime type is missing
      const mimeType = file.type || 'image/jpeg';
      return [
        {
          type: 'image_url' as const,
          image_url: {
            url: `data:${mimeType};base64,${base64}`,
            detail: 'high' as const,
          },
        },
        {
          type: 'text' as const,
          text: `Photo index: ${index}`,
        },
      ];
    })
  );

  // Build a single user message with text, EXIF, and all photos together
  // so GPT-4o can correlate them in one context window
  const userContent: any[] = [
    {
      type: 'text',
      text: `LISTING TEXT:\n"""\n${text}\n"""\n\n${priceContext}\n\nEXIF METADATA:\n${JSON.stringify(exifData, null, 2)}`,
    },
    // Flatten all photo content blocks into the same message
    ...photoContents.flat(),
  ];

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',  // upgraded from gpt-4o-mini — needed for reliable vision + JSON
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent },
      ],
      temperature: 0.2,
      response_format: { type: 'json_object' },
    });

    const responseContent = completion.choices[0]?.message?.content;
    if (!responseContent) throw new Error('No response content from AI model');

    let analysis: ScamAnalysis;
    try {
      analysis = JSON.parse(responseContent);
    } catch {
      console.warn('AI response parsing failed, falling back to rule-based analysis');
      return analyzeListingRuleBased(text);
    }

    return {
      scam_score: Math.max(0, Math.min(100, Number(analysis.scam_score) || 0)),
      risk_level: ['low', 'medium', 'high'].includes(analysis.risk_level) ? analysis.risk_level : 'low',
      red_flags: Array.isArray(analysis.red_flags) ? analysis.red_flags : [],
      explanation: String(analysis.explanation || 'No explanation provided'),
      recommended_actions: Array.isArray(analysis.recommended_actions) ? analysis.recommended_actions : [],
    };
  } catch (openaiError: any) {
    console.error('OpenAI API call failed:', openaiError);
    console.warn('Falling back to rule-based analysis');
    return analyzeListingRuleBased(text);
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const text = formData.get('text') as string;
    const photos = formData.getAll('photos') as File[];

    if ((!text || text.trim().length === 0) && photos.length === 0) {
      return NextResponse.json({ error: 'Please provide listing text or photos' }, { status: 400 });
    }

    const useAI =
      process.env.USE_AI_ANALYSIS === 'true' &&
      process.env.OPENAI_API_KEY &&
      process.env.OPENAI_API_KEY.startsWith('sk-');

    const analysis = useAI
      ? await analyzeListingAI(text || '', photos)
      : analyzeListingRuleBased(text || '');

    return NextResponse.json(analysis, { status: 200 });
  } catch (error) {
    console.error('Error analyzing listing:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}