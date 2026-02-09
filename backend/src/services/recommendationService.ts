import { RiskFactorsData, DriversData, SummaryData, Recommendation } from '../types';

export class RecommendationService {
  generateRecommendations(
    summary: SummaryData,
    drivers: DriversData,
    risks: RiskFactorsData
  ): Recommendation[] {
    const recommendations: Recommendation[] = [];

    if (risks.staleDeals.length > 0) {
      const highValueStale = risks.staleDeals.filter(d => d.amount && d.amount > 50000);
      if (highValueStale.length > 0) {
        const totalValue = highValueStale.reduce((sum, d) => sum + (d.amount || 0), 0);
        recommendations.push({
          priority: "High",
          action: `Focus on ${highValueStale.length} high-value deals older than 30 days`,
          impact: `Potential recovery: $${totalValue.toLocaleString()}`
        });
      }
    }

    // Win rate improvement recommendation
    if (risks.underperformingReps.length > 0) {
      const worstPerformers = risks.underperformingReps
        .sort((a, b) => a.winRate - b.winRate)
        .slice(0, 3);
      
      worstPerformers.forEach(rep => {
        recommendations.push({
          priority: "Medium",
          action: `Coach ${rep.name} on win rate improvement`,
          impact: `Current: ${rep.winRate.toFixed(1)}%, Target: Team average`
        });
      });
    }

    // Pipeline growth recommendation
    if (summary.gapPercent > 10) {
      const neededPipeline = summary.target / (drivers.winRate / 100);
      const pipelineGap = neededPipeline - drivers.pipelineSize;
      
      recommendations.push({
        priority: "High",
        action: `Increase pipeline by $${pipelineGap.toLocaleString()} to meet quarterly target`,
        impact: `Required to close $${summary.target.toLocaleString()} based on ${drivers.winRate.toFixed(1)}% win rate`
      });
    }

    // Activity improvement for low-activity accounts
    if (risks.lowActivityAccounts.length > 0) {
      const enterpriseAccounts = risks.lowActivityAccounts.filter(a => a.segment === 'Enterprise');
      if (enterpriseAccounts.length > 0) {
        recommendations.push({
          priority: "Medium",
          action: `Increase activity for ${enterpriseAccounts.length} Enterprise accounts`,
          impact: `Enterprise segment typically has 2x higher deal values`
        });
      }
    }

    // Sales cycle optimization
    if (drivers.salesCycleTime > 60) { // > 2 months
      recommendations.push({
        priority: "Low",
        action: `Optimize sales process to reduce cycle time`,
        impact: `Current cycle: ${Math.round(drivers.salesCycleTime)} days, Target: <60 days`
      });
    }

    // Average deal size improvement
    if (drivers.averageDealSize < 40000) {
      recommendations.push({
        priority: "Medium",
        action: `Focus on larger deals to improve average deal size`,
        impact: `Current average: $${drivers.averageDealSize.toLocaleString()}, Target: >$40,000`
      });
    }

    return recommendations.slice(0, 5); // Top 5 recommendations
  }
}

export const recommendationService = new RecommendationService();