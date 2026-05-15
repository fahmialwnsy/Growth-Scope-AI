export type BusinessInput = {
  businessName: string;
  category: string;
  productName: string;
  price: number;
  cost: number;
  platformFeePercent: number;
  packagingCost: number;
  adBudget?: number;
  orders?: number;
  adCopy?: string;
  customerReviews?: string;
  mainProblem: string;
};

export type ProfitResult = {
  marketplaceFee: number;
  profitPerOrder: number;
  marginPercent: number;
  maxSafeAdsPerOrder: number;
  status: 'Bahaya' | 'Margin Tipis' | 'Sehat';
};

export type PriorityFix = {
  priority: number;
  title: string;
  explanation: string;
  impact: 'Rendah' | 'Sedang' | 'Tinggi';
  effort: 'Rendah' | 'Sedang' | 'Tinggi';
  area: 'Profit' | 'Offer' | 'Copywriting' | 'Targeting' | 'Review' | 'Operations';
};

export type ActionItem = {
  day: number;
  action: string;
};

export type ScoreBreakdown = {
  profitScore: number;       // 0–30
  campaignScore: number;     // 0–30
  offerScore: number;        // 0–20
  reviewScore: number;       // 0–20
};

export type DiagnosisResult = {
  businessScore: number;
  scoreStatus: 'Tidak Siap' | 'Perlu Diperbaiki' | 'Hampir Siap' | 'Siap Scale';
  scoreBreakdown: ScoreBreakdown;
  profitHealth: string;
  campaignReadiness: 'Ready to Scale' | 'Fix Before Launch' | 'Stop & Repair Offer';
  mainBottleneck: string;
  priorityFixes: PriorityFix[];
  actionPlan: ActionItem[];
  executiveSummary: string;
  reviewInsight?: string;
};
