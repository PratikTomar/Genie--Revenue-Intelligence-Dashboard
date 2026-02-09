import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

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

export const fetchSummary = async (): Promise<SummaryData> => {
  const response = await axios.get(`${API_BASE_URL}/summary`);
  return response.data;
};

export const fetchDrivers = async (): Promise<DriversData> => {
  const response = await axios.get(`${API_BASE_URL}/drivers`);
  return response.data;
};

export const fetchRiskFactors = async (): Promise<RiskFactorsData> => {
  const response = await axios.get(`${API_BASE_URL}/risk-factors`);
  return response.data;
};

export const fetchRecommendations = async (): Promise<Recommendation[]> => {
  const response = await axios.get(`${API_BASE_URL}/recommendations`);
  return response.data;
};