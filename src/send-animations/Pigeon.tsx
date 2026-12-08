import { motion } from 'framer-motion'
import { Letter } from './Letter'
import { centered, Scene } from './Scene'

export const PIGEON_MS = 2900
const duration = PIGEON_MS / 1000
const flight = { x: [-260, -260, 0, 0, 340], y: [-140, -140, 0, 0, -280] }
const flightTimes = [0, 0.17, 0.41, 0.48, 1]

export function Pigeon() {
  return (
    <Scene>
      <motion.g
        style={centered}
        initial={{ scale: 1, x: 0, y: 0 }}
        animate={{ scale: [1, 0.4, 0.4, 0.4], x: [0, 0, 0, 340], y: [40, 40, 40, -240] }}
        transition={{ duration, times: [0, 0.2, 0.48, 1], ease: 'easeInOut' }}
      >
        <Letter />
      </motion.g>
      <motion.g initial={{ x: flight.x[0], y: flight.y[0] }} animate={flight} transition={{ duration, times: flightTimes, ease: 'easeInOut' }}>
        <ellipse cx={160} cy={118} rx={36} ry={24} fill="#D6CFEA" />
        <circle cx={192} cy={96} r={16} fill="#D6CFEA" />
        <path d="M206 96 L218 100 L206 103 Z" fill="#F7A98B" />
        <circle cx={196} cy={93} r={2.6} fill="#4A4453" />
        <path d="M126 116 L104 104 L110 124 Z" fill="#BDB2DE" />
        <motion.path
          d="M150 110 Q132 70 168 78 Q170 98 160 114 Z"
          fill="#BDB2DE"
          style={{ transformBox: 'fill-box', transformOrigin: 'bottom center' }}
          animate={{ rotate: [0, -38, 0] }}
          transition={{ duration: 0.28, repeat: Infinity, ease: 'easeInOut' }}
        />
        <path d="M154 140 L152 148 M166 140 L168 148" stroke="#F7A98B" strokeWidth={3} strokeLinecap="round" />
      </motion.g>
    </Scene>
  )
}
