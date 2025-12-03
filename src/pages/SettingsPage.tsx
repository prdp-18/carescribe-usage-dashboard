import { useState } from 'react'
import {
  Container,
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
import ClipboardPaper from '../components/ClipboardPaper'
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
      <Box sx={{ mx: '20px', my: '20px', pt: '64px', minHeight: '100vh', backgroundColor: '#F7E5BB' }}>
        <Container maxWidth="md" sx={{ p: '24px' }}>
          <ClipboardPaper sx={{ p: 4 }}>
            <Typography 
              variant="h4" 
              component="h1" 
              className="handwriting"
              gutterBottom 
              sx={{ mb: 4, fontSize: '2rem', fontWeight: 400 }}
            >
              Settings
            </Typography>

            {saved && (
              <Alert 
                severity="success" 
                sx={{ mb: 3, fontFamily: '"Courier Prime", monospace' }} 
                onClose={() => setSaved(false)}
              >
                Settings saved successfully!
              </Alert>
            )}

            <Box sx={{ p: 3, mb: 3, backgroundColor: 'transparent', border: '1px dashed rgba(0, 0, 0, 0.2)', borderRadius: 1 }}>
              <Typography variant="h6" className="handwriting" gutterBottom sx={{ fontSize: '1.2rem' }}>
                Account Information
              </Typography>
              <Divider sx={{ mb: 3, borderColor: 'rgba(0, 0, 0, 0.2)' }} />
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    value={userEmail || ''}
                    disabled
                    variant="outlined"
                    sx={{
                      '& .MuiInputBase-input': {
                        fontFamily: '"Courier Prime", monospace',
                      },
                      '& .MuiInputLabel-root': {
                        fontFamily: '"Courier Prime", monospace',
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Organization"
                    value={organizationName || ''}
                    disabled
                    variant="outlined"
                    sx={{
                      '& .MuiInputBase-input': {
                        fontFamily: '"Courier Prime", monospace',
                      },
                      '& .MuiInputLabel-root': {
                        fontFamily: '"Courier Prime", monospace',
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Organization ID"
                    value={organizationId || ''}
                    disabled
                    variant="outlined"
                    sx={{
                      '& .MuiInputBase-input': {
                        fontFamily: '"Courier Prime", monospace',
                      },
                      '& .MuiInputLabel-root': {
                        fontFamily: '"Courier Prime", monospace',
                      },
                    }}
                  />
                </Grid>
              </Grid>
            </Box>

            <Box sx={{ p: 3, mb: 3, backgroundColor: 'transparent', border: '1px dashed rgba(0, 0, 0, 0.2)', borderRadius: 1 }}>
              <Typography variant="h6" className="handwriting" gutterBottom sx={{ fontSize: '1.2rem' }}>
                Preferences
              </Typography>
              <Divider sx={{ mb: 3, borderColor: 'rgba(0, 0, 0, 0.2)' }} />
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Typography variant="body2" className="typewriter" color="text.secondary" gutterBottom>
                    Additional settings can be added here (e.g., date format, currency preferences, etc.)
                  </Typography>
                </Grid>
              </Grid>
            </Box>

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button
                variant="outlined"
                onClick={() => navigate('/dashboard')}
                sx={{
                  fontFamily: '"Courier Prime", monospace',
                  borderColor: 'rgba(0, 0, 0, 0.3)',
                  color: '#333',
                  '&:hover': {
                    borderColor: 'rgba(0, 0, 0, 0.5)',
                    backgroundColor: 'rgba(0, 0, 0, 0.05)',
                  },
                }}
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                startIcon={<Save />}
                onClick={handleSave}
                sx={{
                  fontFamily: '"Courier Prime", monospace',
                  backgroundColor: '#1a237e',
                  boxShadow: '0 4px 0 #0d1b52',
                  '&:active': {
                    boxShadow: '0 2px 0 #0d1b52',
                    transform: 'translateY(2px)',
                  },
                  '&:hover': {
                    backgroundColor: '#283593',
                    boxShadow: '0 4px 0 #0d1b52',
                  },
                }}
              >
                Save Settings
              </Button>
            </Box>
          </ClipboardPaper>
        </Container>
      </Box>
    </>
  )
}


