import {
  Dvr as DvrIcon,
  Message as MessageIcon,
  Notifications as NotificationsIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import {
  AppBar,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Grid,
  IconButton,
  Toolbar,
  Typography
} from '@mui/material';
import React, { useEffect, useState } from 'react';

import { PipelineChart } from '../components/PipelineChart';
import { RecommendationsPanel } from '../components/RecommendationsPanel';
import { RiskFactorsTable } from '../components/RiskFactorsTable';
import { SummaryCards } from '../components/SummaryCards';
import {
  fetchDrivers,
  fetchRecommendations,
  fetchRiskFactors,
  fetchSummary,
  type DriversData,
  type Recommendation,
  type RiskFactorsData,
  type SummaryData,
} from '../services/api';

const Header = () => (
  <AppBar position="static" sx={{ bgcolor: '#0d47a1', boxShadow: 0 }}>
    <Toolbar variant="dense">
      <Box display="flex" alignItems="center" flexGrow={1}>
        <div style={{ marginRight: '10px', display: 'flex', alignItems: 'center' }}>
          <svg width="24" height="24" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" fill="#FFA726" />
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" fill="#29b6f6" />
          </svg>
        </div>
        <Typography variant="h6" color="inherit" fontWeight="bold">
          SkyGeni
        </Typography>
      </Box>
      <Box>
        <IconButton color="inherit" size="small"><DvrIcon /></IconButton>
        <IconButton color="inherit" size="small"><NotificationsIcon /></IconButton>
        <IconButton color="inherit" size="small"><MessageIcon /></IconButton>
        <IconButton color="inherit" size="small"><PersonIcon /></IconButton>
      </Box>
    </Toolbar>
  </AppBar>
);

const HeroSection = ({ data }: { data: SummaryData }) => {
  return (
    <Card sx={{
      background: 'linear-gradient(90deg, #1565c0 0%, #0d47a1 100%)',
      color: 'white',
      mb: 3,
      borderRadius: 1
    }}>
      <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
        <Grid container alignItems="center" justifyContent="space-between">
          <Grid item>
            <Box display="flex" alignItems="baseline">
              <Typography variant="h5" fontWeight="500" sx={{ mr: 1 }}>
                QTD Revenue:
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                ${data.currentQuarterRevenue.toLocaleString()}
              </Typography>
            </Box>
          </Grid>

          <Grid item>
            <Box display="flex" alignItems="center">
              <Box sx={{ borderLeft: '1px solid rgba(255,255,255,0.3)', px: 3 }}>
                <Typography variant="h6" sx={{ opacity: 0.9 }}>
                  Target: ${data.target.toLocaleString()}
                </Typography>
              </Box>
              <Box sx={{ borderLeft: '1px solid rgba(255,255,255,0.3)', pl: 3 }}>
                <Typography
                  variant="h6"
                  sx={{
                    color: data.gapPercent >= 0 ? '#4caf50' : '#ff5252',
                    fontWeight: 'bold'
                  }}
                >
                  {data.gapPercent > 0 ? '+' : ''}{Math.round(data.gapPercent)}% <span style={{ color: 'white', fontWeight: 'normal', fontSize: '0.9em' }}>to Goal</span>
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export const Dashboard: React.FC = () => {
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [drivers, setDrivers] = useState<DriversData | null>(null);
  const [riskFactors, setRiskFactors] = useState<RiskFactorsData | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [summaryData, driversData, riskData, recsData] = await Promise.all([
          fetchSummary(),
          fetchDrivers(),
          fetchRiskFactors(),
          fetchRecommendations()
        ]);

        setSummary(summaryData);
        setDrivers(driversData);
        setRiskFactors(riskData);
        setRecommendations(recsData);
        setError(null);
      } catch (err) {
        console.error('Error loading dashboard data:', err);
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: '#f5f7fa' }}>
        <Header />
        <Container maxWidth="xl" sx={{ textAlign: 'center', mt: 8 }}>
          <CircularProgress size={60} />
          <Typography variant="h6" sx={{ mt: 3 }}>Loading...</Typography>
        </Container>
      </Box>
    );
  }

  if (error || !summary || !drivers || !riskFactors || !recommendations) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: '#f5f7fa' }}>
        <Header />
        <Container maxWidth="xl" sx={{ textAlign: 'center', mt: 8 }}>
          <Typography variant="h6" color="error">{error || 'Error loading data'}</Typography>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f5f7fa', pb: 4 }}>
      <Header />

      <Container maxWidth="xl" sx={{ mt: 3 }}>
        <HeroSection data={summary} />

        <Grid container spacing={3}>
          <Grid item xs={12} md={3}>
            <SummaryCards
              drivers={drivers}
            />
          </Grid>

          <Grid item xs={12} md={9}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <RiskFactorsTable data={riskFactors} loading={false} error={null} />
              </Grid>
              <Grid item xs={12} md={6}>
                <RecommendationsPanel recommendations={recommendations} loading={false} error={null} />
              </Grid>

              <Grid item xs={12}>
                <PipelineChart
                  data={[
                    { stage: 'Oct', count: 0, value: 33000 },
                    { stage: 'Nov', count: 0, value: 25000 },
                    { stage: 'Dec', count: 0, value: 36000 },
                    { stage: 'Jan', count: 0, value: 45000 },
                    { stage: 'Feb', count: 0, value: 38000 },
                    { stage: 'Mar', count: 0, value: 46000 },
                  ]}
                  height={350}
                />
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};