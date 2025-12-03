import { Card, CardContent, Typography, Box, useTheme } from '@mui/material'
import { ReactNode, cloneElement, isValidElement } from 'react'

interface StatCardProps {
  title: string
  subtitle?: string
  value: string | number | ReactNode
  icon: ReactNode
  color?: 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success'
}

export default function StatCard({ 
  title, 
  subtitle,
  value, 
  icon, 
  color = 'primary'
}: StatCardProps) {
  const theme = useTheme()
  const iconColor = theme.palette[color]?.main || theme.palette.primary.main
  const backgroundColor = theme.palette[color]?.main || theme.palette.primary.main

  // Hand-drawn box style for wobbly, imperfect look
  const handDrawnBoxStyle = {
    border: '2px solid #2c3e50',
    // This creates the "hand-drawn" wobbly shape effect
    borderRadius: '255px 15px 225px 15px / 15px 225px 15px 255px',
    backgroundColor: '#fdfbf7',
    boxShadow: 'none',
    position: 'relative' as const,
  }

  return (
    <Card sx={{ 
      height: '100%', 
      ...handDrawnBoxStyle,
    }}>
      <CardContent sx={{ p: 2, position: 'relative', '&:last-child': { pb: 2 } }}>
        <Box
          sx={{
            position: 'absolute',
            top: 12,
            right: 12,
            width: 40,
            height: 40,
            borderRadius: '50%',
            backgroundColor: backgroundColor,
            opacity: 0.08,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 0,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            top: 12,
            right: 12,
            width: 40,
            height: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1,
          }}
        >
          {isValidElement(icon)
            ? cloneElement(icon, { 
                sx: { 
                  fontSize: '1.4rem',
                  color: iconColor,
                } 
              } as any)
            : icon}
        </Box>
        <Box sx={{ pr: 5 }}>
          <Typography 
            className="handwriting"
            sx={{ 
              fontSize: '0.95rem', 
              color: '#6B7280', 
              lineHeight: 1.3, 
              display: 'block', 
              mb: 0.5, 
              fontWeight: 500 
            }}
          >
            {title}
          </Typography>
          {subtitle && (
            <Typography 
              className="typewriter"
              sx={{ 
                fontSize: '0.85rem', 
                color: '#9CA3AF', 
                lineHeight: 1.3, 
                display: 'block', 
                mb: 1 
              }}
            >
              {subtitle}
            </Typography>
          )}
          <Typography 
            variant="h6" 
            component="div" 
            className="typewriter"
            color={`${color}.main`} 
            sx={{ 
              fontSize: '1.5rem', 
              fontWeight: 700, 
              lineHeight: 1.2 
            }}
          >
            {value}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  )
}



