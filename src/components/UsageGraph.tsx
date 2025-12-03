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
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
        <YAxis
          tick={{ fontSize: 11 }}
          tickFormatter={(value) => {
            if (type === 'tokens') {
              return value >= 1000000 ? `${(value / 1000000).toFixed(1)}M` : `${(value / 1000).toFixed(0)}K`
            } else {
              return currency === 'USD' ? `$${(value / 1000).toFixed(0)}K` : `₹${(value / 1000).toFixed(0)}K`
            }
          }}
        />
        <Tooltip
          contentStyle={{ fontSize: '12px', padding: '8px' }}
          formatter={(value: number) => {
            if (type === 'tokens') {
              return `${(value / 1000000).toFixed(2)}M tokens`
            } else {
              return formatCurrency(value, currency)
            }
          }}
        />
        <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
        <Line
          type="monotone"
          dataKey="value"
          stroke="#1976d2"
          strokeWidth={1.5}
          dot={{ r: 3 }}
          name={type === 'tokens' ? 'Tokens' : `Cost (${currency})`}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}



