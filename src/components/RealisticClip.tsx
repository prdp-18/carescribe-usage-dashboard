import { Box } from '@mui/material'

const RealisticClip = () => {
  return (
    <Box
      sx={{
        position: 'absolute',
        // Position: Top-Center of the paper
        top: -20,
        left: '50%',
        transform: 'translateX(-50%)',
        width: 260,
        height: 85,
        zIndex: 20,
        filter: 'drop-shadow(0px 8px 6px rgba(0,0,0,0.4))', // Deep shadow for 3D lift
      }}
    >
      {/* 1. The Top Wire Loop (The Handle) */}
      <Box
        sx={{
          position: 'absolute',
          top: -35,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 180,
          height: 55,
          borderRadius: '16px 16px 0 0',
          background: 'linear-gradient(90deg, #888, #ddd, #888)', // Metal wire look
          zIndex: 1,
          border: '1px solid #666',
          '&::after': {
            // The hole inside the wire
            content: '""',
            position: 'absolute',
            top: 8,
            left: 8,
            right: 8,
            bottom: 0,
            background: '#F7E5BB', // Match the overall background color
            borderRadius: '10px 10px 0 0',
            boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.5)',
          },
        }}
      />

      {/* 2. The Main Metal Plate */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 0,
          width: '100%',
          height: '100%',
          zIndex: 2,
          borderRadius: '4px',
          // Brushed Metal Gradient Effect
          background: `
            linear-gradient(
              180deg, 
              #bfbfbf 0%, 
              #f0f0f0 20%, 
              #d9d9d9 50%, 
              #a6a6a6 100%
            )
          `,
          boxShadow: `
            inset 1px 1px 0px rgba(255,255,255,0.7), 
            inset -1px -1px 0px rgba(0,0,0,0.2)
          `,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
          paddingTop: '8px',
        }}
      >
        {/* Rivets (The little screws) */}
        <Box sx={{ display: 'flex', gap: 10 }}>
          {[1, 2].map((i) => (
            <Box
              key={i}
              sx={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #e0e0e0, #888)',
                boxShadow: 'inset 1px 1px 2px rgba(255,255,255,0.8), 0 1px 1px rgba(0,0,0,0.3)',
                border: '1px solid #999',
              }}
            />
          ))}
        </Box>

        {/* 3. The Black Rubber Grip (Bottom Edge) */}
        <Box
          sx={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 16,
            background: 'linear-gradient(180deg, #333 0%, #000 100%)',
            borderBottomLeftRadius: '4px',
            borderBottomRightRadius: '4px',
            borderTop: '1px solid #555',
          }}
        >
          {/* Grip Texture (Zig zag teeth lines) */}
          <Box
            sx={{
              width: '100%',
              height: '100%',
              opacity: 0.3,
              backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 2px, #555 2px, #555 3px)',
            }}
          />
        </Box>
      </Box>
    </Box>
  )
}

export default RealisticClip

