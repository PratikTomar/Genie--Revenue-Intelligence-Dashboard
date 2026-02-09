export interface Account {
  account_id: string;
  name: string;
  industry: string;
  segment: string;
}

export interface Rep {
  rep_id: string;
  name: string;
}

export interface Deal {
  deal_id: string;
  account_id: string;
  rep_id: string;
  stage: string;
  amount: number | null;
  created_at: string;
  closed_at: string | null;
}

export interface Activity {
  activity_id: string;
  deal_id: string;
  type: string;
  timestamp: string;
}

export interface Target {
  month: string;
  target: number;
}

export interface SummaryData {
  currentQuarterRevenue: number;
  target: number;
  gapPercent: number;
  yoyChange: number;
}

export interface DriversData {
  pipelineSize: number;
  winRate: number;
  averageDealSize: number;
  salesCycleTime: number;
}

export interface RiskFactorsData {
  staleDeals: Array<{
    deal_id: string;
    amount: number | null;
    rep_name: string;
    account_name: string;
    last_activity: string;
  }>;
  underperformingReps: Array<{
    rep_id: string;
    name: string;
    winRate: number;
    dealCount: number;
  }>;
  lowActivityAccounts: Array<{
    account_id: string;
    name: string;
    segment: string;
    activityCount: number;
  }>;
}

export interface Recommendation {
  priority: "High" | "Medium" | "Low";
  action: string;
  impact: string;
}