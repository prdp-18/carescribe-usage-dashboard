import { useEffect, useState, useMemo } from 'react'
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Button,
  Select,
  MenuItem,
  FormControl,
  TextField,
  ToggleButtonGroup,
  ToggleButton,
} from '@mui/material'
import {
  TrendingUp,
  AttachMoney,
  People,
  Memory,
} from '@mui/icons-material'
import { format, subMonths, startOfDay, endOfDay, parseISO } from 'date-fns'
import { useAuth } from '../contexts/AuthContext'
import Navbar from '../components/Navbar'
import StatCard from '../components/StatCard'
import UsageGraph from '../components/UsageGraph'
import DoctorTable from '../components/DoctorTable'
import {
  getDashboardData,
} from '../services/api'
import { OrganizationUsage, DoctorUsage, ModelType } from '../types/BillingTypes'
import { calculateTotalCost, formatCurrency, formatNumber } from '../services/costCalculator'

export default function DashboardPage() {
  const { organizationId, organizationName, userEmail, logout } = useAuth()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filter states
  const [filterType, setFilterType] = useState<'month' | 'dateRange'>('month')
  const [fromMonth, setFromMonth] = useState(format(subMonths(new Date(), 2), 'yyyy-MM'))
  const [toMonth, setToMonth] = useState(format(new Date(), 'yyyy-MM'))
  const [fromDate, setFromDate] = useState(format(startOfDay(subMonths(new Date(), 1)), 'yyyy-MM-dd'))
  const [toDate, setToDate] = useState(format(endOfDay(new Date()), 'yyyy-MM-dd'))
  const [modelFilter, setModelFilter] = useState<ModelType | 'all'>('all')
  const [costCurrency, setCostCurrency] = useState<'USD' | 'INR'>('INR')
  const [chartType, setChartType] = useState<'tokens' | 'cost'>('tokens')

  // Data states
  const [orgMonthlyData, setOrgMonthlyData] = useState<OrganizationUsage[]>([])
  const [orgDailyData, setOrgDailyData] = useState<OrganizationUsage[]>([])
  const [doctorMonthlyData, setDoctorMonthlyData] = useState<DoctorUsage[]>([])
  const [doctorDailyData, setDoctorDailyData] = useState<DoctorUsage[]>([])

  // Debounce data loading to prevent multiple rapid reloads
  useEffect(() => {
    if (!organizationId) return
    
    // Only reload if we have valid date values
    const shouldReload = filterType === 'month' 
      ? (fromMonth && toMonth)
      : (fromDate && toDate)
    
    if (!shouldReload) return
    
    const timer = setTimeout(() => {
      loadData()
    }, 500) // 500ms debounce to allow date picker to complete
    
    return () => clearTimeout(timer)
  }, [organizationId, filterType, fromMonth, toMonth, fromDate, toDate])

  const loadData = async () => {
    if (!organizationId) return

    try {
      setLoading(true)
      setError('')

      // Use consolidated endpoint - single API call for all data
      const dashboardData = await getDashboardData(
        organizationId,
        fromMonth,
        toMonth,
        fromDate,
        toDate
      )

      setOrgMonthlyData(dashboardData.organization_monthly_usage)
      setOrgDailyData(dashboardData.organization_daily_usage)
      setDoctorMonthlyData(dashboardData.doctor_monthly_usage)
      setDoctorDailyData(dashboardData.doctor_daily_usage)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load dashboard data'
      // Check if it's a 500 error or authentication issue
      if (errorMessage.includes('500') || errorMessage.includes('Internal Server Error')) {
        setError(`API Error: The organization ID "${organizationId}" may not exist in production. Please logout and login with a valid organization ID.`)
      } else {
        setError(errorMessage)
      }
    } finally {
      setLoading(false)
    }
  }

  // Filter data by model
  const filteredOrgMonthlyData = useMemo(() => {
    if (modelFilter === 'all') return orgMonthlyData
    return orgMonthlyData.filter((item) => item.model_used === modelFilter)
  }, [orgMonthlyData, modelFilter])

  const filteredOrgDailyData = useMemo(() => {
    if (modelFilter === 'all') return orgDailyData
    return orgDailyData.filter((item) => item.model_used === modelFilter)
  }, [orgDailyData, modelFilter])

  // Filter daily data for charts based on filter selections
  const chartDailyData = useMemo(() => {
    if (filterType === 'month') {
      // For month filter, show all days in the selected month range
      return filteredOrgDailyData.filter((item) => {
        const itemDate = item.date || ''
        // Check if date falls within the month range
        return itemDate >= `${fromMonth}-01` && itemDate <= `${toMonth}-31`
      })
    } else {
      // For date range filter, show all days in the selected date range
      return filteredOrgDailyData.filter((item) => {
        const itemDate = item.date || ''
        return itemDate >= fromDate && itemDate <= toDate
      })
    }
  }, [filteredOrgDailyData, filterType, fromMonth, toMonth, fromDate, toDate])

  // Get date range display for chart
  const chartDateRange = useMemo(() => {
    if (filterType === 'month') {
      return `${format(parseISO(fromMonth + '-01'), 'MMM yyyy')} to ${format(parseISO(toMonth + '-01'), 'MMM yyyy')}`
    } else {
      return `${format(parseISO(fromDate), 'MMM dd, yyyy')} to ${format(parseISO(toDate), 'MMM dd, yyyy')}`
    }
  }, [filterType, fromMonth, toMonth, fromDate, toDate])

  const handleChartTypeChange = (_event: React.MouseEvent<HTMLElement>, newType: 'tokens' | 'cost' | null) => {
    if (newType !== null) {
      setChartType(newType)
    }
  }

  const filteredDoctorData = useMemo(() => {
    const combined = [...doctorMonthlyData, ...doctorDailyData]
    if (modelFilter === 'all') return combined
    return combined.filter((item) => item.model_used === modelFilter)
  }, [doctorMonthlyData, doctorDailyData, modelFilter])

  // Calculate summary statistics - Include both filtered range and current month
  const summary = useMemo(() => {
    const currentMonth = format(new Date(), 'yyyy-MM')
    const today = format(new Date(), 'yyyy-MM-dd')

    // Use the same filtered data that the doctor table uses (respects model filter and date range)
    const dataForSummary = filteredOrgMonthlyData

    // For today summary: use today's data (filtered by model)
    const todayData = filteredOrgDailyData.filter((item) => item.date === today)

    // Calculate totals from the filtered data (matches what's shown in tables)
    const totalTokensMonth = dataForSummary.reduce((sum, item) => sum + item.total_tokens, 0)
    const totalTokensToday = todayData.reduce((sum, item) => sum + item.total_tokens, 0)

    const totalCostMonth = dataForSummary.length > 0 ? calculateTotalCost(dataForSummary) : { usd: 0, inr: 0 }

    // CURRENT MONTH calculations (for organization) - use filtered data
    const currentMonthOrgData = filteredOrgMonthlyData.filter((item) => item.month === currentMonth)
    const currentMonthOrgCost = currentMonthOrgData.length > 0 ? calculateTotalCost(currentMonthOrgData) : { usd: 0, inr: 0 }

    // CURRENT MONTH calculations (for doctors) - use filtered data
    const currentMonthDoctorMonthlyData = doctorMonthlyData.filter((item) => {
      if (modelFilter === 'all') return item.month === currentMonth
      return item.month === currentMonth && item.model_used === modelFilter
    })
    const currentMonthDoctorCost = currentMonthDoctorMonthlyData.length > 0 ? calculateTotalCost(currentMonthDoctorMonthlyData) : { usd: 0, inr: 0 }

    // Find most used model from the filtered data
    const modelCounts = dataForSummary.reduce((acc, item) => {
      acc[item.model_used] = (acc[item.model_used] || 0) + item.total_tokens
      return acc
    }, {} as Record<string, number>)

    const modelEntries = Object.entries(modelCounts)
    const mostUsedModel = modelEntries.length > 0
      ? (modelEntries.reduce((a, b) => (a[1] > b[1] ? a : b))[0] as ModelType)
      : ('gemini-2.5-flash' as ModelType)

    // Calculate total patients from the filtered doctor data (same data as shown in table)
    const totalPatientsProcessed = filteredDoctorData.reduce(
      (sum, item) => sum + item.usage_count,
      0
    )

    return {
      totalTokensMonth,
      totalTokensToday,
      totalCostUSD: totalCostMonth.usd,
      totalCostINR: totalCostMonth.inr,
      currentMonthOrgCostUSD: currentMonthOrgCost.usd,
      currentMonthOrgCostINR: currentMonthOrgCost.inr,
      currentMonthDoctorCostUSD: currentMonthDoctorCost.usd,
      currentMonthDoctorCostINR: currentMonthDoctorCost.inr,
      mostUsedModel,
      totalPatientsProcessed,
    }
  }, [filteredOrgMonthlyData, filteredOrgDailyData, filteredDoctorData, doctorMonthlyData, modelFilter])

  if (loading) {
    return (
      <>
        <Navbar organizationName={organizationName || ''} userEmail={userEmail} onLogout={logout} />
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', pt: '64px' }}>
          <CircularProgress />
        </Box>
      </>
    )
  }

  return (
    <>
      <Navbar organizationName={organizationName || ''} onLogout={logout} />
      <Box sx={{ mx: '20px', my: '20px', pt: '64px', minHeight: '100vh', backgroundColor: '#F8FAFC' }}>
        <Container maxWidth="xl" sx={{ p: '24px' }}>
        {error && (
          <Alert 
            severity="error" 
            sx={{ mb: 2, fontSize: '0.85rem' }} 
            onClose={() => setError('')}
            action={
              <Box>
                <Button onClick={loadData} size="small" sx={{ mr: 1, fontSize: '0.75rem' }}>
                  Retry
                </Button>
                <Button onClick={() => { logout(); window.location.href = '/login'; }} size="small" color="inherit" sx={{ fontSize: '0.75rem' }}>
                  Logout & Re-login
                </Button>
              </Box>
            }
          >
            {error}
            <br />
            <Typography variant="caption" sx={{ mt: 0.5, display: 'block', fontSize: '0.7rem' }}>
              If you're seeing 500 errors, the organization ID "{organizationId}" may not exist in production. 
              Please logout and login with a valid organization ID from your production system.
            </Typography>
          </Alert>
        )}

        {/* Toolbar with Filters and Currency Toggle */}
        <Paper sx={{ p: 1.5, mb: 2, backgroundColor: '#F9FAFB' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', flex: 1 }}>
              <Typography variant="body2" sx={{ fontSize: '1rem', color: '#6B7280', fontWeight: 700 }}>
                Filter by:
              </Typography>
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <Select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as 'month' | 'dateRange')}
                  displayEmpty
                  sx={{ fontSize: '0.8rem', backgroundColor: 'white' }}
                >
                  <MenuItem value="month" sx={{ fontSize: '0.8rem' }}>By Month</MenuItem>
                  <MenuItem value="dateRange" sx={{ fontSize: '0.8rem' }}>By Date Range</MenuItem>
                </Select>
              </FormControl>

              {filterType === 'month' ? (
                <>
                  <TextField
                    size="small"
                    type="month"
                    label="From Month"
                    value={fromMonth}
                    onChange={(e) => {
                      const newValue = e.target.value
                      if (newValue) {
                        setFromMonth(newValue)
                      }
                    }}
                    InputLabelProps={{ shrink: true }}
                    sx={{ 
                      width: 160, 
                      fontSize: '0.8rem', 
                      backgroundColor: 'white',
                      '& .MuiInputBase-input': { 
                        fontSize: '0.8rem',
                        cursor: 'pointer'
                      },
                      '& .MuiInputLabel-root': {
                        fontSize: '0.8rem'
                      },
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
                    }}
                  />
                  <TextField
                    size="small"
                    type="month"
                    label="To Month"
                    value={toMonth}
                    onChange={(e) => {
                      const newValue = e.target.value
                      if (newValue) {
                        setToMonth(newValue)
                      }
                    }}
                    InputLabelProps={{ shrink: true }}
                    sx={{ 
                      width: 160, 
                      fontSize: '0.8rem', 
                      backgroundColor: 'white',
                      '& .MuiInputBase-input': { 
                        fontSize: '0.8rem',
                        cursor: 'pointer'
                      },
                      '& .MuiInputLabel-root': {
                        fontSize: '0.8rem'
                      },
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
                    }}
                  />
                </>
              ) : (
                <>
                  <TextField
                    size="small"
                    type="date"
                    label="From Date"
                    value={fromDate}
                    onChange={(e) => {
                      const newValue = e.target.value
                      if (newValue) {
                        setFromDate(newValue)
                      }
                    }}
                    InputLabelProps={{ shrink: true }}
                    sx={{ 
                      width: 160, 
                      fontSize: '0.8rem', 
                      backgroundColor: 'white',
                      '& .MuiInputBase-input': { 
                        fontSize: '0.8rem',
                        cursor: 'pointer'
                      },
                      '& .MuiInputLabel-root': {
                        fontSize: '0.8rem'
                      },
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
                    }}
                  />
                  <TextField
                    size="small"
                    type="date"
                    label="To Date"
                    value={toDate}
                    onChange={(e) => {
                      const newValue = e.target.value
                      if (newValue) {
                        setToDate(newValue)
                      }
                    }}
                    InputLabelProps={{ shrink: true }}
                    sx={{ 
                      width: 160, 
                      fontSize: '0.8rem', 
                      backgroundColor: 'white',
                      '& .MuiInputBase-input': { 
                        fontSize: '0.8rem',
                        cursor: 'pointer'
                      },
                      '& .MuiInputLabel-root': {
                        fontSize: '0.8rem'
                      },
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
                    }}
                  />
                </>
              )}

              <FormControl size="small" sx={{ minWidth: 140 }}>
                <Select
                  value={modelFilter}
                  onChange={(e) => setModelFilter(e.target.value as ModelType | 'all')}
                  displayEmpty
                  sx={{ fontSize: '0.8rem', backgroundColor: 'white' }}
                >
                  <MenuItem value="all" sx={{ fontSize: '0.8rem' }}>All Models</MenuItem>
                  <MenuItem value="gemini-2.5-pro" sx={{ fontSize: '0.8rem' }}>Pro</MenuItem>
                  <MenuItem value="gemini-2.5-flash" sx={{ fontSize: '0.8rem' }}>Flash</MenuItem>
                  <MenuItem value="gemini-2.5-flash-lite" sx={{ fontSize: '0.8rem' }}>Flash Lite</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2" sx={{ fontSize: '0.8rem', color: '#6B7280' }}>
                Currency:
              </Typography>
              <ToggleButtonGroup
                value={costCurrency}
                exclusive
                onChange={(_event, newCurrency) => {
                  if (newCurrency !== null) setCostCurrency(newCurrency)
                }}
                size="small"
                sx={{
                  height: '32px',
                  '& .MuiToggleButton-root': {
                    px: 1.5,
                    py: 0.5,
                    fontSize: '0.75rem',
                    border: '1px solid rgba(0, 0, 0, 0.12)',
                    backgroundColor: 'white',
                    '&.Mui-selected': {
                      backgroundColor: '#1976d2',
                      color: 'white',
                      '&:hover': {
                        backgroundColor: '#1565c0',
                      },
                    },
                  },
                }}
              >
                <ToggleButton value="USD" aria-label="USD">
                  USD
                </ToggleButton>
                <ToggleButton value="INR" aria-label="INR">
                  INR
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>
          </Box>
        </Paper>

        {/* Summary Cards - 4 Column Grid */}
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Tokens"
              subtitle={filterType === 'month' ? `${fromMonth} to ${toMonth}` : 'Selected Range'}
              value={formatNumber(summary.totalTokensMonth)}
              icon={<Memory />}
              color="primary"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Cost"
              subtitle={filterType === 'month' ? `${fromMonth} to ${toMonth}` : 'Selected Range'}
              value={costCurrency === 'USD' ? formatCurrency(summary.totalCostUSD, 'USD') : formatCurrency(summary.totalCostINR, 'INR')}
              icon={<AttachMoney />}
              color="info"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Current Month Org Cost"
              subtitle={format(new Date(), 'MMM yyyy')}
              value={costCurrency === 'USD' ? formatCurrency(summary.currentMonthOrgCostUSD, 'USD') : formatCurrency(summary.currentMonthOrgCostINR, 'INR')}
              icon={<AttachMoney />}
              color="success"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Tokens (Today)"
              value={formatNumber(summary.totalTokensToday)}
              icon={<TrendingUp />}
              color="success"
            />
          </Grid>
        </Grid>

        {/* Secondary Row */}
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Most Used Model"
              value={summary.mostUsedModel.replace('gemini-2.5-', '').replace('-', ' ').toUpperCase()}
              icon={<Memory />}
              color="secondary"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Patients Processed"
              value={formatNumber(summary.totalPatientsProcessed)}
              icon={<People />}
              color="error"
            />
          </Grid>
        </Grid>

        {/* Charts */}
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12}>
            <Paper sx={{ p: 2, boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', backgroundColor: '#FFFFFF' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1.5 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, color: '#111827', mb: 0.5 }}>
                    Daily Usage
                  </Typography>
                  <Typography variant="caption" sx={{ fontSize: '0.75rem', color: '#6B7280' }}>
                    {chartDateRange}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                  <ToggleButtonGroup
                    value={chartType}
                    exclusive
                    onChange={handleChartTypeChange}
                    size="small"
                    sx={{
                      height: '32px',
                      '& .MuiToggleButton-root': {
                        px: 1.5,
                        py: 0.5,
                        fontSize: '0.75rem',
                        border: '1px solid rgba(0, 0, 0, 0.12)',
                        backgroundColor: 'white',
                        '&.Mui-selected': {
                          backgroundColor: '#1976d2',
                          color: 'white',
                          '&:hover': {
                            backgroundColor: '#1565c0',
                          },
                        },
                      },
                    }}
                  >
                    <ToggleButton value="tokens" aria-label="tokens">
                      Tokens
                    </ToggleButton>
                    <ToggleButton value="cost" aria-label="cost">
                      Cost
                    </ToggleButton>
                  </ToggleButtonGroup>
                </Box>
              </Box>
              {chartType === 'tokens' ? (
                <UsageGraph data={chartDailyData} type="tokens" />
              ) : (
                <UsageGraph data={chartDailyData} type="cost" currency={costCurrency} />
              )}
            </Paper>
          </Grid>
        </Grid>

        {/* Doctor Usage Table */}
        <Paper sx={{ p: 3, backgroundColor: '#FFFFFF' }}>
          <DoctorTable 
            monthlyData={doctorMonthlyData.filter((item) => {
              if (modelFilter === 'all') return true
              return item.model_used === modelFilter
            })} 
            dailyData={doctorDailyData.filter((item) => {
              if (modelFilter === 'all') return true
              return item.model_used === modelFilter
            })} 
          />
        </Paper>
        </Container>
      </Box>
    </>
  )
}

