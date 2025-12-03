import { useState, useMemo } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  TablePagination,
  Chip,
  Box,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Alert,
} from '@mui/material'
import { ChevronLeft, ChevronRight, Info } from '@mui/icons-material'
import { DoctorUsage } from '@/types/BillingTypes'
import { calculateCost, formatCurrency, formatNumber } from '@/services/costCalculator'
import { format, parseISO, subDays, addDays } from 'date-fns'
import { getDoctorName } from '@/data/doctors'

interface DoctorTableProps {
  monthlyData: DoctorUsage[]
  dailyData: DoctorUsage[]
}

export default function DoctorTable({ monthlyData, dailyData }: DoctorTableProps) {
  const [viewType, setViewType] = useState<'monthly' | 'daily'>('monthly')
  const currentMonth = format(new Date(), 'yyyy-MM')
  const today = format(new Date(), 'yyyy-MM-dd')
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonth)
  const [selectedDate, setSelectedDate] = useState<string>(today)
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  // Get available months from monthly data
  const availableMonths = useMemo(() => {
    const months = new Set<string>()
    monthlyData.forEach((item) => {
      if (item.month) {
        months.add(item.month)
      }
    })
    return Array.from(months).sort().reverse() // Most recent first
  }, [monthlyData])

  // Get available dates from daily data
  const availableDates = useMemo(() => {
    const dates = new Set<string>()
    dailyData.forEach((item) => {
      if (item.date) {
        dates.add(item.date)
      }
    })
    return Array.from(dates).sort().reverse() // Most recent first
  }, [dailyData])

  // Get data based on view type
  const data = useMemo(() => {
    if (viewType === 'daily') {
      return dailyData.filter((item) => item.date === selectedDate)
    }
    // For monthly view, always filter by selected month
    return monthlyData.filter((item) => item.month === selectedMonth)
  }, [viewType, monthlyData, dailyData, selectedMonth, selectedDate])

  // Aggregate data by doctor and month (for monthly view) or just doctor (for daily view)
  const aggregatedData = useMemo(() => {
    if (viewType === 'daily') {
      // For daily view, aggregate by doctor only
      const doctorMap = new Map<string, {
        doctor_id: string
        doctor_name: string
        month?: string
        total_tokens: number
        input_tokens: number
        output_tokens: number
        usage_count: number
        models: Set<string>
        cost_usd: number
        cost_inr: number
      }>()

      data.forEach((item) => {
        const key = item.doctor_id
        if (!doctorMap.has(key)) {
          // Fallback: if doctor_name is empty, look it up from doctor data
          const doctorName = item.doctor_name || getDoctorName(item.doctor_id) || `Doctor ${item.doctor_id}`
          doctorMap.set(key, {
            doctor_id: item.doctor_id,
            doctor_name: doctorName,
            total_tokens: 0,
            input_tokens: 0,
            output_tokens: 0,
            usage_count: 0,
            models: new Set(),
            cost_usd: 0,
            cost_inr: 0,
          })
        }

        const doctor = doctorMap.get(key)!
        doctor.total_tokens += item.total_tokens
        doctor.input_tokens += item.input_tokens
        doctor.output_tokens += item.output_tokens
        doctor.usage_count += item.usage_count
        doctor.models.add(item.model_used)

        const cost = calculateCost(item.model_used, item.input_tokens, item.output_tokens)
        doctor.cost_usd += cost.usd
        doctor.cost_inr += cost.inr
      })

      return Array.from(doctorMap.values())
    } else {
      // For monthly view, aggregate by doctor AND month
      const doctorMonthMap = new Map<string, {
        doctor_id: string
        doctor_name: string
        month: string
        total_tokens: number
        input_tokens: number
        output_tokens: number
        usage_count: number
        models: Set<string>
        cost_usd: number
        cost_inr: number
      }>()

      data.forEach((item) => {
        if (!item.month) return
        const key = `${item.doctor_id}-${item.month}`
        if (!doctorMonthMap.has(key)) {
          // Fallback: if doctor_name is empty, look it up from doctor data
          const doctorName = item.doctor_name || getDoctorName(item.doctor_id) || `Doctor ${item.doctor_id}`
          doctorMonthMap.set(key, {
            doctor_id: item.doctor_id,
            doctor_name: doctorName,
            month: item.month,
            total_tokens: 0,
            input_tokens: 0,
            output_tokens: 0,
            usage_count: 0,
            models: new Set(),
            cost_usd: 0,
            cost_inr: 0,
          })
        }

        const doctor = doctorMonthMap.get(key)!
        doctor.total_tokens += item.total_tokens
        doctor.input_tokens += item.input_tokens
        doctor.output_tokens += item.output_tokens
        doctor.usage_count += item.usage_count
        doctor.models.add(item.model_used)

        const cost = calculateCost(item.model_used, item.input_tokens, item.output_tokens)
        doctor.cost_usd += cost.usd
        doctor.cost_inr += cost.inr
      })

      return Array.from(doctorMonthMap.values()).sort((a, b) => {
        // Sort by month (newest first), then by doctor name
        if (a.month !== b.month) {
          return b.month.localeCompare(a.month)
        }
        return a.doctor_name.localeCompare(b.doctor_name)
      })
    }
  }, [data, viewType])

  // Validation: Compare monthly totals with sum of daily data for the same month
  const monthlyValidations = useMemo(() => {
    if (viewType !== 'monthly' || !selectedMonth) return []

    // Get all monthly aggregated data for selected month
    const monthlyAggregatedList = aggregatedData.filter(
      (d) => d.month === selectedMonth
    )

    if (monthlyAggregatedList.length === 0) return []

    // Sum up daily data for the same month
    const monthStart = parseISO(selectedMonth + '-01')
    const monthEnd = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0)
    const monthStartStr = format(monthStart, 'yyyy-MM-dd')
    const monthEndStr = format(monthEnd, 'yyyy-MM-dd')

    const validations: Array<{
      doctor_id: string
      doctor_name: string
      monthly_cost: number
      daily_sum_cost: number
      difference: number
      percent_diff: number
      daily_days_count: number
      expected_days: number
    }> = []

    monthlyAggregatedList.forEach((monthlyAggregated) => {
      const dailyDataForMonth = dailyData.filter((item) => {
        if (!item.date) return false
        return item.date >= monthStartStr && item.date <= monthEndStr && item.doctor_id === monthlyAggregated.doctor_id
      })

      const dailySum = dailyDataForMonth.reduce(
        (sum, item) => {
          const cost = calculateCost(item.model_used, item.input_tokens, item.output_tokens)
          return {
            tokens: sum.tokens + item.total_tokens,
            cost_usd: sum.cost_usd + cost.usd,
            cost_inr: sum.cost_inr + cost.inr,
          }
        },
        { tokens: 0, cost_usd: 0, cost_inr: 0 }
      )

      // Check for discrepancy (allow 1% tolerance for rounding)
      const tolerance = 0.01
      const costDiff = Math.abs(monthlyAggregated.cost_inr - dailySum.cost_inr)
      const costPercentDiff = monthlyAggregated.cost_inr > 0 
        ? (costDiff / monthlyAggregated.cost_inr) 
        : 0

      if (costPercentDiff > tolerance) {
        validations.push({
          doctor_id: monthlyAggregated.doctor_id,
          doctor_name: monthlyAggregated.doctor_name,
          monthly_cost: monthlyAggregated.cost_inr,
          daily_sum_cost: dailySum.cost_inr,
          difference: costDiff,
          percent_diff: costPercentDiff * 100,
          daily_days_count: new Set(dailyDataForMonth.map(d => d.date)).size,
          expected_days: monthEnd.getDate(),
        })
      }
    })

    return validations
  }, [viewType, selectedMonth, aggregatedData, dailyData])

  // Filter and paginate
  const filteredData = useMemo(() => {
    return aggregatedData.filter((doctor) =>
      doctor.doctor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.doctor_id.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [aggregatedData, searchTerm])

  const paginatedData = useMemo(() => {
    const start = page * rowsPerPage
    return filteredData.slice(start, start + rowsPerPage)
  }, [filteredData, page, rowsPerPage])

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const handleViewTypeChange = (_event: React.MouseEvent<HTMLElement>, newView: 'monthly' | 'daily' | null) => {
    if (newView !== null) {
      setViewType(newView)
      setPage(0)
      if (newView === 'monthly') {
        setSelectedMonth(currentMonth)
      } else if (newView === 'daily') {
        setSelectedDate(today)
      }
    }
  }

  const handlePreviousDay = () => {
    const currentDate = parseISO(selectedDate)
    const previousDate = subDays(currentDate, 1)
    setSelectedDate(format(previousDate, 'yyyy-MM-dd'))
    setPage(0)
  }

  const handleNextDay = () => {
    const currentDate = parseISO(selectedDate)
    const nextDate = addDays(currentDate, 1)
    const nextDateStr = format(nextDate, 'yyyy-MM-dd')
    // Don't allow going beyond today
    if (nextDateStr <= today) {
      setSelectedDate(nextDateStr)
      setPage(0)
    }
  }

  return (
    <Box>
      {/* Consolidated Header: [Title] [Monthly/Daily Tabs] [Spacer] [Date Filter] [Search] */}
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        mb: 2,
        gap: 2,
        flexWrap: 'nowrap'
      }}>
        {/* Title */}
        <Typography variant="h6" className="handwriting" sx={{ fontSize: '1rem', fontWeight: 600, color: '#111827', flexShrink: 0 }}>
          Doctor Usage
        </Typography>
        
        {/* Monthly/Daily Tabs */}
        <ToggleButtonGroup
          value={viewType}
          exclusive
          onChange={handleViewTypeChange}
          aria-label="view type"
          size="small"
          sx={{
            flexShrink: 0,
            '& .MuiToggleButton-root': {
              fontSize: '0.75rem',
              py: 0.5,
              px: 1.5,
            },
          }}
        >
          <ToggleButton value="monthly" aria-label="monthly view">
            Monthly
          </ToggleButton>
          <ToggleButton value="daily" aria-label="daily view">
            Daily
          </ToggleButton>
        </ToggleButtonGroup>

        {/* Spacer */}
        <Box sx={{ flex: 1 }} />

        {/* Date Filter (Fixed Width) */}
        {viewType === 'monthly' && (
          <FormControl 
            size="small" 
            sx={{ 
              width: 256, 
              flexShrink: 0,
              '& .MuiOutlinedInput-root': {
                backgroundColor: 'white',
                '& fieldset': {
                  borderColor: '#D1D5DB',
                },
                '&:hover fieldset': {
                  borderColor: '#9CA3AF',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#1976d2',
                  borderWidth: '1px',
                },
              },
            }}
          >
            <InputLabel sx={{ fontSize: '0.8rem' }}>Filter by Month</InputLabel>
            <Select
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(e.target.value)
                setPage(0)
              }}
              label="Filter by Month"
              sx={{ fontSize: '0.8rem' }}
            >
              {availableMonths.map((month) => (
                <MenuItem key={month} value={month} sx={{ fontSize: '0.8rem' }}>
                  {format(parseISO(month + '-01'), 'MMM yyyy')} {month === currentMonth ? '(Current)' : ''}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        {viewType === 'daily' && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
            <IconButton 
              onClick={handlePreviousDay}
              aria-label="previous day"
              size="small"
              sx={{ 
                p: 0.5,
                color: '#6B7280',
                '&:hover': {
                  backgroundColor: '#F3F4F6',
                },
              }}
            >
              <ChevronLeft fontSize="small" />
            </IconButton>
            <FormControl 
              size="small" 
              sx={{ 
                width: 256,
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'white',
                  '& fieldset': {
                    borderColor: '#D1D5DB',
                  },
                  '&:hover fieldset': {
                    borderColor: '#9CA3AF',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#1976d2',
                    borderWidth: '1px',
                  },
                },
              }}
            >
              <InputLabel sx={{ fontSize: '0.8rem' }}>Select Date</InputLabel>
              <Select
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value)
                  setPage(0)
                }}
                label="Select Date"
                sx={{ fontSize: '0.8rem' }}
              >
                {availableDates.map((date) => (
                  <MenuItem key={date} value={date} sx={{ fontSize: '0.8rem' }}>
                    {format(parseISO(date), 'EEEE, MMM dd, yyyy')} {date === today ? '(Today)' : ''}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <IconButton 
              onClick={handleNextDay}
              aria-label="next day"
              size="small"
              disabled={selectedDate >= today}
              sx={{ 
                p: 0.5,
                color: '#6B7280',
                '&:hover': {
                  backgroundColor: '#F3F4F6',
                },
                '&.Mui-disabled': {
                  color: '#D1D5DB',
                },
              }}
            >
              <ChevronRight fontSize="small" />
            </IconButton>
          </Box>
        )}
        
        {/* Search */}
        <TextField
          label="Search by doctor name or ID"
          variant="outlined"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value)
            setPage(0)
          }}
          size="small"
          sx={{ 
            width: 240,
            flexShrink: 0,
            backgroundColor: 'white',
            '& .MuiOutlinedInput-root': {
              '& fieldset': {
                borderColor: '#D1D5DB',
              },
              '&:hover fieldset': {
                borderColor: '#9CA3AF',
              },
              '&.Mui-focused fieldset': {
                borderColor: '#1976d2',
                borderWidth: '1px',
              },
            },
            '& .MuiInputBase-input': {
              fontSize: '0.8rem'
            },
            '& .MuiInputLabel-root': {
              fontSize: '0.8rem'
            }
          }}
        />
      </Box>

      {/* Info Text */}
      {viewType === 'daily' && (
        <Typography variant="caption" color="text.secondary" sx={{ mb: 1.5, display: 'block', fontSize: '0.75rem' }}>
          Showing usage for {format(parseISO(selectedDate), 'EEEE, MMM dd, yyyy')} {selectedDate === today ? '(Today)' : ''}
        </Typography>
      )}
      {viewType === 'monthly' && (
        <>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 1.5, display: 'block', fontSize: '0.75rem' }}>
            Showing usage for {format(parseISO(selectedMonth + '-01'), 'MMMM yyyy')} {selectedMonth === currentMonth ? '(Current Month)' : ''}
          </Typography>
          {monthlyValidations.length > 0 && (
            <Box sx={{ mb: 1.5 }}>
              {monthlyValidations.map((validation, idx) => (
                <Alert 
                  key={`${validation.doctor_id}-${idx}`}
                  severity="warning" 
                  icon={<Info />}
                  sx={{ mb: 1, fontSize: '0.75rem', '& .MuiAlert-message': { fontSize: '0.75rem' } }}
                >
                  <Typography variant="caption" sx={{ fontSize: '0.75rem', fontWeight: 600, display: 'block', mb: 0.5 }}>
                    Data Discrepancy Detected for {validation.doctor_name} (ID: {validation.doctor_id})
                  </Typography>
                  <Typography variant="caption" sx={{ fontSize: '0.7rem', display: 'block' }}>
                    Monthly total: {formatCurrency(validation.monthly_cost, 'INR')} | 
                    Sum of daily data: {formatCurrency(validation.daily_sum_cost, 'INR')} | 
                    Difference: {formatCurrency(validation.difference, 'INR')} ({validation.percent_diff.toFixed(2)}%)
                  </Typography>
                  <Typography variant="caption" sx={{ fontSize: '0.7rem', display: 'block', mt: 0.5, color: 'text.secondary' }}>
                    Daily data available for {validation.daily_days_count} out of {validation.expected_days} days in this month.
                    {validation.daily_days_count < validation.expected_days && 
                      ' This may explain the discrepancy if some days are missing from the daily endpoint.'}
                  </Typography>
                </Alert>
              ))}
            </Box>
          )}
        </>
      )}

      {/* Fixed-Height Table with Overflow */}
      <TableContainer 
        component={Paper} 
        sx={{ 
          height: 500,
          overflowY: 'auto',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          border: '1px solid #E5E7EB',
          borderRadius: '8px',
          backgroundColor: '#FFFFFF',
        }}
      >
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ 
                fontSize: '0.8rem', 
                fontWeight: 600, 
                py: 1,
                backgroundColor: '#F9FAFB',
                borderBottom: '2px solid #E5E7EB',
              }}>
                Doctor ID
              </TableCell>
              <TableCell sx={{ 
                fontSize: '0.8rem', 
                fontWeight: 600, 
                py: 1,
                backgroundColor: '#F9FAFB',
                borderBottom: '2px solid #E5E7EB',
              }}>
                Doctor Name
              </TableCell>
              {viewType === 'monthly' && (
                <TableCell sx={{ 
                  fontSize: '0.8rem', 
                  fontWeight: 600, 
                  py: 1,
                  backgroundColor: '#F9FAFB',
                  borderBottom: '2px solid #E5E7EB',
                  fontFamily: '"Courier Prime", monospace',
                }}>
                  Month
                </TableCell>
              )}
              <TableCell sx={{ 
                fontSize: '0.8rem', 
                fontWeight: 600, 
                py: 1,
                backgroundColor: '#F9FAFB',
                borderBottom: '2px solid #E5E7EB',
                fontFamily: '"Courier Prime", monospace',
              }} align="right">
                Tokens Used
              </TableCell>
              <TableCell sx={{ 
                fontSize: '0.8rem', 
                fontWeight: 600, 
                py: 1,
                backgroundColor: '#F9FAFB',
                borderBottom: '2px solid #E5E7EB',
                fontFamily: '"Courier Prime", monospace',
              }} align="right">
                Cost (USD)
              </TableCell>
              <TableCell sx={{ 
                fontSize: '0.8rem', 
                fontWeight: 600, 
                py: 1,
                backgroundColor: '#F9FAFB',
                borderBottom: '2px solid #E5E7EB',
                fontFamily: '"Courier Prime", monospace',
              }} align="right">
                Cost (INR)
              </TableCell>
              <TableCell sx={{ 
                fontSize: '0.8rem', 
                fontWeight: 600, 
                py: 1,
                backgroundColor: '#F9FAFB',
                borderBottom: '2px solid #E5E7EB',
                fontFamily: '"Courier Prime", monospace',
              }} align="right">
                Patients
              </TableCell>
              <TableCell sx={{ 
                fontSize: '0.8rem', 
                fontWeight: 600, 
                py: 1,
                backgroundColor: '#F9FAFB',
                borderBottom: '2px solid #E5E7EB',
                fontFamily: '"Courier Prime", monospace',
              }}>
                Models
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedData.length === 0 ? (
              <TableRow>
                <TableCell 
                  colSpan={viewType === 'monthly' ? 8 : 7} 
                  sx={{ 
                    textAlign: 'center', 
                    py: 20,
                    height: 500,
                    color: '#9CA3AF',
                    fontSize: '0.85rem',
                    border: 'none',
                  }}
                >
                  No data available
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((doctor, index) => {
                const rowKey = viewType === 'monthly' && doctor.month 
                  ? `${doctor.doctor_id}-${doctor.month}` 
                  : doctor.doctor_id
                
                return (
                  <TableRow 
                    key={rowKey} 
                    sx={{
                      '&:hover': {
                        backgroundColor: '#F9FAFB',
                      },
                      backgroundColor: index % 2 === 0 ? 'white' : '#FAFBFC',
                      borderBottom: '1px solid #F3F4F6',
                      '&:last-child td': {
                        borderBottom: 'none',
                      },
                    }}
                  >
                    <TableCell sx={{ 
                      fontFamily: '"Courier Prime", monospace', 
                      fontSize: '0.75rem', 
                      py: 1.5,
                      border: 'none',
                    }}>
                      {doctor.doctor_id}
                    </TableCell>
                    <TableCell sx={{ 
                      fontSize: '0.8rem', 
                      py: 1.5,
                      fontWeight: 500,
                      border: 'none',
                      fontFamily: '"Courier Prime", monospace',
                    }}>
                      {doctor.doctor_name || getDoctorName(doctor.doctor_id) || `Doctor ${doctor.doctor_id}`}
                    </TableCell>
                    {viewType === 'monthly' && doctor.month && (
                      <TableCell sx={{ 
                        fontSize: '0.8rem', 
                        py: 1.5,
                        border: 'none',
                        fontFamily: '"Courier Prime", monospace',
                      }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <span>{format(parseISO(doctor.month + '-01'), 'MMM yyyy')}</span>
                          {doctor.month === currentMonth && (
                            <Chip 
                              label="Current" 
                              size="small" 
                              color="primary" 
                              sx={{ height: 20, fontSize: '0.65rem', py: 0, fontFamily: '"Courier Prime", monospace' }}
                            />
                          )}
                        </Box>
                      </TableCell>
                    )}
                    <TableCell sx={{ 
                      fontSize: '0.8rem', 
                      py: 1.5,
                      border: 'none',
                      fontFamily: '"Courier Prime", monospace',
                    }} align="right">
                      {formatNumber(doctor.total_tokens)}
                    </TableCell>
                    <TableCell sx={{ 
                      fontSize: '0.8rem', 
                      py: 1.5,
                      border: 'none',
                      fontFamily: '"Courier Prime", monospace',
                    }} align="right">
                      {formatCurrency(doctor.cost_usd, 'USD')}
                    </TableCell>
                    <TableCell sx={{ 
                      fontSize: '0.8rem', 
                      py: 1.5,
                      border: 'none',
                      fontFamily: '"Courier Prime", monospace',
                    }} align="right">
                      {formatCurrency(doctor.cost_inr, 'INR')}
                    </TableCell>
                    <TableCell sx={{ 
                      fontSize: '0.8rem', 
                      py: 1.5,
                      border: 'none',
                      fontFamily: '"Courier Prime", monospace',
                    }} align="right">
                      {formatNumber(doctor.usage_count)}
                    </TableCell>
                    <TableCell sx={{ 
                      fontSize: '0.8rem', 
                      py: 1.5,
                      border: 'none',
                    }}>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {Array.from(doctor.models).map((model) => {
                          const isPro = model.includes('pro')
                          return (
                            <Chip
                              key={model}
                              label={model.replace('gemini-2.5-', '').replace('-', ' ').toUpperCase()}
                              size="small"
                              color="primary"
                              variant="outlined"
                              className={isPro ? 'stamp' : ''}
                              sx={{ 
                                height: 22, 
                                fontSize: '0.7rem',
                                fontFamily: isPro ? '"Black Ops One", cursive' : '"Courier Prime", monospace',
                                ...(isPro && {
                                  transform: 'rotate(-2deg)',
                                  opacity: 0.9,
                                }),
                              }}
                            />
                          )
                        })}
                      </Box>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={filteredData.length}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[5, 10, 25, 50]}
        sx={{ 
          '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows, & .MuiTablePagination-select': {
            fontSize: '0.75rem'
          }
        }}
      />
    </Box>
  )
}

