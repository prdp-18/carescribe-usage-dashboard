import { Box } from '@mui/material'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { OrganizationUsage } from '@/types/BillingTypes'
import { calculateCost } from '@/services/costCalculator'

interface ModelBreakdownChartProps {
  data: OrganizationUsage[]
  type: 'tokens' | 'cost'
  currency?: 'USD' | 'INR'
}

const COLORS = ['#1976d2', '#2e7d32', '#ed6c02']

export default function ModelBreakdownChart({ data, type, currency = 'INR' }: ModelBreakdownChartProps) {
  // Group by model
  const modelData = data.reduce((acc, item) => {
    if (!acc[item.model_used]) {
      acc[item.model_used] = {
        model: item.model_used,
        tokens: 0,
        cost: 0,
      }
    }

    acc[item.model_used].tokens += item.total_tokens
    const cost = calculateCost(item.model_used, item.input_tokens, item.output_tokens)
    acc[item.model_used].cost += currency === 'USD' ? cost.usd : cost.inr
    return acc
  }, {} as Record<string, { model: string; tokens: number; cost: number }>)

  const chartData = Object.values(modelData).map((item) => ({
    name: item.model.replace('gemini-2.5-', '').replace('-', ' ').toUpperCase(),
    value: type === 'tokens' ? item.tokens : item.cost,
  }))

  return (
    <Box
      sx={{
        width: '100%',
        height: '180px',
        position: 'relative',
        backgroundColor: '#fdfbf7',
        borderRadius: 1,
        padding: 1,
      }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
            outerRadius={60}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((_entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ 
              fontSize: '12px', 
              padding: '8px',
              fontFamily: '"Courier Prime", monospace',
              backgroundColor: '#fdfbf7',
              border: '1px solid #ccc',
            }} 
          />
          <Legend 
            wrapperStyle={{ 
              fontSize: '11px', 
              paddingTop: '5px',
              fontFamily: '"Courier Prime", monospace',
            }} 
          />
        </PieChart>
      </ResponsiveContainer>
    </Box>
  )
}

