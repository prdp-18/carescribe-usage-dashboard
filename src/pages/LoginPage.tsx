import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  InputAdornment,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material'
import { Visibility, VisibilityOff, Badge, VpnKey, Settings } from '@mui/icons-material'
import { useAuth } from '../contexts/AuthContext'
import { authenticateUser } from '../services/api'
import { getEnvironments, getSelectedEnvironment, setSelectedEnvironment } from '../services/environmentService'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedEnv, setSelectedEnv] = useState(getSelectedEnvironment().id)
  const navigate = useNavigate()
  const { login } = useAuth()
  const environments = getEnvironments()

  const handleEnvironmentChange = (envId: string) => {
    setSelectedEnv(envId)
    setSelectedEnvironment(envId)
    // Clear any previous errors when switching environments
    setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const org = await authenticateUser(email, password)
      if (org) {
        login(org.id, org.name, email)
        navigate('/dashboard')
      } else {
        setError('Invalid email or password')
      }
    } catch (err) {
      if (err instanceof Error) {
        setError(`Authentication failed: ${err.message}`)
      } else {
        setError('Failed to authenticate. Please check your email and password.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: '#F7E5BB',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: { xs: 1, sm: 2 },
        position: 'relative',
      }}
    >
      {/* Clipboard Container */}
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          maxWidth: { xs: '100%', sm: '500px' },
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Metal Clip */}
        <Box
          sx={{
            width: { xs: '60px', sm: '80px' },
            height: { xs: '22px', sm: '30px' },
            background: 'linear-gradient(180deg, #4a4a4a 0%, #2a2a2a 50%, #1a1a1a 100%)',
            borderRadius: '0 0 15px 15px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
            zIndex: 2,
            position: 'relative',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: '-5px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: { xs: '45px', sm: '60px' },
              height: { xs: '6px', sm: '8px' },
              background: 'linear-gradient(180deg, #5a5a5a 0%, #3a3a3a 100%)',
              borderRadius: '4px',
            },
          }}
        />

        {/* Paper Form */}
        <Paper
          elevation={0}
          sx={{
            width: '100%',
            backgroundColor: '#fdfbf7',
            padding: { xs: 2, sm: 3, md: 4 },
            position: 'relative',
            transform: { xs: 'rotate(0deg)', sm: 'rotate(-1deg)' },
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(0, 0, 0, 0.1)',
            backgroundImage: `
              linear-gradient(rgba(0, 0, 0, 0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0, 0, 0, 0.03) 1px, transparent 1px)
            `,
            backgroundSize: '20px 20px',
            mt: { xs: '-2px', sm: '-5px' },
            zIndex: 1,
          }}
        >
          {/* CONFIDENTIAL Stamp */}
          <Typography
            sx={{
              position: 'absolute',
              top: { xs: 10, sm: 20 },
              right: { xs: 10, sm: 20 },
              fontFamily: '"Black Ops One", cursive',
              fontSize: { xs: '0.5rem', sm: '0.7rem' },
              color: '#d32f2f',
              opacity: { xs: 0.3, sm: 0.4 },
              transform: 'rotate(12deg)',
              letterSpacing: { xs: '1px', sm: '2px' },
              fontWeight: 'bold',
              display: { xs: 'none', sm: 'block' }, // Hide on very small screens
            }}
          >
            CONFIDENTIAL
          </Typography>

          {/* Environment Selector */}
          <Box sx={{ mb: { xs: 2, sm: 3 } }}>
            <FormControl fullWidth size="small">
              <InputLabel id="environment-select-label" sx={{ fontSize: { xs: '0.8rem', sm: '0.85rem' } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Settings sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }} />
                  Environment
                </Box>
              </InputLabel>
              <Select
                labelId="environment-select-label"
                value={selectedEnv}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Settings sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }} />
                    Environment
                  </Box>
                }
                onChange={(e) => handleEnvironmentChange(e.target.value)}
                sx={{
                  fontSize: { xs: '0.8rem', sm: '0.85rem' },
                  fontFamily: '"Courier Prime", monospace',
                  '& .MuiSelect-select': {
                    display: 'flex',
                    alignItems: 'center',
                  },
                }}
              >
                {environments.map((env) => (
                  <MenuItem key={env.id} value={env.id} sx={{ fontSize: { xs: '0.8rem', sm: '0.85rem' }, fontFamily: '"Courier Prime", monospace' }}>
                    {env.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Title */}
          <Typography
            variant="h4"
            component="h1"
            sx={{
              fontFamily: '"Patrick Hand", cursive',
              textAlign: 'center',
              mb: { xs: 3, sm: 4 },
              color: '#1a1a1a',
              fontSize: { xs: '1.8rem', sm: '2rem', md: '2.2rem' },
              letterSpacing: '1px',
            }}
          >
            Sign In
          </Typography>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <Box sx={{ mb: { xs: 2, sm: 3 } }}>
              <TextField
                fullWidth
                label="Email Address"
                type="email"
                variant="standard"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="user@example.com"
                sx={{
                  '& .MuiInput-underline:before': {
                    borderBottom: 'none',
                  },
                  '& .MuiInput-underline:after': {
                    borderBottom: 'none',
                  },
                  '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                    borderBottom: 'none',
                  },
                  '& .MuiInputBase-root': {
                    borderBottom: '2px dashed #8b8b8b',
                    fontFamily: '"Courier Prime", monospace',
                    paddingBottom: '8px',
                  },
                  '& .MuiInputBase-input': {
                    fontFamily: '"Courier Prime", monospace',
                    fontSize: { xs: '0.9rem', sm: '1rem' },
                  },
                  '& .MuiInputLabel-root': {
                    fontFamily: '"Courier Prime", monospace',
                    fontSize: { xs: '0.85rem', sm: '0.9rem' },
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start" sx={{ mr: { xs: 0.5, sm: 1 } }}>
                      <Badge sx={{ color: '#555', fontSize: { xs: '1rem', sm: '1.2rem' } }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>

            <Box sx={{ mb: { xs: 2, sm: 3 } }}>
              <TextField
                fullWidth
                label="Password"
                type={showPassword ? 'text' : 'password'}
                variant="standard"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                sx={{
                  '& .MuiInput-underline:before': {
                    borderBottom: 'none',
                  },
                  '& .MuiInput-underline:after': {
                    borderBottom: 'none',
                  },
                  '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                    borderBottom: 'none',
                  },
                  '& .MuiInputBase-root': {
                    borderBottom: '2px dashed #8b8b8b',
                    fontFamily: '"Courier Prime", monospace',
                    paddingBottom: '8px',
                  },
                  '& .MuiInputBase-input': {
                    fontFamily: '"Courier Prime", monospace',
                    fontSize: { xs: '0.9rem', sm: '1rem' },
                  },
                  '& .MuiInputLabel-root': {
                    fontFamily: '"Courier Prime", monospace',
                    fontSize: { xs: '0.85rem', sm: '0.9rem' },
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start" sx={{ mr: { xs: 0.5, sm: 1 } }}>
                      <VpnKey sx={{ color: '#555', fontSize: { xs: '1rem', sm: '1.2rem' } }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        size="small"
                        sx={{ color: '#555' }}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Box>

            {error && (
              <Alert severity="error" sx={{ mt: 2, mb: 2, fontFamily: '"Courier Prime", monospace', fontSize: { xs: '0.85rem', sm: '0.9rem' } }}>
                {error}
              </Alert>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                mt: { xs: 2, sm: 3 },
                mb: { xs: 1.5, sm: 2 },
                py: { xs: 1.2, sm: 1.5 },
                fontFamily: '"Courier Prime", monospace',
                fontSize: { xs: '0.95rem', sm: '1rem', md: '1.1rem' },
                fontWeight: 'bold',
                backgroundColor: '#1976d2',
                boxShadow: '0 4px 0 #1a252f',
                borderRadius: '4px',
                textTransform: 'none',
                '&:active': {
                  boxShadow: '0 2px 0 #1a252f',
                  transform: 'translateY(2px)',
                },
                '&:hover': {
                  backgroundColor: '#1565c0',
                  boxShadow: '0 4px 0 #1a252f',
                },
                '&:disabled': {
                  backgroundColor: '#90caf9',
                  boxShadow: '0 2px 0 #1a252f',
                },
              }}
            >
              {loading ? 'Signing in...' : 'Submit'}
            </Button>
          </form>

          <Box sx={{ textAlign: 'center', mt: { xs: 1.5, sm: 2 } }}>
            <Typography
              variant="body2"
              sx={{
                fontFamily: '"Courier Prime", monospace',
                color: '#666',
                fontSize: { xs: '0.75rem', sm: '0.85rem' },
              }}
            >
              Don't have an account?{' '}
              <Link to="/register" style={{ textDecoration: 'none', color: '#1976d2', fontWeight: 'bold' }}>
                Create Account
              </Link>
            </Typography>
          </Box>
        </Paper>

        {/* Yellow Sticky Note */}
        <Box
          sx={{
            position: 'absolute',
            top: { xs: '55%', sm: '60%' },
            right: { xs: '-5px', sm: '-40px' },
            width: { xs: '90px', sm: '120px' },
            height: { xs: '70px', sm: '100px' },
            backgroundColor: '#ffeb3b',
            transform: 'rotate(8deg)',
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)',
            padding: { xs: 1, sm: 1.5 },
            zIndex: 3,
            display: { xs: 'none', sm: 'block' }, // Hide on mobile for cleaner look
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '20px',
              background: 'linear-gradient(to bottom, rgba(0,0,0,0.1), transparent)',
            },
          }}
        >
          <Typography
            sx={{
              fontFamily: '"Courier Prime", monospace',
              fontSize: { xs: '0.6rem', sm: '0.7rem' },
              color: '#333',
              fontWeight: 'bold',
              lineHeight: 1.2,
            }}
          >
            I have a joke about the flu, but I hope you don’t get it
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}


