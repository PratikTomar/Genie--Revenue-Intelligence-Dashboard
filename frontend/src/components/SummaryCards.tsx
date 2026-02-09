import { Box, Card, CardContent, Divider, Typography } from '@mui/material';
import * as d3 from 'd3';
import React, { useEffect, useRef } from 'react';
import type { DriversData } from '../services/api';

interface SummaryProps {
  drivers?: DriversData | null;
}


const Sparkline = ({ data, color, height = 40 }: { data: number[], color: string, height?: number }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;
    
    const width = 120;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const xScale = d3.scaleLinear()
      .domain([0, data.length - 1])
      .range([0, width]);

    const min = d3.min(data) || 0;
    const max = d3.max(data) || 100;
    const yScale = d3.scaleLinear()
      .domain([min, max])
      .range([height, 0]);

    const area = d3.area<number>()
      .x((_, i) => xScale(i))
      .y0(height)
      .y1(d => yScale(d))
      .curve(d3.curveMonotoneX);

    const line = d3.line<number>()
      .x((_, i) => xScale(i))
      .y(d => yScale(d))
      .curve(d3.curveMonotoneX);

    // Gradient
    const gradientId = `gradient-${Math.random().toString(36).substr(2, 9)}`;
    const defs = svg.append("defs");
    const gradient = defs.append("linearGradient")
      .attr("id", gradientId)
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "0%")
      .attr("y2", "100%");
    
    gradient.append("stop").attr("offset", "0%").attr("stop-color", color).attr("stop-opacity", 0.4);
    gradient.append("stop").attr("offset", "100%").attr("stop-color", color).attr("stop-opacity", 0.05);

    svg.append("path")
      .datum(data)
      .attr("fill", `url(#${gradientId})`)
      .attr("d", area);
    svg.append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", color)
      .attr("stroke-width", 2)
      .attr("d", line);

  }, [data, color, height]);

  return <svg ref={svgRef} width="100%" height={height} style={{ overflow: 'visible' }} />;
};

// Mock history generation for sparklines
const generateHistory = (current: number, count: number = 10, volatility: number = 0.2) => {
  const history = [current];
  for (let i = 0; i < count - 1; i++) {
    const prev = history[history.length - 1];
    const change = prev * (Math.random() * volatility - (volatility / 2));
    history.push(prev - change);
  }
  return history.reverse();
};

const DriverItem = ({ 
  label, 
  value, 
  change, 
  format = (v: number) => v.toLocaleString()
}: { 
  label: string, 
  value: number, 
  change: number, 
  format?: (v: number) => string
}) => {
  const isPositive = change >= 0;
  const color = isPositive ? '#4caf50' : '#f44336';
  const sparklineColor = '#2196f3';

  const history = React.useMemo(() => generateHistory(value), [value]);

  return (
    <Box sx={{ mb: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
        <Typography variant="subtitle1" fontWeight="600" color="textPrimary">
          {label}
        </Typography>
      </Box>
      <Box display="flex" justifyContent="space-between" alignItems="baseline" mb={1}>
        <Typography variant="h5" fontWeight="bold">
          {format(value)}
        </Typography>
        <Typography variant="body2" sx={{ color: color, fontWeight: 'bold' }}>
          {isPositive ? '+' : ''}{change}%
        </Typography>
      </Box>
      <Box mt={1}>
         <Sparkline data={history} color={sparklineColor} />
      </Box>
      <Divider sx={{ mt: 2 }} />
    </Box>
  );
};

export const SummaryCards: React.FC<SummaryProps> = ({ drivers }) => {
  if (!drivers) return <Card><CardContent>Loading...</CardContent></Card>;

  return (
    <Card sx={{ height: '100%', boxShadow: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
          Revenue Drivers
        </Typography>

        <DriverItem 
          label="Pipeline Value" 
          value={drivers.pipelineSize} 
          format={(v) => `$${(v/1000000).toFixed(1)}M`}
          change={12} 
        />

        <DriverItem 
          label="Win Rate" 
          value={drivers.winRate} 
          format={(v) => `${v.toFixed(0)}%`}
          change={-4} 
        />
        
        <DriverItem 
          label="Avg Deal Size" 
          value={drivers.averageDealSize} 
          format={(v) => `$${(v/1000).toFixed(1)}K`}
          change={3} 
        />

        <DriverItem 
          label="Sales Cycle" 
          value={drivers.salesCycleTime} 
          format={(v) => `${Math.round(v)} Days`}
          change={9} 
        />

      </CardContent>
    </Card>
  );
};