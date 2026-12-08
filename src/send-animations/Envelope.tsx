import { motion } from 'framer-motion'
import { Letter } from './Letter'
import { centered, Scene } from './Scene'

export const ENVELOPE_MS = 2800
const duration = ENVELOPE_MS / 1000

export function Envelope() {
  return (
    <Scene>
      <motion.g
        initial={{ y: 0, opacity: 1 }}
        animate={{ y: [0, 0, -380], opacity: [1, 1, 0] }}
        transition={{ duration, times: [0, 0.68, 1], ease: 'easeIn' }}
      >
        <motion.g initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.4 }}>
          <rect x={90} y={150} width={140} height={90} rx={12} fill="#F7A98B" />
          <motion.path
            d="M90 154 L160 98 L230 154 Z"
            fill="#F7A98B"
            initial={{ opacity: 1 }}
            animate={{ opacity: [1, 1, 0] }}
            transition={{ duration, times: [0, 0.42, 0.43] }}
          />
        </motion.g>
        <motion.g
          style={centered}
          initial={{ scaleY: 1, y: 0 }}
          animate={{ scaleY: [1, 0.55, 0.55], y: [0, 0, 70] }}
          transition={{ duration: 1.2, times: [0, 0.45, 1], ease: 'easeInOut' }}
        >
          <Letter />
        </motion.g>
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 0.4 }}>
          <path d="M90 162 L160 206 L230 162 L230 228 Q230 240 218 240 L102 240 Q90 240 90 228 Z" fill="#FFD9C7" />
        </motion.g>
        <motion.path
          d="M90 150 L160 204 L230 150 Z"
          fill="#F7A98B"
          stroke="#FFFFFF"
          strokeWidth={2}
          style={{ transformBox: 'fill-box', transformOrigin: 'top center' }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: [0, 0, 1] }}
          transition={{ duration: 1.5, times: [0, 0.8, 1], ease: 'easeOut' }}
        />
        <motion.path
          d="M160 222 C150 212 140 206 146 198 C151 192 158 195 160 200 C162 195 169 192 174 198 C180 206 170 212 160 222 Z"
          fill="#E8607A"
          style={centered}
          initial={{ scale: 0 }}
          animate={{ scale: [0, 0, 1.35, 1] }}
          transition={{ duration: 1.85, times: [0, 0.8, 0.92, 1] }}
        />
      </motion.g>
    </Scene>
  )
}
