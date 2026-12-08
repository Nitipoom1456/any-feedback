import { motion } from 'framer-motion'
import { useId } from 'react'
import { Letter } from './Letter'
import { centered, Scene } from './Scene'

export const BALLOON_MS = 3000
const duration = BALLOON_MS / 1000

export function Balloon() {
  const gradient = useId()
  return (
    <Scene>
      <defs>
        <radialGradient id={gradient} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0%" stopColor="#FFE6DA" />
          <stop offset="100%" stopColor="#F7A98B" />
        </radialGradient>
      </defs>
      <motion.g
        initial={{ x: 0, y: 0, rotate: 0 }}
        animate={{ x: [0, 0, 18, -12, 26], y: [0, 0, -120, -260, -440], rotate: [0, 0, 4, -4, 3] }}
        transition={{ duration, times: [0, 0.42, 0.62, 0.8, 1], ease: 'easeIn' }}
      >
        <motion.path
          d="M160 150 C 150 165, 172 178, 160 196"
          fill="none"
          stroke="#B9A6F0"
          strokeWidth={3}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: [0, 0, 1] }}
          transition={{ duration: 1.2, times: [0, 0.45, 1] }}
        />
        <motion.g style={centered} initial={{ scale: 0 }} animate={{ scale: [0, 1.08, 1] }} transition={{ duration: 0.6, ease: 'easeOut' }}>
          <ellipse cx={160} cy={92} rx={46} ry={56} fill={`url(#${gradient})`} />
          <ellipse cx={144} cy={72} rx={9} ry={14} fill="#FFFFFF" opacity={0.6} transform="rotate(-20 144 72)" />
          <path d="M154 150 L166 150 L160 142 Z" fill="#F7A98B" />
        </motion.g>
        <motion.g style={centered} initial={{ scale: 0.7 }} animate={{ scale: 0.7 }}>
          <Letter y={190} />
        </motion.g>
        <motion.path
          d="M152 194 Q160 186 160 196 Q160 186 168 194"
          fill="none"
          stroke="#B9A6F0"
          strokeWidth={3}
          strokeLinecap="round"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0, 1] }}
          transition={{ duration: 1.2, times: [0, 0.95, 1] }}
        />
      </motion.g>
    </Scene>
  )
}
