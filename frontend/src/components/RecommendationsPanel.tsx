import { CheckCircle as CheckCircleIcon } from '@mui/icons-material';
import {
    Alert,
    Box,
    Card,
    CardContent,
    Divider,
    Typography
} from '@mui/material';
import React from 'react';
import type { Recommendation } from '../services/api';

interface Props {
  recommendations: Recommendation[] | null;
  loading: boolean;
  error: string | null;
}

export const RecommendationsPanel: React.FC<Props> = ({ recommendations, loading, error }) => {
  if (loading) return <Typography>Loading...</Typography>;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!recommendations || recommendations.length === 0) {
    return <Typography>No recommendations</Typography>;
  }

  // Take top 3 or so, or all
  const displayRecs = recommendations.slice(0, 4);

  return (
    <Card sx={{ height: '100%', boxShadow: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ mb: 2, fontWeight: 'bold' }}>
          Recommended Actions
        </Typography>
        <Divider sx={{ mb: 2, opacity: 0.5 }} />

        <Box display="flex" flexDirection="column" gap={2}>
          {displayRecs.map((rec, index) => (
            <React.Fragment key={index}>
              <Box display="flex" alignItems="flex-start">
                <CheckCircleIcon sx={{ fontSize: 20, color: '#ff9800', mt: 0.2, mr: 1.5 }} />
                <Typography variant="body1">
                  {rec.action}
                </Typography>
              </Box>
              {index < displayRecs.length - 1 && (
                <Divider light sx={{ opacity: 0.5 }} />
              )}
            </React.Fragment>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};