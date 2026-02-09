import { Router } from 'express';
import { analyticsService } from '../services/analyticsService';
import { riskAnalysisService } from '../services/riskAnalysisService';
import { recommendationService } from '../services/recommendationService';

const router = Router();

router.get('/recommendations', async (req, res) => {
  try {
    const currentQuarter = '2026-01-01';
    const [summary, drivers, risks] = await Promise.all([
      analyticsService.getQuarterSummary(currentQuarter),
      analyticsService.getRevenueDrivers(),
      riskAnalysisService.getRiskFactors()
    ]);

    const recommendations = recommendationService.generateRecommendations(summary, drivers, risks);
    res.json(recommendations);
  } catch (error) {
    console.error('Error in recommendations endpoint:', error);
    res.status(500).json({ error: 'Failed to fetch recommendations' });
  }
});

export default router;