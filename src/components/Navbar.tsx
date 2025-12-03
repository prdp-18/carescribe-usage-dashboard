import { AppBar, Toolbar, Typography, Button, Box, IconButton, Menu, MenuItem, Dialog, DialogTitle, DialogContent, DialogActions, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material'
import { Business, Logout, AccountCircle, Info, AttachMoney } from '@mui/icons-material'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { formatCurrency } from '@/services/costCalculator'

interface NavbarProps {
  organizationName: string
  userEmail?: string | null
  onLogout: () => void
}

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

export default function Navbar({ organizationName, userEmail, onLogout }: NavbarProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [pricingOpen, setPricingOpen] = useState(false)
  const navigate = useNavigate()

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const handleSettings = () => {
    handleClose()
    navigate('/settings')
  }

  const handlePricing = () => {
    handleClose()
    setPricingOpen(true)
  }

  const handlePricingClose = () => {
    setPricingOpen(false)
  }

  return (
    <AppBar position="fixed" sx={{ backgroundColor: '#D6E4F0', color: '#111827', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', zIndex: (theme) => theme.zIndex.drawer + 1 }}>
      <Toolbar sx={{ minHeight: '48px !important', py: 0.5 }}>
        <Business sx={{ mr: 1, fontSize: '1.2rem', color: '#111827' }} />
        <Typography variant="h6" component="div" className="handwriting" sx={{ flexGrow: 1, fontSize: '1rem', fontWeight: 600, color: '#111827' }}>
          Carescribe Usage Dashboard
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
          <Typography variant="body2" className="typewriter" sx={{ mr: 1, fontSize: '0.8rem' }}>
            {organizationName}
          </Typography>
          {userEmail && (
            <Typography variant="body2" className="typewriter" sx={{ mr: 1, opacity: 0.8, fontSize: '0.75rem' }}>
              ({userEmail})
            </Typography>
          )}
          <IconButton
            size="small"
            edge="end"
            aria-label="account"
            aria-controls="menu-appbar"
            aria-haspopup="true"
            onClick={handleMenu}
            sx={{ color: '#111827' }}
          >
            <AccountCircle fontSize="small" />
          </IconButton>
          <Menu
            id="menu-appbar"
            anchorEl={anchorEl}
            anchorOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            keepMounted
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            open={Boolean(anchorEl)}
            onClose={handleClose}
          >
            {userEmail && (
              <MenuItem onClick={handleClose} disabled>
                {userEmail}
              </MenuItem>
            )}
            <MenuItem onClick={handleSettings}>Settings</MenuItem>
            <MenuItem onClick={handlePricing}>
              <AttachMoney sx={{ mr: 1, fontSize: '1rem' }} />
              Pricing
            </MenuItem>
            <MenuItem onClick={() => { handleClose(); onLogout(); }}>
              <Logout sx={{ mr: 1 }} />
              Logout
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>

      {/* Pricing Dialog */}
      <Dialog open={pricingOpen} onClose={handlePricingClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Info color="primary" />
            <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600 }}>
              Model Pricing
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, fontSize: '0.8rem' }}>
            Pricing per million tokens (USD)
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontSize: '0.8rem', fontWeight: 600, py: 1 }}>
                    <strong>Model</strong>
                  </TableCell>
                  <TableCell align="right" sx={{ fontSize: '0.8rem', fontWeight: 600, py: 1 }}>
                    <strong>Input Tokens</strong>
                  </TableCell>
                  <TableCell align="right" sx={{ fontSize: '0.8rem', fontWeight: 600, py: 1 }}>
                    <strong>Output Tokens</strong>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {PRICING.map((model) => (
                  <TableRow key={model.model}>
                    <TableCell sx={{ fontSize: '0.8rem', py: 1 }}>{model.model}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.8rem', py: 1 }}>
                      {formatCurrency(model.inputPerMillion, 'USD')} / 1M
                    </TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.8rem', py: 1 }}>
                      {formatCurrency(model.outputPerMillion, 'USD')} / 1M
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block', fontSize: '0.7rem' }}>
            * Exchange rate: 1 USD = ₹85 INR
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handlePricingClose} size="small">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </AppBar>
  )
}


