import { Box } from '@mui/material'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { OrganizationUsage } from '@/types/BillingTypes'
import { calculateCost, formatCurrency } from '@/services/costCalculator'
import { format } from 'date-fns'

interface UsageGraphProps {
  data: OrganizationUsage[]
  type: 'tokens' | 'cost'
  currency?: 'USD' | 'INR'
}

export default function UsageGraph({ data, type, currency = 'INR' }: UsageGraphProps) {
  // Group data by date
  const groupedData = data.reduce((acc, item) => {
    const date = item.date || item.month || ''
    if (!date) return acc

    if (!acc[date]) {
      acc[date] = {
        date,
        tokens: 0,
        cost: 0,
      }
    }

    acc[date].tokens += item.total_tokens
    const cost = calculateCost(item.model_used, item.input_tokens, item.output_tokens)
    acc[date].cost += currency === 'USD' ? cost.usd : cost.inr
    return acc
  }, {} as Record<string, { date: string; tokens: number; cost: number }>)

  const chartData = Object.values(groupedData)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((item) => ({
      date: item.date.includes('-') && item.date.length === 10
        ? format(new Date(item.date), 'MMM dd')
        : item.date,
      value: type === 'tokens' ? item.tokens : item.cost,
    }))

  return (
    <Box
      sx={{
        width: '100%',
        height: '220px',
        position: 'relative',
        // ECG Paper Background - pink/salmon with double grid pattern
        backgroundColor: '#fff0f0',
        // Minor grid: 1mm squares (very thin, faint red lines)
        backgroundImage: `
          linear-gradient(rgba(220, 20, 60, 0.15) 1px, transparent 1px),
          linear-gradient(90deg, rgba(220, 20, 60, 0.15) 1px, transparent 1px),
          linear-gradient(rgba(220, 20, 60, 0.4) 1px, transparent 1px),
          linear-gradient(90deg, rgba(220, 20, 60, 0.4) 1px, transparent 1px)
        `,
        // 1mm minor grid (4px) and 5mm major grid (20px)
        backgroundSize: '4px 4px, 4px 4px, 20px 20px, 20px 20px',
        borderRadius: 1,
        border: '2px solid rgba(220, 20, 60, 0.3)',
        padding: 1,
        boxShadow: 'inset 0 0 0 1px rgba(220, 20, 60, 0.2)',
      }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <CartesianGrid 
            strokeDasharray="1 1" 
            stroke="rgba(220, 20, 60, 0.2)" 
            strokeWidth={0.5}
          />
          <XAxis 
            dataKey="date" 
            tick={{ fontSize: 11, fontFamily: '"Courier Prime", monospace' }}
            stroke="#666"
          />
          <YAxis
            tick={{ fontSize: 11, fontFamily: '"Courier Prime", monospace' }}
            stroke="#666"
            tickFormatter={(value) => {
              if (type === 'tokens') {
                return value >= 1000000 ? `${(value / 1000000).toFixed(1)}M` : `${(value / 1000).toFixed(0)}K`
              } else {
                return currency === 'USD' ? `$${(value / 1000).toFixed(0)}K` : `₹${(value / 1000).toFixed(0)}K`
              }
            }}
          />
          <Tooltip
            contentStyle={{ 
              fontSize: '12px', 
              padding: '8px',
              fontFamily: '"Courier Prime", monospace',
              backgroundColor: '#fff0f0',
              border: '1px solid rgba(220, 20, 60, 0.3)',
              borderRadius: '4px',
            }}
            formatter={(value: number) => {
              if (type === 'tokens') {
                return `${(value / 1000000).toFixed(2)}M tokens`
              } else {
                return formatCurrency(value, currency)
              }
            }}
          />
          <Legend 
            wrapperStyle={{ 
              fontSize: '12px', 
              paddingTop: '10px',
              fontFamily: '"Courier Prime", monospace',
            }} 
          />
          <Line
            type="linear"
            dataKey="value"
            stroke="#000000"
            strokeWidth={1.5}
            strokeLinecap="butt"
            strokeLinejoin="miter"
            dot={false}
            activeDot={{ r: 4, fill: '#000000' }}
            name={type === 'tokens' ? 'Tokens' : `Cost (${currency})`}
            animationDuration={0}
          />
        </LineChart>
      </ResponsiveContainer>
    </Box>
  )
}



