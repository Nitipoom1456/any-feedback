import { motion } from 'framer-motion'
import { Letter } from './Letter'
import { centered, Scene } from './Scene'

export const PAPER_PLANE_MS = 2600
const duration = PAPER_PLANE_MS / 1000

export function PaperPlane() {
  return (
    <Scene>
      <motion.g
        style={centered}
        initial={{ scaleY: 1, opacity: 1 }}
        animate={{ scaleY: [1, 0.3], scaleX: [1, 0.7], opacity: [1, 0] }}
        transition={{ duration: 0.7, ease: 'easeIn' }}
      >
        <Letter y={90} />
      </motion.g>
      <motion.path
        d="M150 160 C 200 140, 250 150, 300 60"
        fill="none"
        stroke="#B9A6F0"
        strokeWidth={3}
        strokeDasharray="2 10"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: [0, 0, 1], opacity: [0, 0.8, 0] }}
        transition={{ duration, times: [0, 0.3, 1] }}
      />
      <motion.g
        style={centered}
        initial={{ opacity: 0, scale: 0.6, x: 0, y: 0, rotate: 0 }}
        animate={{
          opacity: [0, 1, 1, 1, 1, 0],
          scale: [0.6, 1, 1, 1, 0.9, 0.7],
          x: [0, 0, 0, 90, 200, 330],
          y: [0, 0, 0, -30, -10, -200],
          rotate: [0, 0, 0, -12, 8, -30],
        }}
        transition={{ duration, times: [0, 0.25, 0.3, 0.55, 0.75, 1], ease: 'easeInOut' }}
      >
        <path d="M108 164 L214 126 L152 180 Z" fill="#FFFFFF" stroke="#E4DCF5" strokeWidth={3} strokeLinejoin="round" />
        <path d="M152 180 L214 126 L160 198 Z" fill="#E9E1FB" stroke="#E4DCF5" strokeWidth={3} strokeLinejoin="round" />
      </motion.g>
    </Scene>
  )
}
