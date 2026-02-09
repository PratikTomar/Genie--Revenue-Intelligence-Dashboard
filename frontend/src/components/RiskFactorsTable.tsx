import { Circle as CircleIcon } from '@mui/icons-material';
import {
    Alert,
    Box,
    Card,
    CardContent,
    Divider,
    Typography
} from '@mui/material';
import React from 'react';
import type { RiskFactorsData } from '../services/api';

interface Props {
  data: RiskFactorsData | null;
  loading: boolean;
  error: string | null;
}

export const RiskFactorsTable: React.FC<Props> = ({ data, loading, error }) => {
  if (loading) return <Typography>Loading...</Typography>;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!data) return <Typography>No data</Typography>;

  return (
    <Card sx={{ height: '100%', boxShadow: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ mb: 2, fontWeight: 'bold' }}>
          Top Risk Factors
        </Typography>
        <Divider sx={{ mb: 2, opacity: 0.5 }} />

        <Box display="flex" flexDirection="column" gap={2}>
          <Box display="flex" alignItems="flex-start">
             <CircleIcon sx={{ fontSize: 12, color: '#f57c00', mt: 0.8, mr: 1.5 }} />
             <Typography variant="body1">
               <strong>{data.staleDeals.length} Enterprise deals</strong> stuck over 30 days
             </Typography>
          </Box>

          <Divider light sx={{ opacity: 0.5 }} />

          {data.underperformingReps.length > 0 && (
             <Box display="flex" alignItems="flex-start">
                <CircleIcon sx={{ fontSize: 12, color: '#f57c00', mt: 0.8, mr: 1.5 }} />
                <Typography variant="body1">
                  Rep <strong>{data.underperformingReps[0].name}</strong> - Win Rate: {data.underperformingReps[0].winRate.toFixed(0)}%
                </Typography>
             </Box>
          )}

          <Divider light sx={{ opacity: 0.5 }} />

          <Box display="flex" alignItems="flex-start">
             <CircleIcon sx={{ fontSize: 12, color: '#f57c00', mt: 0.8, mr: 1.5 }} />
             <Typography variant="body1">
               <strong>{data.lowActivityAccounts.length} Accounts</strong> with no recent activity
             </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};