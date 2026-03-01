export interface RedFlag {
  type: string;
  match: string;
  photo_index?: number | number[];
  exif?: any;
}

export interface ScamAnalysis {
  scam_score: number;
  risk_level: "low" | "medium" | "high";
  red_flags: RedFlag[];
  explanation: string;
  recommended_actions: string[];
}
