import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import summaryRoutes from './routes/summary';
import driversRoutes from './routes/drivers';
import riskFactorsRoutes from './routes/risk-factors';
import recommendationsRoutes from './routes/recommendations';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', summaryRoutes);
app.use('/api', driversRoutes);
app.use('/api', riskFactorsRoutes);
app.use('/api', recommendationsRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    endpoints: ['/api/summary', '/api/drivers', '/api/risk-factors', '/api/recommendations']
  });
});

app.listen(PORT, () => {
  console.log(`Revenue Intelligence Backend running on port ${PORT}`);
  console.log(`Available endpoints:`);
  console.log(`   GET /api/summary - Q1 2026 revenue summary`);
  console.log(`   GET /api/drivers - Revenue drivers analysis`);
  console.log(`   GET /api/risk-factors - Risk factor identification`);
  console.log(`   GET /api/recommendations - Actionable recommendations`);
  console.log(`   GET /health - Service health check`);
});