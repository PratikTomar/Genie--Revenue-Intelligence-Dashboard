import { Router } from 'express';
import { analyticsService } from '../services/analyticsService';

const router = Router();

router.get('/drivers', async (req, res) => {
  try {
    const drivers = await analyticsService.getRevenueDrivers();
    res.json(drivers);
  } catch (error) {
    console.error('Error in drivers endpoint:', error);
    res.status(500).json({ error: 'Failed to fetch revenue drivers' });
  }
});

export default router;