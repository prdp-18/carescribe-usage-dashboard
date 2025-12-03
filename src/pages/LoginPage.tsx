import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Container,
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
import { keyframes } from '@mui/system'
import { Visibility, VisibilityOff, Email, Lock, Settings } from '@mui/icons-material'
import { useAuth } from '../contexts/AuthContext'
import { authenticateUser } from '../services/api'
import { getEnvironments, getSelectedEnvironment, setSelectedEnvironment } from '../services/environmentService'

// Animation keyframes
const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`

const fadeIn = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`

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
    <Box sx={{ minHeight: '100vh', backgroundColor: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Container maxWidth="sm">
        <Paper 
          elevation={3} 
          sx={{ 
            p: 4, 
            width: '100%', 
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            animation: `${fadeInUp} 0.6s ease-out`,
          }}
        >
          {/* Environment Selector */}
          <Box sx={{ mb: 3, animation: `${fadeIn} 0.8s ease-out` }}>
            <FormControl fullWidth size="small">
              <InputLabel id="environment-select-label" sx={{ fontSize: '0.85rem' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Settings sx={{ fontSize: '1rem' }} />
                  Environment
                </Box>
              </InputLabel>
              <Select
                labelId="environment-select-label"
                value={selectedEnv}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Settings sx={{ fontSize: '1rem' }} />
                    Environment
                  </Box>
                }
                onChange={(e) => handleEnvironmentChange(e.target.value)}
                sx={{ 
                  fontSize: '0.85rem',
                  '& .MuiSelect-select': {
                    display: 'flex',
                    alignItems: 'center',
                  }
                }}
              >
                {environments.map((env) => (
                  <MenuItem key={env.id} value={env.id} sx={{ fontSize: '0.85rem' }}>
                    {env.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <Box sx={{ textAlign: 'center', mb: 4, animation: `${fadeIn} 0.8s ease-out` }}>
            <Typography variant="h5" component="h1" sx={{ fontWeight: 600, color: '#111827', mb: 1 }}>
              Sign in to your account
            </Typography>
          </Box>

          <Box sx={{ animation: `${fadeIn} 1s ease-out 0.2s both` }}>
            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Email Address"
                type="email"
                variant="outlined"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                margin="normal"
                required
                placeholder="user@example.com"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                label="Password"
                type={showPassword ? 'text' : 'password'}
                variant="outlined"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                margin="normal"
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

            {error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {error}
              </Alert>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              sx={{ mt: 3, mb: 2 }}
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
          </Box>

          <Box sx={{ textAlign: 'center', mt: 2, animation: `${fadeIn} 1s ease-out 0.4s both` }}>
            <Typography variant="body2" color="text.secondary">
              Don't have an account?{' '}
              <Link to="/register" style={{ textDecoration: 'none', color: 'inherit' }}>
                <Typography component="span" color="primary" sx={{ fontWeight: 'bold' }}>
                  Create Account
                </Typography>
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  )
}


