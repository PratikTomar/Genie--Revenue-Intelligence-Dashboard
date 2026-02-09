import { Router } from 'express';
import { analyticsService } from '../services/analyticsService';

const router = Router();

router.get('/summary', async (req, res) => {
  try {
    const currentQuarter = '2026-01-01'; // Q1 2026 (Jan-Feb 2026)
    const summary = await analyticsService.getQuarterSummary(currentQuarter);
    res.json(summary);
  } catch (error) {
    console.error('Error in summary endpoint:', error);
    res.status(500).json({ error: 'Failed to fetch summary data' });
  }
});

export default router;