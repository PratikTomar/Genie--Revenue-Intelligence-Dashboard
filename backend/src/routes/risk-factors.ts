import { Router } from 'express';
import { riskAnalysisService } from '../services/riskAnalysisService';

const router = Router();

router.get('/risk-factors', async (req, res) => {
  try {
    const riskFactors = await riskAnalysisService.getRiskFactors();
    res.json(riskFactors);
  } catch (error) {
    console.error('Error in risk-factors endpoint:', error);
    res.status(500).json({ error: 'Failed to fetch risk factors' });
  }
});

export default router;