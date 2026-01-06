export interface Signal {
  id: string;
  statement: string;
  persona: string;
  evidence: string[];
  score: number;
  existingSolutions: string;
  opportunity: string;
  confidence: 'high' | 'medium' | 'low';
}

export interface ReportSummary {
  totalSignals: number;
  highConfidenceCount: number;
  sourcesAnalyzed: string[];
}

export interface SignalReport {
  summary: ReportSummary;
  signals: Signal[];
  nextSteps: string[];
}

export interface ResearchPlan {
  subreddits: string[];
  productHuntCategories: string[];
  searchQueries: string[];
  reviewSites: string[];
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ReportResult {
  report: SignalReport | null;
  sources: GroundingSource[];
}

export interface UserProfile {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  is_pro: boolean;
  credits_balance: number;
  credits_used: number;
}
