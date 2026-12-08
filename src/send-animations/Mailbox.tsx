import { motion } from 'framer-motion'
import { Letter } from './Letter'
import { centered, Scene } from './Scene'

export const MAILBOX_MS = 2800
const duration = MAILBOX_MS / 1000

export function Mailbox() {
  return (
    <Scene>
      <rect x={152} y={210} width={16} height={80} rx={6} fill="#8FD3B6" />
      <path d="M96 216 L96 168 Q96 136 128 136 L192 136 Q224 136 224 168 L224 216 Z" fill="#B9A6F0" />
      <path d="M112 216 L112 170 Q112 150 132 150 L188 150 Q208 150 208 170 L208 216 Z" fill="#E9E1FB" opacity={0.35} />
      <rect x={130} y={164} width={60} height={9} rx={4.5} fill="#4A4453" opacity={0.55} />
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: 'bottom left' }}
        initial={{ rotate: 90 }}
        animate={{ rotate: [90, 90, -18, 10, 0] }}
        transition={{ duration, times: [0, 0.5, 0.64, 0.74, 0.82], ease: 'easeOut' }}
      >
        <rect x={226} y={132} width={6} height={56} rx={3} fill="#9A93A6" />
        <rect x={230} y={132} width={30} height={20} rx={4} fill="#F7A98B" />
      </motion.g>
      <motion.g
        style={centered}
        initial={{ y: -40, scale: 0.6, opacity: 1 }}
        animate={{ y: [-40, -40, 98, 112], scaleX: [0.6, 0.6, 0.6, 0.45], scaleY: [0.6, 0.6, 0.6, 0.2], opacity: [1, 1, 1, 0] }}
        transition={{ duration, times: [0, 0.1, 0.4, 0.5], ease: 'easeIn' }}
      >
        <Letter y={20} />
      </motion.g>
    </Scene>
  )
}
