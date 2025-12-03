import { Box, Paper, PaperProps } from '@mui/material'
import { ReactNode } from 'react'
import RealisticClip from './RealisticClip'

interface ClipboardPaperProps extends Omit<PaperProps, 'children'> {
  children: ReactNode
  showClip?: boolean
}

// Texture Overlay Component for Paper Grain
const TextureOverlay = () => (
  <Box
    sx={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: 0,
      opacity: 0.15,
      // This SVG filter creates the grain
      background: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.5'/%3E%3C/svg%3E")`,
    }}
  />
)

export default function ClipboardPaper({ 
  children, 
  showClip = true,
  sx,
  ...props 
}: ClipboardPaperProps) {
  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        ...sx,
      }}
    >
      {/* Realistic Metal Clip */}
      {showClip && <RealisticClip />}

      {/* Paper Form */}
      <Paper
        elevation={0}
        {...props}
        sx={{
          width: '100%',
          backgroundColor: '#fdfbf7',
          position: 'relative',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(0, 0, 0, 0.1)',
          pt: showClip ? 10 : 4, // Add padding at top so content doesn't hide behind the big clip
          overflow: 'visible',
          zIndex: 3,
          // Ghost sheet 1 (::before) - bottom right peek
          '&::before': {
            content: '""',
            position: 'absolute',
            top: '8px',
            left: '8px',
            right: '-6px',
            bottom: '-6px',
            backgroundColor: '#fdfbf7',
            border: '1px solid rgba(0, 0, 0, 0.08)',
            borderRadius: '2px',
            transform: 'rotate(-1deg)',
            zIndex: -1,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            opacity: 0.7,
          },
          // Ghost sheet 2 (::after) - top left peek
          '&::after': {
            content: '""',
            position: 'absolute',
            top: '-4px',
            left: '-4px',
            right: '6px',
            bottom: '6px',
            backgroundColor: '#fdfbf7',
            border: '1px solid rgba(0, 0, 0, 0.08)',
            borderRadius: '2px',
            transform: 'rotate(1.5deg)',
            zIndex: -2,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            opacity: 0.6,
          },
          ...sx,
        }}
      >
        <TextureOverlay />
        <Box sx={{ position: 'relative', zIndex: 1, overflow: 'hidden' }}>
          {children}
        </Box>
      </Paper>
    </Box>
  )
}

