'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ChartSpec } from './Chart';

const legendText = (value: string) => <span style={{ color: 'var(--foreground)' }}>{value}</span>;

const SERIES_COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)'] as const;

interface ChartViewProps {
  readonly spec: ChartSpec;
}

export default function ChartView({ spec }: ChartViewProps) {
  const series =
    spec.series && spec.series.length > 0
      ? spec.series
      : [{ name: spec.y.label || spec.y.field, field: spec.y.field }];

  const isLine = spec.type === 'line';
  const showLegend = series.length > 1;

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        {isLine ? (
          <LineChart data={[...spec.data]} margin={{ top: 12, right: 16, left: 4, bottom: 20 }}>
            <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey={spec.x.field}
              tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
              axisLine={{ stroke: 'var(--chart-grid)' }}
              tickLine={false}
              label={
                spec.x.label
                  ? {
                      value: spec.x.label,
                      position: 'insideBottom',
                      offset: -12,
                      fill: 'var(--chart-axis)',
                      fontSize: 12,
                    }
                  : undefined
              }
            />
            <YAxis
              tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={48}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--popover)',
                borderColor: 'var(--border)',
                borderRadius: '0.5rem',
                color: 'var(--popover-foreground)',
                fontSize: '0.8rem',
              }}
              labelStyle={{ color: 'var(--foreground)', fontWeight: 600 }}
            />
            {showLegend && (
              <Legend wrapperStyle={{ fontSize: '0.8rem', paddingTop: 8 }} formatter={legendText} />
            )}
            {series.map((item, idx) => (
              <Line
                key={item.field}
                type="monotone"
                dataKey={item.field}
                name={item.name}
                stroke={SERIES_COLORS[idx % SERIES_COLORS.length]}
                strokeWidth={2}
                dot={{ r: 4, strokeWidth: 2, fill: 'var(--background)' }}
                activeDot={{ r: 6 }}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        ) : (
          <BarChart data={[...spec.data]} margin={{ top: 12, right: 16, left: 4, bottom: 20 }} barGap={4}>
            <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey={spec.x.field}
              tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
              axisLine={{ stroke: 'var(--chart-grid)' }}
              tickLine={false}
              interval={0}
            />
            <YAxis
              tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={48}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--popover)',
                borderColor: 'var(--border)',
                borderRadius: '0.5rem',
                color: 'var(--popover-foreground)',
                fontSize: '0.8rem',
              }}
              labelStyle={{ color: 'var(--foreground)', fontWeight: 600 }}
            />
            {showLegend && (
              <Legend wrapperStyle={{ fontSize: '0.8rem', paddingTop: 8 }} formatter={legendText} />
            )}
            {series.map((item, idx) => (
              <Bar
                key={item.field}
                dataKey={item.field}
                name={item.name}
                fill={SERIES_COLORS[idx % SERIES_COLORS.length]}
                radius={[4, 4, 0, 0]}
                maxBarSize={44}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
