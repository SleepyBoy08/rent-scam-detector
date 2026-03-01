export const getFlagSeverity = (type: string) => {
  const highRiskKeywords = [
    "deposit",
    "cannot meet",
    "abroad",
    "keys",
    "no viewing",
    "below market",
    "email only",
    "pressure"
  ];

  if (highRiskKeywords.some(k => type.toLowerCase().includes(k))) {
    return "high";
  }

  const mediumRiskKeywords = [
    "few photos",
    "reused",
    "vague",
    "generic",
    "unusual payment",
    "unverified",
    "urgency",
    "polished",
    "currency"
  ];

  if (mediumRiskKeywords.some(k => type.toLowerCase().includes(k))) {
    return "medium";
  }

  return "low";
};