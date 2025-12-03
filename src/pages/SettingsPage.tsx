import { useState } from 'react'
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  Grid,
  Alert,
  Divider,
} from '@mui/material'
import { Save } from '@mui/icons-material'
import { useAuth } from '../contexts/AuthContext'
import Navbar from '../components/Navbar'
import { useNavigate } from 'react-router-dom'

export default function SettingsPage() {
  const { organizationId, organizationName, userEmail, logout } = useAuth()
  const navigate = useNavigate()
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    // Placeholder for settings save functionality
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <>
      <Navbar organizationName={organizationName || ''} userEmail={userEmail} onLogout={logout} />
      <Box sx={{ minHeight: '100vh', backgroundColor: '#F8FAFC' }}>
        <Container maxWidth="md" sx={{ py: 4, pt: '72px' }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 4 }}>
          Settings
        </Typography>

        {saved && (
          <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSaved(false)}>
            Settings saved successfully!
          </Alert>
        )}

        <Paper sx={{ p: 3, mb: 3, backgroundColor: '#FFFFFF' }}>
          <Typography variant="h6" gutterBottom>
            Account Information
          </Typography>
          <Divider sx={{ mb: 3 }} />
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email"
                value={userEmail || ''}
                disabled
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Organization"
                value={organizationName || ''}
                disabled
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Organization ID"
                value={organizationId || ''}
                disabled
                variant="outlined"
              />
            </Grid>
          </Grid>
        </Paper>

        <Paper sx={{ p: 3, mb: 3, backgroundColor: '#FFFFFF' }}>
          <Typography variant="h6" gutterBottom>
            Preferences
          </Typography>
          <Divider sx={{ mb: 3 }} />
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Additional settings can be added here (e.g., date format, currency preferences, etc.)
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button
            variant="outlined"
            onClick={() => navigate('/dashboard')}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            startIcon={<Save />}
            onClick={handleSave}
          >
            Save Settings
          </Button>
        </Box>
      </Container>
      </Box>
    </>
  )
}


