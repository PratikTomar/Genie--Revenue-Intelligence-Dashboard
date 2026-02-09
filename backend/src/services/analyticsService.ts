import pool from '../db/connection';
import { DriversData, SummaryData } from '../types';

export class AnalyticsService {
  async getQuarterSummary(quarterStart: string): Promise<SummaryData> {
    const quarterEnd = new Date(quarterStart);
    quarterEnd.setMonth(quarterEnd.getMonth() + 3);

    // Get current quarter revenue (Q1 2026: Jan-Feb 2026)
    const revenueQuery = `
      SELECT COALESCE(SUM(CASE WHEN amount IS NOT NULL THEN amount ELSE 0 END), 0) as revenue
      FROM deals 
      WHERE stage = 'Closed Won' 
      AND created_at >= $1 
      AND created_at < $2
    `;
    const revenueResult = await pool.query(revenueQuery, [quarterStart, quarterEnd]);
    const revenue = parseFloat(revenueResult.rows[0].revenue);

    // Get quarterly target (sum targets for Jan-Feb 2026)
    const targetQuery = `
      SELECT COALESCE(SUM(target), 0) as quarterly_target
      FROM targets 
      WHERE month >= $1 
      AND month < $2
    `;
    const targetResult = await pool.query(targetQuery, [quarterStart, quarterEnd]);
    const target = parseFloat(targetResult.rows[0].quarterly_target);

    // Calculate gap percentage
    const gapPercent = target > 0 ? ((target - revenue) / target) * 100 : 0;

    // Calculate YoY change (compare Q1 2026 vs Q1 2025)
    const prevQuarterStart = new Date(quarterStart);
    prevQuarterStart.setFullYear(prevQuarterStart.getFullYear() - 1);
    const prevQuarterEnd = new Date(quarterEnd);
    prevQuarterEnd.setFullYear(prevQuarterEnd.getFullYear() - 1);

    const yoyQuery = `
      SELECT COALESCE(SUM(CASE WHEN amount IS NOT NULL THEN amount ELSE 0 END), 0) as prev_revenue
      FROM deals 
      WHERE stage = 'Closed Won' 
      AND created_at >= $1 
      AND created_at < $2
    `;
    const yoyResult = await pool.query(yoyQuery, [prevQuarterStart, prevQuarterEnd]);
    const prevRevenue = parseFloat(yoyResult.rows[0].prev_revenue);

    const yoyChange = prevRevenue > 0 ? ((revenue - prevRevenue) / prevRevenue) * 100 : 0;

    return {
      currentQuarterRevenue: revenue,
      target,
      gapPercent,
      yoyChange
    };
  }

  async getRevenueDrivers(): Promise<DriversData> {
    // Pipeline size (open deals: Prospecting + Negotiation)
    const pipelineQuery = `
      SELECT COALESCE(SUM(CASE WHEN amount IS NOT NULL THEN amount ELSE 0 END), 0) as pipeline_size
      FROM deals 
      WHERE stage IN ('Prospecting', 'Negotiation')
    `;
    const pipelineResult = await pool.query(pipelineQuery);
    const pipelineSize = parseFloat(pipelineResult.rows[0].pipeline_size);

    // Win rate (Closed Won / Total Closed deals)
    const winRateQuery = `
      SELECT 
        COUNT(CASE WHEN stage = 'Closed Won' THEN 1 END) as won,
        COUNT(CASE WHEN stage IN ('Closed Won', 'Closed Lost') THEN 1 END) as total
      FROM deals
      WHERE created_at >= '2025-01-01' AND created_at < '2026-03-01'
    `;
    const winRateResult = await pool.query(winRateQuery);
    const { won, total } = winRateResult.rows[0];
    const winRate = total > 0 ? (won / total) * 100 : 0;

    // Average deal size (for closed won deals with amounts)
    const avgDealQuery = `
      SELECT COALESCE(AVG(CASE WHEN amount IS NOT NULL THEN amount ELSE NULL END), 0) as avg_deal_size
      FROM deals 
      WHERE stage = 'Closed Won' AND amount IS NOT NULL
    `;
    const avgDealResult = await pool.query(avgDealQuery);
    const averageDealSize = parseFloat(avgDealResult.rows[0].avg_deal_size);

    // Average sales cycle time (days from created to closed)
    const cycleQuery = `
      SELECT COALESCE(AVG(EXTRACT(EPOCH FROM (closed_at - created_at))/86400), 0) as avg_cycle
      FROM deals 
      WHERE stage IN ('Closed Won', 'Closed Lost') 
      AND closed_at IS NOT NULL 
      AND created_at IS NOT NULL
    `;
    const cycleResult = await pool.query(cycleQuery);
    const salesCycleTime = parseFloat(cycleResult.rows[0].avg_cycle);

    return {
      pipelineSize,
      winRate,
      averageDealSize,
      salesCycleTime
    };
  }
}

export const analyticsService = new AnalyticsService();