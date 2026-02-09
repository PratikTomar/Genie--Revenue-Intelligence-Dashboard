import pool from '../db/connection';
import { RiskFactorsData } from '../types';

export class RiskAnalysisService {
  async getRiskFactors(): Promise<RiskFactorsData> {
    const [staleDeals, underperformingReps, lowActivityAccounts] = await Promise.all([
      this.getStaleDeals(),
      this.getUnderperformingReps(),
      this.getLowActivityAccounts()
    ]);

    return {
      staleDeals,
      underperformingReps,
      lowActivityAccounts
    };
  }

  private async getStaleDeals(daysOld = 30): Promise<any[]> {
    const staleDate = new Date();
    staleDate.setDate(staleDate.getDate() - daysOld);

    const query = `
      SELECT d.*, a.name as account_name, r.name as rep_name, 
             (SELECT MAX(timestamp) FROM activities WHERE deal_id = d.deal_id AND timestamp > $1) as last_activity
      FROM deals d
      JOIN accounts a ON d.account_id = a.account_id
      JOIN reps r ON d.rep_id = r.rep_id
      WHERE d.stage IN ('Prospecting', 'Negotiation')
      AND d.created_at < $1
      AND (d.deal_id NOT IN (
        SELECT DISTINCT deal_id FROM activities WHERE timestamp > $1
      ) OR NOT EXISTS (
        SELECT 1 FROM activities WHERE deal_id = d.deal_id
      ))
      ORDER BY COALESCE(d.amount, 0) DESC NULLS LAST
      LIMIT 15
    `;
    
    const result = await pool.query(query, [staleDate.toISOString().split('T')[0]]);
    return result.rows;
  }

  private async getUnderperformingReps(): Promise<any[]> {
    const query = `
      SELECT 
        r.rep_id,
        r.name,
        COUNT(CASE WHEN d.stage = 'Closed Won' THEN 1 END) as won,
        COUNT(CASE WHEN d.stage IN ('Closed Won', 'Closed Lost') THEN 1 END) as total_deals
      FROM reps r
      LEFT JOIN deals d ON r.rep_id = d.rep_id
      WHERE d.created_at >= '2025-01-01' AND d.created_at < '2026-03-01'
      GROUP BY r.rep_id, r.name
      HAVING COUNT(d.deal_id) > 0
    `;
    
    const result = await pool.query(query);
    
    // Calculate team average win rate
    const winRates = result.rows.map((row: any) => ({
      ...row,
      winRate: row.total_deals > 0 ? (row.won / row.total_deals) * 100 : 0,
      dealCount: parseInt(row.total_deals)
    }));
    
    const teamAverage = winRates.reduce((sum: number, rep: any) => sum + rep.winRate, 0) / winRates.length;
    
    // Return reps below team average
    return winRates.filter((rep: any) => rep.winRate < teamAverage);
  }

  private async getLowActivityAccounts(minActivities = 3): Promise<any[]> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const query = `
      SELECT 
        a.account_id,
        a.name,
        a.industry,
        a.segment,
        COUNT(act.activity_id) as activity_count
      FROM accounts a
      LEFT JOIN deals d ON a.account_id = d.account_id
      LEFT JOIN activities act ON d.deal_id = act.deal_id AND act.timestamp > $1
      GROUP BY a.account_id, a.name, a.industry, a.segment
      HAVING COUNT(act.activity_id) < $2
      ORDER BY activity_count ASC
      LIMIT 15
    `;
    
    const result = await pool.query(query, [
      thirtyDaysAgo.toISOString().split('T')[0],
      minActivities
    ]);
    
    return result.rows.map(row => ({
      ...row,
      activityCount: parseInt(row.activity_count)
    }));
  }
}

export const riskAnalysisService = new RiskAnalysisService();