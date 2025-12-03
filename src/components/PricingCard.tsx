import { Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Box } from '@mui/material'
import { Info } from '@mui/icons-material'
import { formatCurrency } from '@/services/costCalculator'

const PRICING = [
  {
    model: 'Gemini 2.5 Pro',
    inputPerMillion: 3.5,
    outputPerMillion: 10.5,
  },
  {
    model: 'Gemini 2.5 Flash',
    inputPerMillion: 0.35,
    outputPerMillion: 1.05,
  },
  {
    model: 'Gemini 2.5 Flash Lite',
    inputPerMillion: 0.10,
    outputPerMillion: 0.20,
  },
]

export default function PricingCard() {
  return (
    <Paper sx={{ p: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
        <Info color="primary" sx={{ fontSize: '1rem' }} />
        <Typography variant="subtitle2" sx={{ fontSize: '0.85rem', fontWeight: 600 }}>Model Pricing</Typography>
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block', fontSize: '0.7rem' }}>
        Pricing per million tokens (USD)
      </Typography>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontSize: '0.75rem', fontWeight: 600, py: 0.5 }}><strong>Model</strong></TableCell>
              <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 600, py: 0.5 }}><strong>Input</strong></TableCell>
              <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 600, py: 0.5 }}><strong>Output</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {PRICING.map((model) => (
              <TableRow key={model.model}>
                <TableCell sx={{ fontSize: '0.7rem', py: 0.5 }}>{model.model}</TableCell>
                <TableCell align="right" sx={{ fontSize: '0.7rem', py: 0.5 }}>
                  {formatCurrency(model.inputPerMillion, 'USD')} / 1M
                </TableCell>
                <TableCell align="right" sx={{ fontSize: '0.7rem', py: 0.5 }}>
                  {formatCurrency(model.outputPerMillion, 'USD')} / 1M
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', fontSize: '0.65rem' }}>
        * Exchange rate: 1 USD = ₹85 INR
      </Typography>
    </Paper>
  )
}

