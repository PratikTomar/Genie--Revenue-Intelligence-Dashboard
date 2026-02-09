import { Card, CardContent, Typography } from '@mui/material';
import * as d3 from 'd3';
import React, { useEffect, useRef } from 'react';

interface PipelineData {
  stage: string;
  count: number;
  value: number; // Actual revenue
}

interface Props {
  data: PipelineData[];
  width?: number;
  height?: number;
}

export const PipelineChart: React.FC<Props> = ({ 
  data, 
  width = 600, 
  height = 300 
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    // Generate mock target data slightly above/around actual values if not provided
    const chartData = data.map(d => ({
      ...d,
      target: d.value * (1 + (Math.random() * 0.4 - 0.1)) // Random target around value
    }));

    if (!data || data.length === 0 || !svgRef.current) return;

    // Responsive width logic support (if width prop isn't strict, or just use parent container)
    // For now using ref dimensions if available or props
    const containerWidth = svgRef.current.parentElement?.clientWidth || width;
    const finalWidth = containerWidth;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const margin = { top: 20, right: 30, bottom: 40, left: 50 };
    const innerWidth = finalWidth - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg
      .attr("width", finalWidth)
      .attr("height", height)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // Scales
    const xScale = d3
      .scaleBand()
      .domain(chartData.map(d => d.stage))
      .range([0, innerWidth])
      .padding(0.4);

    const maxY = d3.max(chartData, d => Math.max(d.value, d.target)) || 0;
    const yScale = d3
      .scaleLinear()
      .domain([0, maxY * 1.1]) // Add 10% headroom
      .range([innerHeight, 0]);

    // Grid lines (horizontal only)
    g.append("g")
      .attr("class", "grid")
      .attr("color", "#e0e0e0")
      .call(d3.axisLeft(yScale)
        .tickSize(-innerWidth)
        .tickFormat(() => "")
      )
      .selectAll("line")
      .attr("stroke-dasharray", "3,3");
    
    g.select(".domain").remove(); // Remove Y axis line

    // Bars (Actual Revenue)
    g.selectAll(".bar")
      .data(chartData)
      .enter().append("rect")
      .attr("class", "bar")
      .attr("x", d => xScale(d.stage) || 0)
      .attr("y", d => yScale(d.value))
      .attr("width", xScale.bandwidth())
      .attr("height", d => innerHeight - yScale(d.value))
      .attr("fill", "#1976d2"); // Blue color

    // Line (Target)
    const line = d3.line<typeof chartData[0]>()
      .x(d => (xScale(d.stage) || 0) + xScale.bandwidth() / 2)
      .y(d => yScale(d.target))
      .curve(d3.curveMonotoneX);

    g.append("path")
      .datum(chartData)
      .attr("fill", "none")
      .attr("stroke", "#ff9800")
      .attr("stroke-width", 2)
      .attr("d", line);

    // Line Dots
    g.selectAll(".dot")
      .data(chartData)
      .enter().append("circle")
      .attr("class", "dot")
      .attr("cx", d => (xScale(d.stage) || 0) + xScale.bandwidth() / 2)
      .attr("cy", d => yScale(d.target))
      .attr("r", 4)
      .attr("fill", "#ff9800")
      .attr("stroke", "#fff")
      .attr("stroke-width", 2);

    // X axis
    g.append("g")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(d3.axisBottom(xScale))
      .selectAll("text")
      .attr("dy", "1em")
      .style("font-size", "12px")
      .style("fill", "#666");
    
    g.select(".domain").attr("stroke", "#ccc");

    // Y axis labels simplified
    g.append("g")
      .call(d3.axisLeft(yScale).ticks(5).tickFormat((d) => {
        const val = typeof d === 'number' ? d : d.valueOf();
        return val >= 1000 ? `${val/1000}K` : String(val);
      }))
      .select(".domain").remove();

  }, [data, width, height]);

  return (
    <Card sx={{ height: '100%', boxShadow: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ mb: 2, fontWeight: 'bold' }}>
          Revenue Trend (Last 6 Months)
        </Typography>
        <div style={{ width: '100%' }}>
            <svg ref={svgRef} style={{ width: '100%' }}></svg>
        </div>
      </CardContent>
    </Card>
  );
};